
"use strict";

const { Op } = require("sequelize");

const {
  Order,
  OrderItem,
  User,
  Product,
  Category,
  Review,
  Shipment,
  ReturnRefund,
  ReturnRequest,
} = require("../../database/models");

/* =========================================================
   CONSTANTS
========================================================= */

const DATE_RANGES = [
  "today",
  "7-days",
  "30-days",
  "90-days",
  "this-year",
  "custom",
];

const REVENUE_PAYMENT_STATUSES = ["PAID"];

const EXCLUDED_ORDER_STATUSES = [
  "CANCELLED",
  "RETURNED",
];

const ORDER_STATUS_LABELS = {
  DELIVERED: "Delivered",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out for Delivery",
  PROCESSING: "Processing",
  CONFIRMED: "Confirmed",
  PENDING_PAYMENT: "Pending",
  CANCELLED: "Cancelled",
  RETURN_REQUESTED: "Return Requested",
  RETURNED: "Returned",
};

const FULFILLMENT_STATUS_CONFIG = [
  {
    key: "DELIVERED",
    label: "Delivered",
    description: "Orders successfully delivered",
    shipmentStatuses: ["DELIVERED"],
    orderStatuses: ["DELIVERED"],
  },
  {
    key: "SHIPPED",
    label: "Shipped",
    description: "Orders currently in transit",
    shipmentStatuses: [
      "PICKED_UP",
      "IN_TRANSIT",
      "OUT_FOR_DELIVERY",
    ],
    orderStatuses: [
      "SHIPPED",
      "OUT_FOR_DELIVERY",
    ],
  },
  {
    key: "PROCESSING",
    label: "Processing",
    description: "Orders being prepared",
    shipmentStatuses: [
      "READY_TO_SHIP",
    ],
    orderStatuses: [
      "PROCESSING",
      "CONFIRMED",
    ],
  },
  {
    key: "PENDING",
    label: "Pending",
    description: "Orders awaiting confirmation",
    shipmentStatuses: [
      "PENDING",
    ],
    orderStatuses: [
      "PENDING_PAYMENT",
    ],
  },
  {
    key: "CANCELLED",
    label: "Cancelled",
    shipmentStatuses: [
      "CANCELLED",
    ],
    orderStatuses: [
      "CANCELLED",
    ],
    description: "Orders cancelled",
  },
];

/* =========================================================
   COMMON HELPERS
========================================================= */

const toNumber = (value) => {
  const number = Number(value || 0);

  return Number.isFinite(number) ? number : 0;
};

const roundNumber = (value, decimals = 2) => {
  return Number(toNumber(value).toFixed(decimals));
};

const calculatePercentageChange = (
  current,
  previous
) => {
  const currentValue = toNumber(current);
  const previousValue = toNumber(previous);

  if (previousValue === 0) {
    return currentValue > 0 ? 100 : 0;
  }

  return roundNumber(
    ((currentValue - previousValue) / previousValue) *
      100
  );
};

const getStartOfDay = (date) => {
  const result = new Date(date);

  result.setHours(0, 0, 0, 0);

  return result;
};

const getEndOfDay = (date) => {
  const result = new Date(date);

  result.setHours(23, 59, 59, 999);

  return result;
};

const getStartOfMonth = (date) => {
  const result = new Date(date);

  result.setDate(1);
  result.setHours(0, 0, 0, 0);

  return result;
};

const getStartOfYear = (date) => {
  const result = new Date(date);

  result.setMonth(0, 1);
  result.setHours(0, 0, 0, 0);

  return result;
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

const getOrderDateWhere = (startDate, endDate) => ({
  createdAt: {
    [Op.between]: [startDate, endDate],
  },
});

const getRevenueOrderWhere = () => ({
  paymentStatus: {
    [Op.in]: REVENUE_PAYMENT_STATUSES,
  },

  orderStatus: {
    [Op.notIn]: EXCLUDED_ORDER_STATUSES,
  },
});

const getValidOrderWhere = () => ({
  orderStatus: {
    [Op.notIn]: EXCLUDED_ORDER_STATUSES,
  },
});

const getSafeLimit = (limit, fallback = 5) => {
  return Math.min(
    50,
    Math.max(1, Number(limit) || fallback)
  );
};

/* =========================================================
   DATE RANGE HELPERS
========================================================= */

const getAnalyticsDateRange = ({
  range = "30-days",
  startDate,
  endDate,
} = {}) => {
  const normalizedRange = String(range).toLowerCase();

  if (!DATE_RANGES.includes(normalizedRange)) {
    throw new Error(
      `Invalid analytics range. Allowed values: ${DATE_RANGES.join(", ")}`
    );
  }

  const now = new Date();

  let start;
  let end = getEndOfDay(now);

  if (normalizedRange === "today") {
    start = getStartOfDay(now);
    end = now;
  } else if (normalizedRange === "7-days") {
    start = getStartOfDay(now);
    start.setDate(start.getDate() - 6);
  } else if (normalizedRange === "30-days") {
    start = getStartOfDay(now);
    start.setDate(start.getDate() - 29);
  } else if (normalizedRange === "90-days") {
    start = getStartOfDay(now);
    start.setDate(start.getDate() - 89);
  } else if (normalizedRange === "this-year") {
    start = getStartOfYear(now);
  } else if (normalizedRange === "custom") {
    if (!startDate || !endDate) {
      throw new Error(
        "Both startDate and endDate are required for custom analytics range."
      );
    }

    start = getStartOfDay(new Date(startDate));
    end = getEndOfDay(new Date(endDate));

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime())
    ) {
      throw new Error("Invalid custom analytics dates.");
    }

    if (start > end) {
      throw new Error(
        "startDate cannot be greater than endDate."
      );
    }

    if (end > now) {
      throw new Error(
        "Analytics endDate cannot be in the future."
      );
    }
  }

  const duration =
    end.getTime() - start.getTime() + 1;

  const previousEnd = new Date(start.getTime() - 1);

  const previousStart = new Date(
    previousEnd.getTime() - duration + 1
  );

  return {
    range: normalizedRange,
    startDate: start,
    endDate: end,
    previousStartDate: previousStart,
    previousEndDate: previousEnd,
  };
};

/* =========================================================
   REVENUE HELPERS
========================================================= */

/*
  Completed refunds are deducted from revenue.

  ReturnRefund belongsTo ReturnRequest as "returnRequest".
  ReturnRequest belongsTo Order as "order".

  Refunds are filtered by completedAt because the report
  measures refunds completed during the selected period.
*/

const getCompletedRefundTotal = async (
  startDate,
  endDate
) => {
  const refunds = await ReturnRefund.findAll({
    where: {
      status: "COMPLETED",

      completedAt: {
        [Op.between]: [startDate, endDate],
      },
    },

    attributes: [
      "id",
      "refundAmount",
    ],

    raw: true,
  });

  return refunds.reduce(
    (total, refund) =>
      total + toNumber(refund.refundAmount),
    0
  );
};

const getRevenueSummary = async (
  startDate,
  endDate
) => {
  const [grossRevenue, refundTotal, orderCount] =
    await Promise.all([
      Order.sum("totalAmount", {
        where: {
          ...getRevenueOrderWhere(),
          ...getOrderDateWhere(startDate, endDate),
        },
      }),

      getCompletedRefundTotal(startDate, endDate),

      Order.count({
        where: {
          ...getRevenueOrderWhere(),
          ...getOrderDateWhere(startDate, endDate),
        },
      }),
    ]);

  const gross = toNumber(grossRevenue);
  const refunds = toNumber(refundTotal);

  return {
    grossRevenue: roundNumber(gross),
    refunds: roundNumber(refunds),
    revenue: roundNumber(gross - refunds),
    orders: orderCount,
    averageOrderValue:
      orderCount > 0
        ? roundNumber((gross - refunds) / orderCount)
        : 0,
  };
};

/* =========================================================
   PERIOD COMPARISON
========================================================= */

const getPeriodComparison = async (dateRange) => {
  const [
    current,
    previous,
  ] = await Promise.all([
    getRevenueSummary(
      dateRange.startDate,
      dateRange.endDate
    ),

    getRevenueSummary(
      dateRange.previousStartDate,
      dateRange.previousEndDate
    ),
  ]);

  return {
    current,
    previous,

    changes: {
      revenue: calculatePercentageChange(
        current.revenue,
        previous.revenue
      ),

      orders: calculatePercentageChange(
        current.orders,
        previous.orders
      ),

      averageOrderValue: calculatePercentageChange(
        current.averageOrderValue,
        previous.averageOrderValue
      ),
    },
  };
};

/* =========================================================
   SALES CHART HELPERS
========================================================= */

const getSalesBucketType = (range) => {
  if (range === "this-year") {
    return "MONTH";
  }

  if (range === "90-days") {
    return "WEEK";
  }

  return "DAY";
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

  let current;

  if (bucketType === "MONTH") {
    current = new Date(startDate);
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
    current = getWeekStart(startDate);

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

  current = getStartOfDay(startDate);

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

const getSalesOverview = async (dateRange) => {
  const bucketType = getSalesBucketType(
    dateRange.range
  );

  const [orders, refundTotal] = await Promise.all([
    Order.findAll({
      where: {
        ...getRevenueOrderWhere(),
        ...getOrderDateWhere(
          dateRange.startDate,
          dateRange.endDate
        ),
      },

      attributes: [
        "id",
        "totalAmount",
        "createdAt",
      ],

      order: [["createdAt", "ASC"]],
      raw: true,
    }),

    getCompletedRefundTotal(
      dateRange.startDate,
      dateRange.endDate
    ),
  ]);

  const buckets = generateSalesBuckets({
    startDate: dateRange.startDate,
    endDate: dateRange.endDate,
    bucketType,
  });

  const bucketMap = new Map(
    buckets.map((bucket) => [
      bucket.key,
      bucket,
    ])
  );

  let grossRevenue = 0;

  for (const order of orders) {
    const orderDate = new Date(order.createdAt);

    const key = getSalesBucketKey(
      orderDate,
      bucketType
    );

    const bucket = bucketMap.get(key);

    if (!bucket) {
      continue;
    }

    const amount = toNumber(order.totalAmount);

    bucket.sales += amount;
    bucket.orders += 1;

    grossRevenue += amount;
  }

  const totalOrders = orders.length;

  const netRevenue = grossRevenue - refundTotal;

  return {
    period: dateRange.range,

    summary: {
      totalSales: roundNumber(netRevenue),
      grossRevenue: roundNumber(grossRevenue),
      refunds: roundNumber(refundTotal),
      totalOrders,

      averageOrderValue:
        totalOrders > 0
          ? roundNumber(netRevenue / totalOrders)
          : 0,
    },

    chart: buckets.map((bucket) => ({
      label: bucket.label,
      date: bucket.key,
      sales: roundNumber(bucket.sales),
      orders: bucket.orders,
    })),
  };
};

/* =========================================================
   ORDERS OVERVIEW
========================================================= */

const getOrdersOverview = async (dateRange) => {
  const orders = await Order.findAll({
    where: getOrderDateWhere(
      dateRange.startDate,
      dateRange.endDate
    ),

    attributes: [
      "id",
      "orderStatus",
    ],

    raw: true,
  });

  const totalOrders = orders.length;

  const statusMap = new Map();

  for (const order of orders) {
    const status = order.orderStatus;

    statusMap.set(
      status,
      (statusMap.get(status) || 0) + 1
    );
  }

  const statuses = Object.entries(
    ORDER_STATUS_LABELS
  ).map(([key, label]) => {
    const count = statusMap.get(key) || 0;

    return {
      key,
      label,
      count,
      percentage:
        totalOrders > 0
          ? roundNumber((count / totalOrders) * 100)
          : 0,
    };
  });

  const deliveredOrders =
    statusMap.get("DELIVERED") || 0;

  const cancelledOrders =
    statusMap.get("CANCELLED") || 0;

return {
  totalOrders,
  statuses,

  deliveredOrders,
  cancelledOrders,

  deliveryRate:
    totalOrders > 0
      ? roundNumber(
          (deliveredOrders / totalOrders) * 100
        )
      : 0,

  cancellationRate:
    totalOrders > 0
      ? roundNumber(
          (cancelledOrders / totalOrders) * 100
        )
      : 0,
};
};

/* =========================================================
   CUSTOMER INSIGHTS
========================================================= */

const getCustomerInsights = async (dateRange) => {
  const [
    totalCustomers,
    newCustomers,
    periodOrders,
  ] = await Promise.all([
    User.count(),

    User.count({
      where: getOrderDateWhere(
        dateRange.startDate,
        dateRange.endDate
      ),
    }),

    Order.findAll({
      where: {
        ...getRevenueOrderWhere(),
        ...getOrderDateWhere(
          dateRange.startDate,
          dateRange.endDate
        ),

        userId: {
          [Op.ne]: null,
        },
      },

      attributes: [
        "userId",
        "id",
      ],

      raw: true,
    }),
  ]);

  const customerOrderMap = new Map();

  for (const order of periodOrders) {
    const userId = order.userId;

    customerOrderMap.set(
      userId,
      (customerOrderMap.get(userId) || 0) + 1
    );
  }

  const activeCustomers = customerOrderMap.size;

  const returningCustomers = Array.from(
    customerOrderMap.values()
  ).filter((count) => count > 1).length;

  const oneTimeCustomers =
    activeCustomers - returningCustomers;

  const repeatPurchaseRate =
    activeCustomers > 0
      ? roundNumber(
          (returningCustomers / activeCustomers) * 100
        )
      : 0;

  return {
    totalCustomers,
    newCustomers,
    activeCustomers,
    returningCustomers,
    oneTimeCustomers,

    customerSplit: {
      returning: returningCustomers,
      oneTime: oneTimeCustomers,

      returningPercentage:
        activeCustomers > 0
          ? roundNumber(
              (returningCustomers / activeCustomers) * 100
            )
          : 0,

      oneTimePercentage:
        activeCustomers > 0
          ? roundNumber(
              (oneTimeCustomers / activeCustomers) * 100
            )
          : 0,
    },

    repeatPurchaseRate,

    /*
      Visitor/session tracking model is not currently
      available in the supplied model schemas.
    */
    conversionRate: null,
  };
};

/* =========================================================
   PRODUCT PERFORMANCE
========================================================= */

const getProductPerformance = async (
  dateRange,
  limit = 5
) => {
  const safeLimit = getSafeLimit(limit);

  const [currentItems, previousItems] =
    await Promise.all([
      OrderItem.findAll({
        where: {
          isFreeGift: false,
        },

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

            where: {
              ...getRevenueOrderWhere(),
              ...getOrderDateWhere(
                dateRange.startDate,
                dateRange.endDate
              ),
            },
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
      }),

      OrderItem.findAll({
        where: {
          isFreeGift: false,
        },

        attributes: [
          "id",
          "productId",
          "quantity",
          "lineTotal",
        ],

        include: [
          {
            model: Order,
            as: "order",
            required: true,

            attributes: [],

            where: {
              ...getRevenueOrderWhere(),
              ...getOrderDateWhere(
                dateRange.previousStartDate,
                dateRange.previousEndDate
              ),
            },
          },
        ],
      }),
    ]);

  const previousMap = new Map();

  for (const item of previousItems) {
    const data = item.toJSON();

    const key = data.productId
      ? `product-${data.productId}`
      : `item-${data.id}`;

    if (!previousMap.has(key)) {
      previousMap.set(key, {
        revenue: 0,
        unitsSold: 0,
      });
    }

    const product = previousMap.get(key);

    product.revenue += toNumber(data.lineTotal);
    product.unitsSold += toNumber(data.quantity);
  }

  const productMap = new Map();

  for (const item of currentItems) {
    const data = item.toJSON();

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
        orders: new Set(),
      });
    }

    const product = productMap.get(productKey);

    product.unitsSold += toNumber(data.quantity);
    product.revenue += toNumber(data.lineTotal);

    if (data.orderId) {
      product.orders.add(data.orderId);
    }
  }

  const products = Array.from(
    productMap.entries()
  ).map(([key, product]) => {
    const previousKey = product.productId
      ? `product-${product.productId}`
      : null;

    const previous = previousKey
      ? previousMap.get(previousKey)
      : null;

    return {
      productId: product.productId,
      name: product.name,
      slug: product.slug,
      image: product.image,
      category: product.category,

      unitsSold: product.unitsSold,
      revenue: roundNumber(product.revenue),
      orders: product.orders.size,

      growth: calculatePercentageChange(
        product.revenue,
        previous?.revenue || 0
      ),
    };
  });

  return products
    .sort((a, b) => {
      if (b.revenue !== a.revenue) {
        return b.revenue - a.revenue;
      }

      return b.unitsSold - a.unitsSold;
    })
    .slice(0, safeLimit)
    .map((product, index) => ({
      rank: index + 1,
      ...product,
    }));
};

/* =========================================================
   CATEGORY PERFORMANCE
========================================================= */

const getCategoryPerformance = async (
  dateRange,
  limit = 6
) => {
  const safeLimit = getSafeLimit(limit, 6);

  const [currentItems, previousItems] =
    await Promise.all([
      OrderItem.findAll({
        where: {
          isFreeGift: false,
          productId: {
            [Op.ne]: null,
          },
        },

        attributes: [
          "id",
          "productId",
          "quantity",
          "lineTotal",
        ],

        include: [
          {
            model: Order,
            as: "order",
            required: true,

            attributes: [],

            where: {
              ...getRevenueOrderWhere(),
              ...getOrderDateWhere(
                dateRange.startDate,
                dateRange.endDate
              ),
            },
          },

          {
            model: Product,
            as: "product",
            required: true,

            attributes: [
              "id",
              "category_id",
            ],

            include: [
              {
                model: Category,
                as: "category",
                required: true,

                attributes: [
                  "id",
                  "name",
                ],
              },
            ],
          },
        ],
      }),

      OrderItem.findAll({
        where: {
          isFreeGift: false,
          productId: {
            [Op.ne]: null,
          },
        },

        attributes: [
          "id",
          "productId",
          "quantity",
          "lineTotal",
        ],

        include: [
          {
            model: Order,
            as: "order",
            required: true,

            attributes: [],

            where: {
              ...getRevenueOrderWhere(),
              ...getOrderDateWhere(
                dateRange.previousStartDate,
                dateRange.previousEndDate
              ),
            },
          },

          {
            model: Product,
            as: "product",
            required: true,

            attributes: [
              "id",
              "category_id",
            ],
          },
        ],
      }),
    ]);

  const previousMap = new Map();

  for (const item of previousItems) {
    const data = item.toJSON();

    const categoryId = data.product?.category_id;

    if (!categoryId) {
      continue;
    }

    if (!previousMap.has(categoryId)) {
      previousMap.set(categoryId, {
        revenue: 0,
        unitsSold: 0,
      });
    }

    const category = previousMap.get(categoryId);

    category.revenue += toNumber(data.lineTotal);
    category.unitsSold += toNumber(data.quantity);
  }

  const categoryMap = new Map();

  for (const item of currentItems) {
    const data = item.toJSON();

    const categoryData = data.product?.category;

    if (!categoryData) {
      continue;
    }

    const categoryId = categoryData.id;

    if (!categoryMap.has(categoryId)) {
      categoryMap.set(categoryId, {
        id: categoryId,
        name: categoryData.name,
        revenue: 0,
        unitsSold: 0,
        orders: new Set(),
      });
    }

    const category = categoryMap.get(categoryId);

    category.revenue += toNumber(data.lineTotal);
    category.unitsSold += toNumber(data.quantity);

    if (data.orderId) {
      category.orders.add(data.orderId);
    }
  }

  return Array.from(categoryMap.values())
    .map((category) => {
      const previous = previousMap.get(category.id);

      return {
        id: category.id,
        name: category.name,

        revenue: roundNumber(category.revenue),
        orders: category.orders.size,
        unitsSold: category.unitsSold,

        growth: calculatePercentageChange(
          category.revenue,
          previous?.revenue || 0
        ),
      };
    })
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, safeLimit);
};

/* =========================================================
   FULFILLMENT TIME HELPERS
========================================================= */

const getAverageDays = (records, startField, endField) => {
  const durations = [];

  for (const record of records) {
    const start = record[startField];
    const end = record[endField];

    if (!start || !end) {
      continue;
    }

    const difference =
      new Date(end).getTime() -
      new Date(start).getTime();

    if (
      !Number.isFinite(difference) ||
      difference < 0
    ) {
      continue;
    }

    durations.push(
      difference / (1000 * 60 * 60 * 24)
    );
  }

  if (durations.length === 0) {
    return null;
  }

  const average =
    durations.reduce((sum, value) => sum + value, 0) /
    durations.length;

  return roundNumber(average, 1);
};

/* =========================================================
   FULFILLMENT ANALYTICS
========================================================= */

const getFulfillmentAnalytics = async (dateRange) => {
  const [orders, shipments] = await Promise.all([
    Order.findAll({
      where: getOrderDateWhere(
        dateRange.startDate,
        dateRange.endDate
      ),

      attributes: [
        "id",
        "orderStatus",
        "createdAt",
      ],

      raw: true,
    }),

    Shipment.findAll({
      attributes: [
        "id",
        "orderId",
        "status",
        "shippedAt",
        "deliveredAt",
        "createdAt",
      ],

      include: [
        {
          model: Order,
          as: "order",
          required: true,

          attributes: [],

          where: getOrderDateWhere(
            dateRange.startDate,
            dateRange.endDate
          ),
        },
      ],
    }),
  ]);

  const totalOrders = orders.length;

  const orderStatusMap = new Map();

  for (const order of orders) {
    orderStatusMap.set(
      order.orderStatus,
      (orderStatusMap.get(order.orderStatus) || 0) + 1
    );
  }

  const shipmentStatusMap = new Map();

  for (const shipment of shipments) {
    const data = shipment.toJSON();

    shipmentStatusMap.set(
      data.status,
      (shipmentStatusMap.get(data.status) || 0) + 1
    );
  }

  const statuses = FULFILLMENT_STATUS_CONFIG.map(
    (config) => {
      const count =
        config.orderStatuses.reduce(
          (total, status) =>
            total + (orderStatusMap.get(status) || 0),
          0
        ) ||
        config.shipmentStatuses.reduce(
          (total, status) =>
            total + (shipmentStatusMap.get(status) || 0),
          0
        );

      return {
        key: config.key,
        label: config.label,
        description: config.description,
        count,

        percentage:
          totalOrders > 0
            ? roundNumber(
                (count / totalOrders) * 100
              )
            : 0,
      };
    }
  );

  const deliveredOrders =
    orderStatusMap.get("DELIVERED") || 0;

  const cancelledOrders =
    orderStatusMap.get("CANCELLED") || 0;

  const deliveryRate =
    totalOrders > 0
      ? roundNumber(
          (deliveredOrders / totalOrders) * 100
        )
      : 0;

  const cancellationRate =
    totalOrders > 0
      ? roundNumber(
          (cancelledOrders / totalOrders) * 100
        )
      : 0;

  const shipmentData = shipments.map((shipment) =>
    shipment.toJSON()
  );

  const averageProcessingTime = getAverageDays(
    shipmentData,
    "createdAt",
    "shippedAt"
  );

  const averageDeliveryTime = getAverageDays(
    shipmentData,
    "shippedAt",
    "deliveredAt"
  );

  return {
    totalOrders,

    deliveryRate,
    cancellationRate,

    statuses,

    metrics: {
      averageProcessingTime,
      averageDeliveryTime,
      cancellationRate,
    },

    deliveryPerformance: {
      deliveredOrders,
      totalOrders,
      rate: deliveryRate,
    },

    cancellationPerformance: {
      cancelledOrders,
      totalOrders,
      rate: cancellationRate,
    },

    totalFulfillmentDays:
      averageProcessingTime !== null &&
      averageDeliveryTime !== null
        ? roundNumber(
            averageProcessingTime +
              averageDeliveryTime,
            1
          )
        : null,
  };
};

/* =========================================================
   ANALYTICS OVERVIEW
========================================================= */

const getAnalyticsOverview = async (dateRange) => {
  const [
    comparison,
    ordersOverview,
    customerInsights,
  ] = await Promise.all([
    getPeriodComparison(dateRange),

    getOrdersOverview(dateRange),

    getCustomerInsights(dateRange),
  ]);

  return {
    dateRange: {
      range: dateRange.range,
      startDate: dateRange.startDate,
      endDate: dateRange.endDate,
      previousStartDate: dateRange.previousStartDate,
      previousEndDate: dateRange.previousEndDate,
    },

    stats: {
      totalRevenue: {
        value: comparison.current.revenue,
        change: comparison.changes.revenue,
      },

      totalOrders: {
        value: comparison.current.orders,
        change: comparison.changes.orders,
      },

      averageOrderValue: {
        value: comparison.current.averageOrderValue,
        change: comparison.changes.averageOrderValue,
      },

      conversionRate: {
        value: null,
        change: null,
      },

      returningCustomers: {
        value: customerInsights.activeCustomers > 0
          ? roundNumber(
              (customerInsights.returningCustomers /
                customerInsights.activeCustomers) *
                100
            )
          : 0,

        change: null,
      },
    },

    revenue: comparison.current,
    previousRevenue: comparison.previous,

    orders: ordersOverview,
    customers: customerInsights,
  };
};

/* =========================================================
   ANALYTICS EXPORT DATA
========================================================= */

const getAnalyticsExportData = async (dateRange) => {
  const [
    overview,
    sales,
    orders,
    customers,
    products,
    categories,
    fulfillment,
  ] = await Promise.all([
    getAnalyticsOverview(dateRange),

    getSalesOverview(dateRange),

    getOrdersOverview(dateRange),

    getCustomerInsights(dateRange),

    getProductPerformance(dateRange, 50),

    getCategoryPerformance(dateRange, 50),

    getFulfillmentAnalytics(dateRange),
  ]);

  return {
    generatedAt: new Date(),

    dateRange: {
      startDate: dateRange.startDate,
      endDate: dateRange.endDate,
      range: dateRange.range,
    },

    overview,
    sales,
    orders,
    customers,
    products,
    categories,
    fulfillment,
  };
};

/* =========================================================
   COMPLETE ANALYTICS DATA
========================================================= */

const getAnalyticsData = async (filters = {}) => {
  const dateRange = getAnalyticsDateRange(filters);

  const [
    overview,
    sales,
    products,
    categories,
    fulfillment,
  ] = await Promise.all([
    getAnalyticsOverview(dateRange),

    getSalesOverview(dateRange),

    getProductPerformance(
      dateRange,
      filters.productLimit || 5
    ),

    getCategoryPerformance(
      dateRange,
      filters.categoryLimit || 6
    ),

    getFulfillmentAnalytics(dateRange),
  ]);

  return {
    dateRange: overview.dateRange,
    stats: overview.stats,
    salesOverview: sales,
    ordersOverview: overview.orders,
    customerInsights: overview.customers,
    productPerformance: products,
    categoryPerformance: categories,
    fulfillment,
  };
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  getAnalyticsDateRange,
  getAnalyticsOverview,
  getSalesOverview,
  getOrdersOverview,
  getCustomerInsights,
  getProductPerformance,
  getCategoryPerformance,
  getFulfillmentAnalytics,
  getAnalyticsExportData,
  getAnalyticsData,
};
