
"use strict";

const { Op } = require("sequelize");

const {
  Order,
  OrderItem,
  User,
  Payment,
  Product,
  Category,
  Review,
} = require("../../database/models");

/* =========================================================
   CONSTANTS
========================================================= */

const REVENUE_ORDER_STATUSES = [
  "PENDING_PAYMENT",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "RETURN_REQUESTED",
];

const EXCLUDED_REVENUE_STATUSES = [
  "CANCELLED",
  "RETURNED",
];

const SALES_PERIODS = ["7D", "30D", "90D", "1Y"];

const VALID_SALES_PAYMENT_STATUSES = ["PAID"];

/* =========================================================
   COMMON HELPERS
========================================================= */

const toNumber = (value) => {
  const number = Number(value || 0);

  return Number.isFinite(number) ? number : 0;
};

const calculatePercentageChange = (current, previous) => {
  const currentValue = toNumber(current);
  const previousValue = toNumber(previous);

  if (previousValue === 0) {
    return currentValue > 0 ? 100 : 0;
  }

  return Number(
    (((currentValue - previousValue) / previousValue) * 100).toFixed(2)
  );
};

const getStartOfDay = (date) => {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
};

const getStartOfMonth = (date) => {
  const result = new Date(date);
  result.setDate(1);
  result.setHours(0, 0, 0, 0);
  return result;
};

const getPreviousMonthRange = () => {
  const now = new Date();

  const currentMonthStart = getStartOfMonth(now);

  const previousMonthStart = new Date(currentMonthStart);
  previousMonthStart.setMonth(previousMonthStart.getMonth() - 1);

  return {
    currentMonthStart,
    previousMonthStart,
    now,
  };
};

const getRevenueOrderWhere = () => ({
  paymentStatus: {
    [Op.in]: VALID_SALES_PAYMENT_STATUSES,
  },
  orderStatus: {
    [Op.notIn]: EXCLUDED_REVENUE_STATUSES,
  },
});

const getOrderDateRangeWhere = (startDate, endDate = null) => {
  const createdAt = {
    [Op.gte]: startDate,
  };

  if (endDate) {
    createdAt[Op.lte] = endDate;
  }

  return { createdAt };
};

/* =========================================================
   DASHBOARD STATS
========================================================= */

const getDashboardStats = async () => {
  const {
    currentMonthStart,
    previousMonthStart,
    now,
  } = getPreviousMonthRange();

  const previousMonthEnd = new Date(currentMonthStart.getTime() - 1);

  const currentMonthWhere = getOrderDateRangeWhere(
    currentMonthStart,
    now
  );

  const previousMonthWhere = getOrderDateRangeWhere(
    previousMonthStart,
    previousMonthEnd
  );

  const [
    totalSales,
    currentMonthSales,
    previousMonthSales,

    totalOrders,
    currentMonthOrders,
    previousMonthOrders,

    totalCustomers,
    currentMonthCustomers,
    previousMonthCustomers,

    totalProducts,
    currentMonthProducts,
    previousMonthProducts,
  ] = await Promise.all([
    // Total revenue from paid orders.
    Order.sum("totalAmount", {
      where: getRevenueOrderWhere(),
    }),

    Order.sum("totalAmount", {
      where: {
        ...getRevenueOrderWhere(),
        ...currentMonthWhere,
      },
    }),

    Order.sum("totalAmount", {
      where: {
        ...getRevenueOrderWhere(),
        ...previousMonthWhere,
      },
    }),

    // Total orders excluding cancelled orders.
    Order.count({
      where: {
        orderStatus: {
          [Op.notIn]: ["CANCELLED"],
        },
      },
    }),

    Order.count({
      where: {
        orderStatus: {
          [Op.notIn]: ["CANCELLED"],
        },
        ...currentMonthWhere,
      },
    }),

    Order.count({
      where: {
        orderStatus: {
          [Op.notIn]: ["CANCELLED"],
        },
        ...previousMonthWhere,
      },
    }),

    // Total customers.
    User.count(),

    User.count({
      where: getOrderDateRangeWhere(currentMonthStart, now),
    }),

    User.count({
      where: getOrderDateRangeWhere(
        previousMonthStart,
        previousMonthEnd
      ),
    }),

    // Total products.
    Product.count(),

    Product.count({
      where: getOrderDateRangeWhere(currentMonthStart, now),
    }),

    Product.count({
      where: getOrderDateRangeWhere(
        previousMonthStart,
        previousMonthEnd
      ),
    }),
  ]);

  return {
    totalSales: {
      value: toNumber(totalSales),
      change: calculatePercentageChange(
        currentMonthSales,
        previousMonthSales
      ),
      changeLabel: "vs last month",
    },

    totalOrders: {
      value: totalOrders,
      change: calculatePercentageChange(
        currentMonthOrders,
        previousMonthOrders
      ),
      changeLabel: "vs last month",
    },

    totalCustomers: {
      value: totalCustomers,
      change: calculatePercentageChange(
        currentMonthCustomers,
        previousMonthCustomers
      ),
      changeLabel: "vs last month",
    },

    totalProducts: {
      value: totalProducts,
      change: calculatePercentageChange(
        currentMonthProducts,
        previousMonthProducts
      ),
      changeLabel: "vs last month",
    },
  };
};

/* =========================================================
   SALES OVERVIEW PERIOD HELPERS
========================================================= */

const getSalesPeriodConfig = (period = "7D") => {
  const normalizedPeriod = String(period).toUpperCase();

  if (!SALES_PERIODS.includes(normalizedPeriod)) {
    throw new Error(
      "Invalid sales period. Allowed values: 7D, 30D, 90D, 1Y."
    );
  }

  const now = new Date();
  let startDate;
  let bucketType;

  if (normalizedPeriod === "7D") {
    startDate = getStartOfDay(now);
    startDate.setDate(startDate.getDate() - 6);
    bucketType = "DAY";
  } else if (normalizedPeriod === "30D") {
    startDate = getStartOfDay(now);
    startDate.setDate(startDate.getDate() - 29);
    bucketType = "DAY";
  } else if (normalizedPeriod === "90D") {
    startDate = getStartOfDay(now);
    startDate.setDate(startDate.getDate() - 89);
    bucketType = "WEEK";
  } else {
    startDate = getStartOfMonth(now);
    startDate.setMonth(startDate.getMonth() - 11);
    bucketType = "MONTH";
  }

  return {
    period: normalizedPeriod,
    startDate,
    endDate: now,
    bucketType,
  };
};

const getDateKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getMonthKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");

  return `${year}-${month}`;
};

const getWeekStart = (date) => {
  const result = getStartOfDay(date);

  const day = result.getDay();
  const difference = day === 0 ? 6 : day - 1;

  result.setDate(result.getDate() - difference);

  return result;
};

const getSalesBucketKey = (date, bucketType) => {
  if (bucketType === "MONTH") {
    return getMonthKey(date);
  }

  if (bucketType === "WEEK") {
    return getDateKey(getWeekStart(date));
  }

  return getDateKey(date);
};

const getSalesBucketLabel = (date, bucketType) => {
  if (bucketType === "MONTH") {
    return date.toLocaleDateString("en-IN", {
      month: "short",
      year: "2-digit",
    });
  }

  if (bucketType === "WEEK") {
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
    });
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
};

const generateSalesBuckets = ({
  startDate,
  endDate,
  bucketType,
}) => {
  const buckets = [];

  if (bucketType === "MONTH") {
    const current = new Date(startDate);

    current.setDate(1);
    current.setHours(0, 0, 0, 0);

    while (current <= endDate) {
      const date = new Date(current);

      buckets.push({
        key: getSalesBucketKey(date, bucketType),
        label: getSalesBucketLabel(date, bucketType),
        date,
        sales: 0,
        orders: 0,
      });

      current.setMonth(current.getMonth() + 1);
    }

    return buckets;
  }

  if (bucketType === "WEEK") {
    const current = getWeekStart(startDate);
    const lastWeek = getWeekStart(endDate);

    while (current <= lastWeek) {
      const date = new Date(current);

      buckets.push({
        key: getSalesBucketKey(date, bucketType),
        label: getSalesBucketLabel(date, bucketType),
        date,
        sales: 0,
        orders: 0,
      });

      current.setDate(current.getDate() + 7);
    }

    return buckets;
  }

  const current = getStartOfDay(startDate);

  while (current <= endDate) {
    const date = new Date(current);

    buckets.push({
      key: getSalesBucketKey(date, bucketType),
      label: getSalesBucketLabel(date, bucketType),
      date,
      sales: 0,
      orders: 0,
    });

    current.setDate(current.getDate() + 1);
  }

  return buckets;
};

/* =========================================================
   SALES OVERVIEW
========================================================= */

const getSalesOverview = async (period = "7D") => {
  const config = getSalesPeriodConfig(period);

  const orders = await Order.findAll({
    where: {
      ...getRevenueOrderWhere(),
      ...getOrderDateRangeWhere(
        config.startDate,
        config.endDate
      ),
    },
    attributes: [
      "id",
      "totalAmount",
      "createdAt",
    ],
    order: [["createdAt", "ASC"]],
    raw: true,
  });

  const buckets = generateSalesBuckets(config);

  const bucketMap = new Map(
    buckets.map((bucket) => [bucket.key, bucket])
  );

  let totalSales = 0;

  for (const order of orders) {
    const orderDate = new Date(order.createdAt);

    const key = getSalesBucketKey(
      orderDate,
      config.bucketType
    );

    const bucket = bucketMap.get(key);

    if (!bucket) {
      continue;
    }

    const amount = toNumber(order.totalAmount);

    bucket.sales += amount;
    bucket.orders += 1;

    totalSales += amount;
  }

  const totalOrders = orders.length;

  const averageOrderValue =
    totalOrders > 0
      ? Number((totalSales / totalOrders).toFixed(2))
      : 0;

  return {
    period: config.period,

    summary: {
      totalSales: Number(totalSales.toFixed(2)),
      totalOrders,
      averageOrderValue,
    },

    chart: buckets.map((bucket) => ({
      label: bucket.label,
      date: bucket.key,
      sales: Number(bucket.sales.toFixed(2)),
      orders: bucket.orders,
    })),
  };
};

/* =========================================================
   RECENT ORDERS
========================================================= */

const getRecentOrders = async (limit = 5) => {
  const safeLimit = Math.min(
    20,
    Math.max(1, Number(limit) || 5)
  );

  const orders = await Order.findAll({
    attributes: [
      "id",
      "uuid",
      "orderNumber",
      "deliveryFullName",
      "deliveryEmail",
      "totalAmount",
      "orderStatus",
      "paymentStatus",
      "paymentMethod",
      "createdAt",
    ],

    include: [
      {
        model: User,
        as: "user",
        required: false,
        attributes: [
          "id",
          "firstName",
          "lastName",
          "email",
        ],
      },

      {
        model: OrderItem,
        as: "items",
        required: false,
        attributes: [
          "id",
          "quantity",
        ],
      },
    ],

    order: [
      ["createdAt", "DESC"],
      ["id", "DESC"],
    ],

    limit: safeLimit,
  });

  return orders.map((order) => {
    const data = order.toJSON();

    const userName = [
      data.user?.firstName,
      data.user?.lastName,
    ]
      .filter(Boolean)
      .join(" ")
      .trim();

    const customerName =
      data.deliveryFullName?.trim() ||
      userName ||
      "Guest Customer";

    const customerEmail =
      data.deliveryEmail?.trim() ||
      data.user?.email?.trim() ||
      null;

    const itemCount = (data.items || []).reduce(
      (total, item) => total + toNumber(item.quantity),
      0
    );

    return {
      id: data.id,
      uuid: data.uuid,
      orderNumber: data.orderNumber,

      customerName,
      customerEmail,

      itemCount,
      totalAmount: toNumber(data.totalAmount),

      orderStatus: data.orderStatus,
      paymentStatus: data.paymentStatus,
      paymentMethod: data.paymentMethod,

      createdAt: data.createdAt,
    };
  });
};

/* =========================================================
   TOP PRODUCTS
========================================================= */

const getTopProducts = async (limit = 5) => {
  const safeLimit = Math.min(
    20,
    Math.max(1, Number(limit) || 5)
  );

  const orderItems = await OrderItem.findAll({
    attributes: [
      "id",
      "productId",
      "productName",
      "productSlug",
      "productImage",
      "quantity",
      "lineTotal",
      "isFreeGift",
    ],

    include: [
      {
        model: Order,
        as: "order",
        required: true,

        attributes: [],

        where: getRevenueOrderWhere(),
      },

      {
        model: Product,
        as: "product",
        required: false,

        attributes: [
          "id",
          "name",
          "slug",
          "category_id",
        ],

        include: [
          {
            model: Category,
            as: "category",
            required: false,
            attributes: [
              "id",
              "name",
            ],
          },
        ],
      },
    ],

    order: [["id", "DESC"]],
  });

  const productMap = new Map();

  for (const item of orderItems) {
    const data = item.toJSON();

    // Use the product ID when available.
    // Snapshot name is retained for deleted products.
    const productKey = data.productId
      ? `product-${data.productId}`
      : `snapshot-${data.productName}`;

    if (!productMap.has(productKey)) {
      productMap.set(productKey, {
        productId: data.productId || null,

        name:
          data.product?.name ||
          data.productName ||
          "Unknown Product",

        slug:
          data.product?.slug ||
          data.productSlug ||
          null,

        image: data.productImage || null,

        category:
          data.product?.category?.name ||
          "Uncategorized",

        unitsSold: 0,
        revenue: 0,
      });
    }

    const product = productMap.get(productKey);

    product.unitsSold += toNumber(data.quantity);

    // Free BOGO gifts should not inflate product revenue.
    if (!data.isFreeGift) {
      product.revenue += toNumber(data.lineTotal);
    }
  }

  return Array.from(productMap.values())
    .sort((a, b) => {
      if (b.unitsSold !== a.unitsSold) {
        return b.unitsSold - a.unitsSold;
      }

      return b.revenue - a.revenue;
    })
    .slice(0, safeLimit)
    .map((product, index) => ({
      rank: index + 1,
      ...product,
      revenue: Number(product.revenue.toFixed(2)),
    }));
};

/* =========================================================
   RECENT REVIEWS
========================================================= */

const getRecentReviews = async (limit = 5) => {
  const safeLimit = Math.min(
    20,
    Math.max(1, Number(limit) || 5)
  );

  const reviews = await Review.findAll({
    where: {
      status: "APPROVED",
    },

    attributes: [
      "id",
      "uuid",
      "rating",
      "title",
      "comment",
      "status",
      "createdAt",
    ],

    include: [
      {
        model: User,
        as: "user",
        required: false,

        attributes: [
          "id",
          "firstName",
          "lastName",
          "email",
        ],
      },

      {
        model: Product,
        as: "product",
        required: false,

        attributes: [
          "id",
          "name",
          "slug",
        ],
      },
    ],

    order: [
      ["createdAt", "DESC"],
      ["id", "DESC"],
    ],

    limit: safeLimit,
  });

  return reviews.map((review) => {
    const data = review.toJSON();

    const customerName = [
      data.user?.firstName,
      data.user?.lastName,
    ]
      .filter(Boolean)
      .join(" ");

    return {
      id: data.id,
      uuid: data.uuid,

      customer: {
        name: customerName || "Customer",
        email: data.user?.email || null,
      },

      product: {
        id: data.product?.id || null,
        name: data.product?.name || "Product Unavailable",
        slug: data.product?.slug || null,
      },

      rating: toNumber(data.rating),
      title: data.title,
      comment: data.comment,
      status: data.status,
      createdAt: data.createdAt,
    };
  });
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  getDashboardStats,
  getSalesOverview,
  getRecentOrders,
  getTopProducts,
  getRecentReviews,
};
