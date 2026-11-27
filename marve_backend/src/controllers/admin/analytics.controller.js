
"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");

const { adminAnalyticsService } = require("../../services");

const {
  getAnalyticsSchema,
  getAnalyticsOverviewSchema,
  getAnalyticsSalesSchema,
  getAnalyticsOrdersSchema,
  getAnalyticsCustomersSchema,
  getAnalyticsProductsSchema,
  getAnalyticsCategoriesSchema,
  getAnalyticsFulfillmentSchema,
  getAnalyticsExportSchema,
} = require("../../validations/admin/analytics.validation");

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
   COMMON DATE FILTER
========================================================= */

const getDateFilters = (query) => ({
  range: query.range,
  ...(query.startDate && {
    startDate: query.startDate,
  }),
  ...(query.endDate && {
    endDate: query.endDate,
  }),
});

/* =========================================================
   GET COMPLETE ANALYTICS
========================================================= */

const getAnalytics = asyncHandler(async (req, res) => {
  const query = validateRequest(
    res,
    getAnalyticsSchema,
    req.query
  );

  if (!query) return;

  const result = await adminAnalyticsService.getAnalytics({
    ...getDateFilters(query),
    productLimit: query.productLimit,
    categoryLimit: query.categoryLimit,
  });

  return ResponseHelper.success(
    res,
    "Analytics data fetched successfully.",
    result
  );
});

/* =========================================================
   REFRESH ANALYTICS
========================================================= */

const refreshAnalytics = asyncHandler(async (req, res) => {
  const query = validateRequest(
    res,
    getAnalyticsSchema,
    req.query
  );

  if (!query) return;

  // Fetches fresh analytics data using the selected filters.
  const result = await adminAnalyticsService.getAnalytics({
    ...getDateFilters(query),
    productLimit: query.productLimit,
    categoryLimit: query.categoryLimit,
  });

  return ResponseHelper.success(
    res,
    "Analytics refreshed successfully.",
    result
  );
});

/* =========================================================
   GET ANALYTICS OVERVIEW
========================================================= */

const getAnalyticsOverview = asyncHandler(async (req, res) => {
  const query = validateRequest(
    res,
    getAnalyticsOverviewSchema,
    req.query
  );

  if (!query) return;

  const result =
    await adminAnalyticsService.getAnalyticsOverview(
      getDateFilters(query)
    );

  return ResponseHelper.success(
    res,
    "Analytics overview fetched successfully.",
    result
  );
});

/* =========================================================
   GET SALES ANALYTICS
========================================================= */

const getAnalyticsSales = asyncHandler(async (req, res) => {
  const query = validateRequest(
    res,
    getAnalyticsSalesSchema,
    req.query
  );

  if (!query) return;

  const result =
    await adminAnalyticsService.getSalesOverview({
      ...getDateFilters(query),
      period: query.period || "30D",
    });

  return ResponseHelper.success(
    res,
    "Sales analytics fetched successfully.",
    result
  );
});

/* =========================================================
   GET ORDERS ANALYTICS
========================================================= */

const getAnalyticsOrders = asyncHandler(async (req, res) => {
  const query = validateRequest(
    res,
    getAnalyticsOrdersSchema,
    req.query
  );

  if (!query) return;

  const result =
    await adminAnalyticsService.getOrdersOverview(
      getDateFilters(query)
    );

  return ResponseHelper.success(
    res,
    "Orders analytics fetched successfully.",
    result
  );
});

/* =========================================================
   GET CUSTOMER INSIGHTS
========================================================= */

const getAnalyticsCustomers = asyncHandler(async (req, res) => {
  const query = validateRequest(
    res,
    getAnalyticsCustomersSchema,
    req.query
  );

  if (!query) return;

  const result =
    await adminAnalyticsService.getCustomerInsights(
      getDateFilters(query)
    );

  return ResponseHelper.success(
    res,
    "Customer insights fetched successfully.",
    result
  );
});

/* =========================================================
   GET PRODUCT PERFORMANCE
========================================================= */

const getAnalyticsProducts = asyncHandler(async (req, res) => {
  const query = validateRequest(
    res,
    getAnalyticsProductsSchema,
    req.query
  );

  if (!query) return;

  const result =
    await adminAnalyticsService.getProductPerformance({
      ...getDateFilters(query),
      limit: query.limit,
    });

  return ResponseHelper.success(
    res,
    "Product performance fetched successfully.",
    result
  );
});

/* =========================================================
   GET CATEGORY PERFORMANCE
========================================================= */

const getAnalyticsCategories = asyncHandler(async (req, res) => {
  const query = validateRequest(
    res,
    getAnalyticsCategoriesSchema,
    req.query
  );

  if (!query) return;

  const result =
    await adminAnalyticsService.getCategoryPerformance({
      ...getDateFilters(query),
      limit: query.limit,
    });

  return ResponseHelper.success(
    res,
    "Category performance fetched successfully.",
    result
  );
});

/* =========================================================
   GET FULFILLMENT ANALYTICS
========================================================= */

const getAnalyticsFulfillment = asyncHandler(async (req, res) => {
  const query = validateRequest(
    res,
    getAnalyticsFulfillmentSchema,
    req.query
  );

  if (!query) return;

  const result =
    await adminAnalyticsService.getFulfillmentAnalytics(
      getDateFilters(query)
    );

  return ResponseHelper.success(
    res,
    "Fulfillment analytics fetched successfully.",
    result
  );
});

/* =========================================================
   EXPORT ANALYTICS REPORT
========================================================= */

const exportAnalytics = asyncHandler(async (req, res) => {
  const query = validateRequest(
    res,
    getAnalyticsExportSchema,
    req.query
  );

  if (!query) return;

  const result =
    await adminAnalyticsService.getAnalyticsExport(
      getDateFilters(query)
    );

  if (
    !result ||
    typeof result.content !== "string" ||
    !result.filename
  ) {
    throw new Error(
      "Analytics export could not be generated."
    );
  }

  res.setHeader(
    "Content-Type",
    result.contentType || "text/csv; charset=utf-8"
  );

  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${result.filename}"`
  );

  res.setHeader(
    "Access-Control-Expose-Headers",
    "Content-Disposition"
  );

  return res.status(200).send(result.content);
});

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  getAnalytics,
  refreshAnalytics,

  getAnalyticsOverview,
  getAnalyticsSales,
  getAnalyticsOrders,
  getAnalyticsCustomers,
  getAnalyticsProducts,
  getAnalyticsCategories,
  getAnalyticsFulfillment,

  exportAnalytics,
};
