
"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");

const { adminDashboardService } = require("../../services");

const {
  getDashboardSchema,
  getSalesOverviewSchema,
  getDashboardListSchema,
} = require("../../validations/admin/dashboard.validation");

/* =========================================================
   VALIDATION HELPER
========================================================= */

const validateRequest = (res, schema, data) => {
  const { error, value } = schema.validate(data, {
    abortEarly: false,
    stripUnknown: true,
    convert: true,
  });

  if (error) {
    ResponseHelper.validationError(
      res,
      error.details.map((item) => item.message)
    );

    return null;
  }

  return value;
};

/* =========================================================
   GET COMPLETE DASHBOARD
========================================================= */

const getDashboard = asyncHandler(async (req, res) => {
  const query = validateRequest(
    res,
    getDashboardSchema,
    req.query
  );

  if (!query) return;

  const result = await adminDashboardService.getDashboard({
    period: query.period,
    recentOrdersLimit: query.recentOrdersLimit,
    topProductsLimit: query.topProductsLimit,
    recentReviewsLimit: query.recentReviewsLimit,
  });

  return ResponseHelper.success(
    res,
    "Dashboard data fetched successfully.",
    result
  );
});

/* =========================================================
   REFRESH DASHBOARD
========================================================= */

const refreshDashboard = asyncHandler(async (req, res) => {
  const query = validateRequest(
    res,
    getDashboardSchema,
    req.query
  );

  if (!query) return;

  const result = await adminDashboardService.refreshDashboard({
    period: query.period,
    recentOrdersLimit: query.recentOrdersLimit,
    topProductsLimit: query.topProductsLimit,
    recentReviewsLimit: query.recentReviewsLimit,
  });

  return ResponseHelper.success(
    res,
    "Dashboard refreshed successfully.",
    result
  );
});

/* =========================================================
   GET DASHBOARD STATS
========================================================= */

const getDashboardStats = asyncHandler(async (req, res) => {
  const result =
    await adminDashboardService.getDashboardStats();

  return ResponseHelper.success(
    res,
    "Dashboard statistics fetched successfully.",
    result
  );
});

/* =========================================================
   GET SALES OVERVIEW
========================================================= */

const getSalesOverview = asyncHandler(async (req, res) => {
  const query = validateRequest(
    res,
    getSalesOverviewSchema,
    req.query
  );

  if (!query) return;

  const result =
    await adminDashboardService.getSalesOverview(
      query.period
    );

  return ResponseHelper.success(
    res,
    "Sales overview fetched successfully.",
    result
  );
});

/* =========================================================
   GET RECENT ORDERS
========================================================= */

const getRecentOrders = asyncHandler(async (req, res) => {
  const query = validateRequest(
    res,
    getDashboardListSchema,
    req.query
  );

  if (!query) return;

  const result =
    await adminDashboardService.getRecentOrders(
      query.limit
    );

  return ResponseHelper.success(
    res,
    "Recent orders fetched successfully.",
    result
  );
});

/* =========================================================
   GET TOP PRODUCTS
========================================================= */

const getTopProducts = asyncHandler(async (req, res) => {
  const query = validateRequest(
    res,
    getDashboardListSchema,
    req.query
  );

  if (!query) return;

  const result =
    await adminDashboardService.getTopProducts(
      query.limit
    );

  return ResponseHelper.success(
    res,
    "Top products fetched successfully.",
    result
  );
});

/* =========================================================
   GET RECENT REVIEWS
========================================================= */

const getRecentReviews = asyncHandler(async (req, res) => {
  const query = validateRequest(
    res,
    getDashboardListSchema,
    req.query
  );

  if (!query) return;

  const result =
    await adminDashboardService.getRecentReviews(
      query.limit
    );

  return ResponseHelper.success(
    res,
    "Recent reviews fetched successfully.",
    result
  );
});

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  getDashboard,
  refreshDashboard,

  getDashboardStats,
  getSalesOverview,
  getRecentOrders,
  getTopProducts,
  getRecentReviews,
};
