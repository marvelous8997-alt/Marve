
"use strict";

const {
  adminAnalyticsRepository,
} = require("../../repositories");

const ApiError = require("../../utils/ApiError");
const logger = require("../../utils/winston.util");

/* =========================================================
   CONSTANTS
========================================================= */

const ANALYTICS_RANGES = [
  "today",
  "7-days",
  "30-days",
  "90-days",
  "this-year",
  "custom",
];

const DEFAULT_LIMITS = {
  PRODUCTS: 5,
  CATEGORIES: 6,
  EXPORT: 50,
};

const MAX_LIMIT = 50;

/* =========================================================
   COMMON HELPERS
========================================================= */

const toNumber = (value) => {
  const number = Number(value || 0);

  return Number.isFinite(number) ? number : 0;
};

const RANGE_ALIASES = {
  TODAY: "today",
  "7D": "7-days",
  "30D": "30-days",
  "90D": "90-days",
  THIS_YEAR: "this-year",
  CUSTOM: "custom",
};

const normalizeRange = (range = "30-days") => {
  const input = String(range).trim();

  // Frontend values: TODAY, 7D, 30D, etc.
  const mappedRange =
    RANGE_ALIASES[input.toUpperCase()] || input.toLowerCase();

  if (!ANALYTICS_RANGES.includes(mappedRange)) {
    throw new ApiError(
      400,
      `Invalid analytics range. Allowed values: ${ANALYTICS_RANGES.join(", ")}.`
    );
  }

  return mappedRange;
};

const normalizeLimit = (
  value,
  defaultValue = 5,
  maxValue = MAX_LIMIT
) => {
  if (
    value === undefined ||
    value === null ||
    value === ""
  ) {
    return defaultValue;
  }

  const limit = Number(value);

  if (
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > maxValue
  ) {
    throw new ApiError(
      400,
      `Limit must be an integer between 1 and ${maxValue}.`
    );
  }

  return limit;
};

const normalizeDate = (value, fieldName) => {
  if (!value) {
    return null;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new ApiError(
      400,
      `Invalid ${fieldName}. Please provide a valid date.`
    );
  }

  return date;
};

const normalizeAnalyticsQuery = (query = {}) => {
  const range = normalizeRange(
    query.range || "30-days"
  );

  const startDate = normalizeDate(
    query.startDate,
    "startDate"
  );

  const endDate = normalizeDate(
    query.endDate,
    "endDate"
  );

  if (range === "custom") {
    if (!startDate || !endDate) {
      throw new ApiError(
        400,
        "Both startDate and endDate are required for custom range."
      );
    }

    if (startDate > endDate) {
      throw new ApiError(
        400,
        "startDate cannot be greater than endDate."
      );
    }

    if (endDate > new Date()) {
      throw new ApiError(
        400,
        "endDate cannot be in the future."
      );
    }
  }

  return {
    range,

    startDate:
      range === "custom"
        ? startDate
        : undefined,

    endDate:
      range === "custom"
        ? endDate
        : undefined,

    productLimit: normalizeLimit(
      query.productLimit,
      DEFAULT_LIMITS.PRODUCTS
    ),

    categoryLimit: normalizeLimit(
      query.categoryLimit,
      DEFAULT_LIMITS.CATEGORIES
    ),
  };
};

/* =========================================================
   SERIALIZERS
========================================================= */

const serializeDateRange = (dateRange) => {
  return {
    range: dateRange?.range || "30-days",

    startDate: dateRange?.startDate || null,

    endDate: dateRange?.endDate || null,

    previousStartDate:
      dateRange?.previousStartDate || null,

    previousEndDate:
      dateRange?.previousEndDate || null,
  };
};

/* ========================= Stats ========================= */

const serializeStats = (stats = {}) => {
  return {
    totalRevenue: {
      value: toNumber(
        stats.totalRevenue?.value
      ),

      change:
        stats.totalRevenue?.change === null
          ? null
          : toNumber(stats.totalRevenue?.change),
    },

    totalOrders: {
      value: toNumber(
        stats.totalOrders?.value
      ),

      change:
        stats.totalOrders?.change === null
          ? null
          : toNumber(stats.totalOrders?.change),
    },

    averageOrderValue: {
      value: toNumber(
        stats.averageOrderValue?.value
      ),

      change:
        stats.averageOrderValue?.change === null
          ? null
          : toNumber(stats.averageOrderValue?.change),
    },

    conversionRate: {
      value:
        stats.conversionRate?.value === null
          ? null
          : toNumber(stats.conversionRate?.value),

      change:
        stats.conversionRate?.change === null
          ? null
          : toNumber(stats.conversionRate?.change),
    },

    returningCustomers: {
      value: toNumber(
        stats.returningCustomers?.value
      ),

      change:
        stats.returningCustomers?.change === null
          ? null
          : toNumber(stats.returningCustomers?.change),
    },
  };
};

/* ========================= Sales Overview ========================= */

const serializeSalesOverview = (result = {}) => {
  const summary = result.summary || {};

  const chart = Array.isArray(result.chart)
    ? result.chart
    : [];

  return {
    period: result.period || null,

    summary: {
      totalSales: toNumber(summary.totalSales),

      grossRevenue: toNumber(summary.grossRevenue),

      refunds: toNumber(summary.refunds),

      totalOrders: toNumber(summary.totalOrders),

      averageOrderValue: toNumber(
        summary.averageOrderValue
      ),
    },

    chart: chart.map((item) => ({
      label: item.label || "",

      date: item.date || null,

      sales: toNumber(item.sales),

      orders: toNumber(item.orders),
    })),
  };
};

/* ========================= Orders Overview ========================= */

const serializeOrdersOverview = (result = {}) => {
  const statuses = Array.isArray(result.statuses)
    ? result.statuses
    : [];

  return {
    totalOrders: toNumber(result.totalOrders),

    deliveryRate: toNumber(result.deliveryRate),

    cancellationRate: toNumber(
      result.cancellationRate
    ),

    statuses: statuses.map((status) => ({
      key: status.key || "",
      label: status.label || "",
      count: toNumber(status.count),
      percentage: toNumber(status.percentage),
    })),
  };
};

/* ========================= Customer Insights ========================= */

const serializeCustomerInsights = (result = {}) => {
  const customerSplit = result.customerSplit || {};

  return {
    totalCustomers: toNumber(
      result.totalCustomers
    ),

    newCustomers: toNumber(
      result.newCustomers
    ),

    activeCustomers: toNumber(
      result.activeCustomers
    ),

    returningCustomers: toNumber(
      result.returningCustomers
    ),

    oneTimeCustomers: toNumber(
      result.oneTimeCustomers
    ),

    customerSplit: {
      returning: toNumber(
        customerSplit.returning
      ),

      oneTime: toNumber(
        customerSplit.oneTime
      ),

      returningPercentage: toNumber(
        customerSplit.returningPercentage
      ),

      oneTimePercentage: toNumber(
        customerSplit.oneTimePercentage
      ),
    },

    repeatPurchaseRate: toNumber(
      result.repeatPurchaseRate
    ),

    conversionRate:
      result.conversionRate === null
        ? null
        : toNumber(result.conversionRate),
  };
};

/* ========================= Product Performance ========================= */

const serializeProductPerformance = (products) => {
  if (!Array.isArray(products)) {
    return [];
  }

  return products.map((product, index) => ({
    rank: toNumber(product.rank) || index + 1,

    productId: product.productId || null,

    name: product.name || "Unknown Product",

    slug: product.slug || null,

    image: product.image || null,

    category: product.category || "Uncategorized",

    unitsSold: toNumber(product.unitsSold),

    revenue: toNumber(product.revenue),

    orders: toNumber(product.orders),

    growth: toNumber(product.growth),
  }));
};

/* ========================= Category Performance ========================= */

const serializeCategoryPerformance = (categories) => {
  if (!Array.isArray(categories)) {
    return [];
  }

  return categories.map((category) => ({
    id: category.id,

    name: category.name || "Unknown Category",

    revenue: toNumber(category.revenue),

    orders: toNumber(category.orders),

    unitsSold: toNumber(category.unitsSold),

    growth: toNumber(category.growth),
  }));
};

/* ========================= Fulfillment ========================= */

const serializeFulfillment = (result = {}) => {
  const metrics = result.metrics || {};

  const statuses = Array.isArray(result.statuses)
    ? result.statuses
    : [];

  const deliveryPerformance =
    result.deliveryPerformance || {};

  const cancellationPerformance =
    result.cancellationPerformance || {};

  return {
    totalOrders: toNumber(result.totalOrders),

    deliveryRate: toNumber(result.deliveryRate),

    cancellationRate: toNumber(
      result.cancellationRate
    ),

    statuses: statuses.map((status) => ({
      key: status.key || "",

      label: status.label || "",

      description: status.description || "",

      count: toNumber(status.count),

      percentage: toNumber(status.percentage),
    })),

    metrics: {
      averageProcessingTime:
        metrics.averageProcessingTime === null
          ? null
          : toNumber(metrics.averageProcessingTime),

      averageDeliveryTime:
        metrics.averageDeliveryTime === null
          ? null
          : toNumber(metrics.averageDeliveryTime),

      cancellationRate: toNumber(
        metrics.cancellationRate
      ),
    },

    deliveryPerformance: {
      deliveredOrders: toNumber(
        deliveryPerformance.deliveredOrders
      ),

      totalOrders: toNumber(
        deliveryPerformance.totalOrders
      ),

      rate: toNumber(
        deliveryPerformance.rate
      ),
    },

    cancellationPerformance: {
      cancelledOrders: toNumber(
        cancellationPerformance.cancelledOrders
      ),

      totalOrders: toNumber(
        cancellationPerformance.totalOrders
      ),

      rate: toNumber(
        cancellationPerformance.rate
      ),
    },

    totalFulfillmentDays:
      result.totalFulfillmentDays === null
        ? null
        : toNumber(result.totalFulfillmentDays),
  };
};

/* =========================================================
   CSV HELPERS
========================================================= */

const escapeCsvValue = (value) => {
  if (value === null || value === undefined) {
    return '""';
  }

  const normalized = String(value);

  return `"${normalized.replace(/"/g, '""')}"`;
};

const createCsvRow = (values = []) => {
  return values.map(escapeCsvValue).join(",");
};

const createCsvSection = (title, headers, rows) => {
  const lines = [
    createCsvRow([title]),
    createCsvRow(headers),
  ];

  for (const row of rows) {
    lines.push(createCsvRow(row));
  }

  lines.push("");

  return lines;
};

const serializeAnalyticsCsv = (data = {}) => {
  const lines = [];

  const overview = data.overview || {};
  const sales = data.sales || {};
  const orders = data.orders || {};
  const customers = data.customers || {};
  const fulfillment = data.fulfillment || {};

  const dateRange = data.dateRange || {};

  lines.push(
    createCsvRow(["MARVE - ANALYTICS REPORT"])
  );

  lines.push(
    createCsvRow([
      "Generated At",
      data.generatedAt || new Date().toISOString(),
    ])
  );

  lines.push(
    createCsvRow([
      "Date Range",
      dateRange.range || "",
    ])
  );

  lines.push(
    createCsvRow([
      "Start Date",
      dateRange.startDate || "",
    ])
  );

  lines.push(
    createCsvRow([
      "End Date",
      dateRange.endDate || "",
    ])
  );

  lines.push("");

  /* ========================= Overview ========================= */

  const stats = overview.stats || {};

  lines.push(
    ...createCsvSection(
      "OVERVIEW",
      ["Metric", "Value", "Change (%)"],
      [
        [
          "Total Revenue",
          stats.totalRevenue?.value || 0,
          stats.totalRevenue?.change ?? "",
        ],
        [
          "Total Orders",
          stats.totalOrders?.value || 0,
          stats.totalOrders?.change ?? "",
        ],
        [
          "Average Order Value",
          stats.averageOrderValue?.value || 0,
          stats.averageOrderValue?.change ?? "",
        ],
        [
          "Conversion Rate",
          stats.conversionRate?.value ?? "",
          stats.conversionRate?.change ?? "",
        ],
        [
          "Returning Customers (%)",
          stats.returningCustomers?.value || 0,
          stats.returningCustomers?.change ?? "",
        ],
      ]
    )
  );

  /* ========================= Sales ========================= */

  lines.push(
    ...createCsvSection(
      "SALES OVERVIEW",
      [
        "Date",
        "Label",
        "Revenue",
        "Orders",
      ],
      (sales.chart || []).map((item) => [
        item.date,
        item.label,
        item.sales,
        item.orders,
      ])
    )
  );

  /* ========================= Order Status ========================= */

  lines.push(
    ...createCsvSection(
      "ORDER STATUS",
      [
        "Status",
        "Orders",
        "Percentage (%)",
      ],
      (orders.statuses || []).map((item) => [
        item.label,
        item.count,
        item.percentage,
      ])
    )
  );

  /* ========================= Customers ========================= */

  lines.push(
    ...createCsvSection(
      "CUSTOMER INSIGHTS",
      [
        "Metric",
        "Value",
      ],
      [
        [
          "Total Customers",
          customers.totalCustomers,
        ],
        [
          "New Customers",
          customers.newCustomers,
        ],
        [
          "Active Customers",
          customers.activeCustomers,
        ],
        [
          "Returning Customers",
          customers.returningCustomers,
        ],
        [
          "One-Time Customers",
          customers.oneTimeCustomers,
        ],
        [
          "Repeat Purchase Rate (%)",
          customers.repeatPurchaseRate,
        ],
      ]
    )
  );

  /* ========================= Products ========================= */

  lines.push(
    ...createCsvSection(
      "PRODUCT PERFORMANCE",
      [
        "Rank",
        "Product",
        "Category",
        "Units Sold",
        "Orders",
        "Revenue",
        "Growth (%)",
      ],
      (data.products || []).map((product) => [
        product.rank,
        product.name,
        product.category,
        product.unitsSold,
        product.orders,
        product.revenue,
        product.growth,
      ])
    )
  );

  /* ========================= Categories ========================= */

  lines.push(
    ...createCsvSection(
      "CATEGORY PERFORMANCE",
      [
        "Category",
        "Revenue",
        "Orders",
        "Units Sold",
        "Growth (%)",
      ],
      (data.categories || []).map((category) => [
        category.name,
        category.revenue,
        category.orders,
        category.unitsSold,
        category.growth,
      ])
    )
  );

  /* ========================= Fulfillment ========================= */

  lines.push(
    ...createCsvSection(
      "FULFILLMENT STATUS",
      [
        "Status",
        "Orders",
        "Percentage (%)",
      ],
      (fulfillment.statuses || []).map((status) => [
        status.label,
        status.count,
        status.percentage,
      ])
    )
  );

  lines.push(
    ...createCsvSection(
      "FULFILLMENT METRICS",
      [
        "Metric",
        "Value",
      ],
      [
        [
          "Delivery Rate (%)",
          fulfillment.deliveryRate,
        ],
        [
          "Cancellation Rate (%)",
          fulfillment.cancellationRate,
        ],
        [
          "Average Processing Time (Days)",
          fulfillment.metrics?.averageProcessingTime ?? "",
        ],
        [
          "Average Delivery Time (Days)",
          fulfillment.metrics?.averageDeliveryTime ?? "",
        ],
        [
          "Total Fulfillment Time (Days)",
          fulfillment.totalFulfillmentDays ?? "",
        ],
      ]
    )
  );

  /*
    UTF-8 BOM helps Excel display currency and
    other Unicode characters correctly.
  */

  return "\uFEFF" + lines.join("\r\n");
};

/* =========================================================
   GET ANALYTICS OVERVIEW
========================================================= */

const getAnalyticsOverview = async (query = {}) => {
  try {
    const filters = normalizeAnalyticsQuery(query);

    const result =
      await adminAnalyticsRepository.getAnalyticsOverview(
        filters
      );

    return {
      dateRange: serializeDateRange(
        result?.dateRange
      ),

      stats: serializeStats(
        result?.stats
      ),

      revenue: {
        grossRevenue: toNumber(
          result?.revenue?.grossRevenue
        ),

        refunds: toNumber(
          result?.revenue?.refunds
        ),

        revenue: toNumber(
          result?.revenue?.revenue
        ),

        orders: toNumber(
          result?.revenue?.orders
        ),

        averageOrderValue: toNumber(
          result?.revenue?.averageOrderValue
        ),
      },

      previousRevenue: {
        grossRevenue: toNumber(
          result?.previousRevenue?.grossRevenue
        ),

        refunds: toNumber(
          result?.previousRevenue?.refunds
        ),

        revenue: toNumber(
          result?.previousRevenue?.revenue
        ),

        orders: toNumber(
          result?.previousRevenue?.orders
        ),

        averageOrderValue: toNumber(
          result?.previousRevenue?.averageOrderValue
        ),
      },

      orders: serializeOrdersOverview(
        result?.orders
      ),

      customers: serializeCustomerInsights(
        result?.customers
      ),
    };
  } catch (error) {
    logger.error(
      "Admin analytics overview failed:",
      error
    );

    throw error;
  }
};

/* =========================================================
   GET SALES OVERVIEW
========================================================= */

const getSalesOverview = async (query = {}) => {
  try {
    const filters = normalizeAnalyticsQuery(query);

    const dateRange =
      await adminAnalyticsRepository.getAnalyticsDateRange(
        filters
      );

    const result =
      await adminAnalyticsRepository.getSalesOverview(
        dateRange
      );

    return serializeSalesOverview(result);
  } catch (error) {
    logger.error(
      "Admin analytics sales overview failed:",
      error
    );

    throw error;
  }
};

/* =========================================================
   GET ORDERS OVERVIEW
========================================================= */

const getOrdersOverview = async (query = {}) => {
  try {
    const filters = normalizeAnalyticsQuery(query);

    const dateRange =
      await adminAnalyticsRepository.getAnalyticsDateRange(
        filters
      );

    const result =
      await adminAnalyticsRepository.getOrdersOverview(
        dateRange
      );

    return serializeOrdersOverview(result);
  } catch (error) {
    logger.error(
      "Admin analytics orders overview failed:",
      error
    );

    throw error;
  }
};

/* =========================================================
   GET CUSTOMER INSIGHTS
========================================================= */

const getCustomerInsights = async (query = {}) => {
  try {
    const filters = normalizeAnalyticsQuery(query);

    const dateRange =
      await adminAnalyticsRepository.getAnalyticsDateRange(
        filters
      );

    const result =
      await adminAnalyticsRepository.getCustomerInsights(
        dateRange
      );

    return serializeCustomerInsights(result);
  } catch (error) {
    logger.error(
      "Admin analytics customer insights failed:",
      error
    );

    throw error;
  }
};

/* =========================================================
   GET PRODUCT PERFORMANCE
========================================================= */

const getProductPerformance = async (query = {}) => {
  try {
    const filters = normalizeAnalyticsQuery(query);

    const dateRange =
      await adminAnalyticsRepository.getAnalyticsDateRange(
        filters
      );

    const products =
      await adminAnalyticsRepository.getProductPerformance(
        dateRange,
        filters.productLimit
      );

    return serializeProductPerformance(products);
  } catch (error) {
    logger.error(
      "Admin analytics product performance failed:",
      error
    );

    throw error;
  }
};

/* =========================================================
   GET CATEGORY PERFORMANCE
========================================================= */

const getCategoryPerformance = async (query = {}) => {
  try {
    const filters = normalizeAnalyticsQuery(query);

    const dateRange =
      await adminAnalyticsRepository.getAnalyticsDateRange(
        filters
      );

    const categories =
      await adminAnalyticsRepository.getCategoryPerformance(
        dateRange,
        filters.categoryLimit
      );

    return serializeCategoryPerformance(categories);
  } catch (error) {
    logger.error(
      "Admin analytics category performance failed:",
      error
    );

    throw error;
  }
};

/* =========================================================
   GET FULFILLMENT ANALYTICS
========================================================= */

const getFulfillmentAnalytics = async (query = {}) => {
  try {
    const filters = normalizeAnalyticsQuery(query);

    const dateRange =
      await adminAnalyticsRepository.getAnalyticsDateRange(
        filters
      );

    const result =
      await adminAnalyticsRepository.getFulfillmentAnalytics(
        dateRange
      );

    return serializeFulfillment(result);
  } catch (error) {
    logger.error(
      "Admin analytics fulfillment failed:",
      error
    );

    throw error;
  }
};

/* =========================================================
   GET COMPLETE ANALYTICS
========================================================= */

const getAnalytics = async (query = {}) => {
  try {
    const filters = normalizeAnalyticsQuery(query);

    const result =
      await adminAnalyticsRepository.getAnalyticsData(
        filters
      );

    return {
      dateRange: serializeDateRange(
        result?.dateRange
      ),

      stats: serializeStats(
        result?.stats
      ),

      salesOverview: serializeSalesOverview(
        result?.salesOverview
      ),

      ordersOverview: serializeOrdersOverview(
        result?.ordersOverview
      ),

      customerInsights: serializeCustomerInsights(
        result?.customerInsights
      ),

      productPerformance: serializeProductPerformance(
        result?.productPerformance
      ),

      categoryPerformance: serializeCategoryPerformance(
        result?.categoryPerformance
      ),

      fulfillment: serializeFulfillment(
        result?.fulfillment
      ),

      refreshedAt: new Date(),
    };
  } catch (error) {
    logger.error(
      "Admin analytics fetch failed:",
      error
    );

    throw error;
  }
};

/* =========================================================
   EXPORT ANALYTICS REPORT
========================================================= */

const exportAnalytics = async (query = {}) => {
  try {
    const filters = normalizeAnalyticsQuery(query);

    const dateRange =
      await adminAnalyticsRepository.getAnalyticsDateRange(
        filters
      );

    const result =
      await adminAnalyticsRepository.getAnalyticsExportData(
        dateRange
      );

    const csv = serializeAnalyticsCsv(result);

    const startDate = dateRange.startDate
      .toISOString()
      .slice(0, 10);

    const endDate = dateRange.endDate
      .toISOString()
      .slice(0, 10);

    const filename =
      `marve-analytics-${startDate}-to-${endDate}.csv`;

    return {
      filename,
      contentType: "text/csv; charset=utf-8",
      data: csv,
    };
  } catch (error) {
    logger.error(
      "Admin analytics export failed:",
      error
    );

    throw error;
  }
};

/* =========================================================
   REFRESH ANALYTICS
========================================================= */

const refreshAnalytics = async (query = {}) => {
  try {
    const analytics = await getAnalytics(query);

    logger.info(
      "Admin analytics refreshed successfully."
    );

    return analytics;
  } catch (error) {
    logger.error(
      "Admin analytics refresh failed:",
      error
    );

    throw error;
  }
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  getAnalyticsOverview,
  getSalesOverview,
  getOrdersOverview,
  getCustomerInsights,
  getProductPerformance,
  getCategoryPerformance,
  getFulfillmentAnalytics,

  getAnalytics,
  exportAnalytics,
  refreshAnalytics,
};
