
"use strict";

const {
  adminDashboardRepository,
} = require("../../repositories");

const ApiError = require("../../utils/ApiError");
const logger = require("../../utils/winston.util");

/* =========================================================
   CONSTANTS
========================================================= */

const SALES_PERIODS = ["7D", "30D", "90D", "1Y"];

const DEFAULT_LIMITS = {
  RECENT_ORDERS: 5,
  TOP_PRODUCTS: 5,
  RECENT_REVIEWS: 5,
};

/* =========================================================
   HELPERS
========================================================= */

const normalizePeriod = (period = "7D") => {
  const normalized = String(period).trim().toUpperCase();

  if (!SALES_PERIODS.includes(normalized)) {
    throw new ApiError(
      400,
      "Invalid sales period. Allowed values: 7D, 30D, 90D, 1Y."
    );
  }

  return normalized;
};

const normalizeLimit = (
  value,
  defaultValue = 5,
  maxValue = 20
) => {
  if (value === undefined || value === null || value === "") {
    return defaultValue;
  }

  const limit = Number(value);

  if (!Number.isInteger(limit) || limit < 1 || limit > maxValue) {
    throw new ApiError(
      400,
      `Limit must be an integer between 1 and ${maxValue}.`
    );
  }

  return limit;
};

const serializeStats = (stats) => {
  if (!stats || typeof stats !== "object") {
    return {
      totalSales: {
        value: 0,
        change: 0,
        changeLabel: "vs last month",
      },
      totalOrders: {
        value: 0,
        change: 0,
        changeLabel: "vs last month",
      },
      totalCustomers: {
        value: 0,
        change: 0,
        changeLabel: "vs last month",
      },
      totalProducts: {
        value: 0,
        change: 0,
        changeLabel: "vs last month",
      },
    };
  }

  return {
    totalSales: {
      value: Number(stats.totalSales?.value || 0),
      change: Number(stats.totalSales?.change || 0),
      changeLabel:
        stats.totalSales?.changeLabel || "vs last month",
    },

    totalOrders: {
      value: Number(stats.totalOrders?.value || 0),
      change: Number(stats.totalOrders?.change || 0),
      changeLabel:
        stats.totalOrders?.changeLabel || "vs last month",
    },

    totalCustomers: {
      value: Number(stats.totalCustomers?.value || 0),
      change: Number(stats.totalCustomers?.change || 0),
      changeLabel:
        stats.totalCustomers?.changeLabel || "vs last month",
    },

    totalProducts: {
      value: Number(stats.totalProducts?.value || 0),
      change: Number(stats.totalProducts?.change || 0),
      changeLabel:
        stats.totalProducts?.changeLabel || "vs last month",
    },
  };
};

const serializeSalesOverview = (result, period) => {
  const summary = result?.summary || {};

  const chart = Array.isArray(result?.chart)
    ? result.chart
    : [];

  return {
    period,

    summary: {
      totalSales: Number(summary.totalSales || 0),
      totalOrders: Number(summary.totalOrders || 0),
      averageOrderValue: Number(
        summary.averageOrderValue || 0
      ),
    },

    chart: chart.map((item) => ({
      label: item.label || "",
      date: item.date || null,
      sales: Number(item.sales || 0),
      orders: Number(item.orders || 0),
    })),
  };
};


const serializeRecentOrders = (orders) => {
  if (!Array.isArray(orders)) {
    return [];
  }

  return orders.map((order) => ({
    id: order.id,
    uuid: order.uuid,
    orderNumber: order.orderNumber,

    customerName:
      order.customerName?.trim() || "Guest Customer",

    customerEmail:
      order.customerEmail?.trim() || null,

    createdAt: order.createdAt || null,

    itemCount: Number(order.itemCount || 0),
    totalAmount: Number(order.totalAmount || 0),

    orderStatus: order.orderStatus || "PENDING_PAYMENT",
    paymentStatus: order.paymentStatus || "PENDING",
    paymentMethod: order.paymentMethod || null,
  }));
};


const serializeTopProducts = (products) => {
  if (!Array.isArray(products)) {
    return [];
  }

  return products.map((product, index) => ({
    rank: Number(product.rank || index + 1),

    productId: product.productId || null,
    name: product.name || "Unknown Product",
    slug: product.slug || null,
    image: product.image || null,
    category: product.category || "Uncategorized",

    unitsSold: Number(product.unitsSold || 0),
    revenue: Number(product.revenue || 0),
  }));
};

const serializeRecentReviews = (reviews) => {
  if (!Array.isArray(reviews)) {
    return [];
  }

  return reviews.map((review) => ({
    id: review.id,
    uuid: review.uuid,

    customer: {
      name: review.customer?.name || "Customer",
      email: review.customer?.email || null,
    },

    product: {
      id: review.product?.id || null,
      name: review.product?.name || "Product Unavailable",
      slug: review.product?.slug || null,
    },

    rating: Number(review.rating || 0),
    title: review.title || null,
    comment: review.comment || "",
    status: review.status || "APPROVED",
    createdAt: review.createdAt || null,
  }));
};

/* =========================================================
   GET DASHBOARD STATS
========================================================= */

const getDashboardStats = async () => {
  try {
    const stats =
      await adminDashboardRepository.getDashboardStats();

    return serializeStats(stats);
  } catch (error) {
    logger.error("Admin dashboard stats failed:", error);
    throw error;
  }
};

/* =========================================================
   GET SALES OVERVIEW
========================================================= */

const getSalesOverview = async (period = "7D") => {
  try {
    const normalizedPeriod = normalizePeriod(period);

    const result =
      await adminDashboardRepository.getSalesOverview(
        normalizedPeriod
      );

    return serializeSalesOverview(
      result,
      normalizedPeriod
    );
  } catch (error) {
    logger.error("Admin dashboard sales overview failed:", error);
    throw error;
  }
};

/* =========================================================
   GET RECENT ORDERS
========================================================= */

const getRecentOrders = async (limit) => {
  try {
    const normalizedLimit = normalizeLimit(
      limit,
      DEFAULT_LIMITS.RECENT_ORDERS
    );

    const orders =
      await adminDashboardRepository.getRecentOrders(
        normalizedLimit
      );

    return serializeRecentOrders(orders);
  } catch (error) {
    logger.error("Admin dashboard recent orders failed:", error);
    throw error;
  }
};

/* =========================================================
   GET TOP PRODUCTS
========================================================= */

const getTopProducts = async (limit) => {
  try {
    const normalizedLimit = normalizeLimit(
      limit,
      DEFAULT_LIMITS.TOP_PRODUCTS
    );

    const products =
      await adminDashboardRepository.getTopProducts(
        normalizedLimit
      );

    return serializeTopProducts(products);
  } catch (error) {
    logger.error("Admin dashboard top products failed:", error);
    throw error;
  }
};

/* =========================================================
   GET RECENT REVIEWS
========================================================= */

const getRecentReviews = async (limit) => {
  try {
    const normalizedLimit = normalizeLimit(
      limit,
      DEFAULT_LIMITS.RECENT_REVIEWS
    );

    const reviews =
      await adminDashboardRepository.getRecentReviews(
        normalizedLimit
      );

    return serializeRecentReviews(reviews);
  } catch (error) {
    logger.error("Admin dashboard recent reviews failed:", error);
    throw error;
  }
};

/* =========================================================
   GET COMPLETE DASHBOARD
========================================================= */

const getDashboard = async (query = {}) => {
  try {
    const period = normalizePeriod(query.period || "7D");

    const recentOrdersLimit = normalizeLimit(
      query.recentOrdersLimit,
      DEFAULT_LIMITS.RECENT_ORDERS
    );

    const topProductsLimit = normalizeLimit(
      query.topProductsLimit,
      DEFAULT_LIMITS.TOP_PRODUCTS
    );

    const recentReviewsLimit = normalizeLimit(
      query.recentReviewsLimit,
      DEFAULT_LIMITS.RECENT_REVIEWS
    );

    const [
      stats,
      salesOverview,
      recentOrders,
      topProducts,
      recentReviews,
    ] = await Promise.all([
      adminDashboardRepository.getDashboardStats(),

      adminDashboardRepository.getSalesOverview(period),

      adminDashboardRepository.getRecentOrders(
        recentOrdersLimit
      ),

      adminDashboardRepository.getTopProducts(
        topProductsLimit
      ),

      adminDashboardRepository.getRecentReviews(
        recentReviewsLimit
      ),
    ]);

    return {
      stats: serializeStats(stats),

      salesOverview: serializeSalesOverview(
        salesOverview,
        period
      ),

      recentOrders: serializeRecentOrders(recentOrders),

      topProducts: serializeTopProducts(topProducts),

      recentReviews: serializeRecentReviews(recentReviews),

      refreshedAt: new Date(),
    };
  } catch (error) {
    logger.error("Admin dashboard fetch failed:", error);
    throw error;
  }
};

/* =========================================================
   REFRESH DASHBOARD
========================================================= */

const refreshDashboard = async (query = {}) => {
  try {
    // Dashboard data is aggregated directly from existing tables.
    // Refresh simply fetches the latest database values again.
    const dashboard = await getDashboard(query);

    logger.info("Admin dashboard refreshed successfully.");

    return dashboard;
  } catch (error) {
    logger.error("Admin dashboard refresh failed:", error);
    throw error;
  }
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

  getDashboard,
  refreshDashboard,
};
