
"use strict";

const Joi = require("joi");

/* =========================================================
   CONSTANTS
========================================================= */

const DASHBOARD_PERIODS = [
  "7D",
  "30D",
  "90D",
  "1Y",
];

const DEFAULT_PERIOD = "7D";

const DEFAULT_RECENT_ORDERS_LIMIT = 5;
const DEFAULT_TOP_PRODUCTS_LIMIT = 5;
const DEFAULT_RECENT_REVIEWS_LIMIT = 5;

const MAX_DASHBOARD_LIST_LIMIT = 20;

/* =========================================================
   COMMON FIELDS
========================================================= */

const dashboardPeriodField = Joi.string()
  .trim()
  .uppercase()
  .valid(...DASHBOARD_PERIODS)
  .default(DEFAULT_PERIOD)
  .messages({
    "string.base": "Dashboard period must be a valid string.",
    "string.empty": "Dashboard period is required.",
    "any.only": "Period must be 7D, 30D, 90D, or 1Y.",
  });

const dashboardLimitField = Joi.number()
  .integer()
  .min(1)
  .max(MAX_DASHBOARD_LIST_LIMIT)
  .messages({
    "number.base": "Limit must be a valid number.",
    "number.integer": "Limit must be an integer.",
    "number.min": "Limit must be at least 1.",
    "number.max": `Limit cannot exceed ${MAX_DASHBOARD_LIST_LIMIT}.`,
  });

/* =========================================================
   GET COMPLETE DASHBOARD
========================================================= */

const getDashboardSchema = Joi.object({
  period: dashboardPeriodField,

  recentOrdersLimit: dashboardLimitField
    .default(DEFAULT_RECENT_ORDERS_LIMIT),

  topProductsLimit: dashboardLimitField
    .default(DEFAULT_TOP_PRODUCTS_LIMIT),

  recentReviewsLimit: dashboardLimitField
    .default(DEFAULT_RECENT_REVIEWS_LIMIT),
}).unknown(false);

/* =========================================================
   GET SALES OVERVIEW
========================================================= */

const getSalesOverviewSchema = Joi.object({
  period: dashboardPeriodField,
}).unknown(false);

/* =========================================================
   GET DASHBOARD LISTS
========================================================= */

const getDashboardListSchema = Joi.object({
  limit: dashboardLimitField.default(5),
}).unknown(false);

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  DASHBOARD_PERIODS,

  DEFAULT_PERIOD,

  DEFAULT_RECENT_ORDERS_LIMIT,
  DEFAULT_TOP_PRODUCTS_LIMIT,
  DEFAULT_RECENT_REVIEWS_LIMIT,

  MAX_DASHBOARD_LIST_LIMIT,

  dashboardPeriodField,
  dashboardLimitField,

  getDashboardSchema,
  getSalesOverviewSchema,
  getDashboardListSchema,
};
