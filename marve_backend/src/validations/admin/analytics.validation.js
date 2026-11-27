
"use strict";

const Joi = require("joi");

/* =========================================================
   CONSTANTS
========================================================= */

const ANALYTICS_RANGES = [
  "TODAY",
  "7D",
  "30D",
  "90D",
  "THIS_YEAR",
  "CUSTOM",
];

const DEFAULT_ANALYTICS_RANGE = "30D";

const ANALYTICS_LIMITS = {
  PRODUCTS: 20,
  CATEGORIES: 20,
};

const MAX_DATE_RANGE_DAYS = 366;

/* =========================================================
   COMMON FIELDS
========================================================= */

const analyticsRangeField = Joi.string()
  .trim()
  .uppercase()
  .valid(...ANALYTICS_RANGES)
  .default(DEFAULT_ANALYTICS_RANGE)
  .messages({
    "string.base": "Analytics range must be a valid string.",
    "string.empty": "Analytics range is required.",
    "any.only":
      "Range must be TODAY, 7D, 30D, 90D, THIS_YEAR, or CUSTOM.",
  });

const analyticsDateField = Joi.date()
  .iso()
  .messages({
    "date.base": "Date must be a valid date.",
    "date.format": "Date must be in YYYY-MM-DD format.",
  });

const analyticsLimitField = Joi.number()
  .integer()
  .min(1)
  .max(ANALYTICS_LIMITS.PRODUCTS)
  .messages({
    "number.base": "Limit must be a valid number.",
    "number.integer": "Limit must be an integer.",
    "number.min": "Limit must be at least 1.",
    "number.max":
      `Limit cannot exceed ${ANALYTICS_LIMITS.PRODUCTS}.`,
  });

/* =========================================================
   DATE RANGE VALIDATION
========================================================= */

const validateAnalyticsDateRange = (value, helpers) => {
  const { range, startDate, endDate } = value;

  if (range !== "CUSTOM") {
    return value;
  }

  if (!startDate || !endDate) {
    return helpers.error("any.custom", {
      message:
        "Start date and end date are required for custom range.",
    });
  }

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (end < start) {
    return helpers.error("any.custom", {
      message: "End date cannot be earlier than start date.",
    });
  }

  const differenceInDays =
    Math.floor(
      (end.getTime() - start.getTime()) /
        (1000 * 60 * 60 * 24)
    ) + 1;

  if (differenceInDays > MAX_DATE_RANGE_DAYS) {
    return helpers.error("any.custom", {
      message:
        `Custom date range cannot exceed ${MAX_DATE_RANGE_DAYS} days.`,
    });
  }

  return value;
};

/* =========================================================
   COMMON ANALYTICS DATE FILTER
========================================================= */

const analyticsDateRangeSchema = Joi.object({
  range: analyticsRangeField,

  startDate: Joi.when("range", {
    is: "CUSTOM",
    then: analyticsDateField.required(),
    otherwise: Joi.forbidden(),
  }),

  endDate: Joi.when("range", {
    is: "CUSTOM",
    then: analyticsDateField.required(),
    otherwise: Joi.forbidden(),
  }),
})
  .custom(validateAnalyticsDateRange)
  .messages({
    "any.custom": "{{#message}}",
  })
  .unknown(false);

/* =========================================================
   GET COMPLETE ANALYTICS
========================================================= */

const getAnalyticsSchema = Joi.object({
  range: analyticsRangeField,

  startDate: Joi.when("range", {
    is: "CUSTOM",
    then: analyticsDateField.required(),
    otherwise: Joi.forbidden(),
  }),

  endDate: Joi.when("range", {
    is: "CUSTOM",
    then: analyticsDateField.required(),
    otherwise: Joi.forbidden(),
  }),

  productLimit: analyticsLimitField.default(5),

  categoryLimit: analyticsLimitField.default(6),
})
  .custom(validateAnalyticsDateRange)
  .messages({
    "any.custom": "{{#message}}",
  })
  .unknown(false);

/* =========================================================
   GET ANALYTICS OVERVIEW
========================================================= */

const getAnalyticsOverviewSchema = analyticsDateRangeSchema;

/* =========================================================
   GET SALES ANALYTICS
========================================================= */


/* =========================================================
   GET SALES ANALYTICS
========================================================= */

const ANALYTICS_SALES_PERIODS = [
  "7D",
  "30D",
  "90D",
  "1Y",
];

const analyticsSalesPeriodField = Joi.string()
  .trim()
  .uppercase()
  .valid(...ANALYTICS_SALES_PERIODS)
  .default("30D")
  .messages({
    "string.base": "Sales period must be a valid string.",
    "any.only": "Sales period must be 7D, 30D, 90D, or 1Y.",
  });

const getAnalyticsSalesSchema = Joi.object({
  range: analyticsRangeField,

  startDate: Joi.when("range", {
    is: "CUSTOM",
    then: analyticsDateField.required(),
    otherwise: Joi.forbidden(),
  }),

  endDate: Joi.when("range", {
    is: "CUSTOM",
    then: analyticsDateField.required(),
    otherwise: Joi.forbidden(),
  }),

  period: analyticsSalesPeriodField,
})
  .custom(validateAnalyticsDateRange)
  .messages({
    "any.custom": "{{#message}}",
  })
  .unknown(false);


/* =========================================================
   GET ORDER ANALYTICS
========================================================= */

const getAnalyticsOrdersSchema = analyticsDateRangeSchema;

/* =========================================================
   GET CUSTOMER ANALYTICS
========================================================= */

const getAnalyticsCustomersSchema = analyticsDateRangeSchema;

/* =========================================================
   GET PRODUCT PERFORMANCE
========================================================= */

const getAnalyticsProductsSchema = Joi.object({
  range: analyticsRangeField,

  startDate: Joi.when("range", {
    is: "CUSTOM",
    then: analyticsDateField.required(),
    otherwise: Joi.forbidden(),
  }),

  endDate: Joi.when("range", {
    is: "CUSTOM",
    then: analyticsDateField.required(),
    otherwise: Joi.forbidden(),
  }),

  limit: analyticsLimitField.default(5),
})
  .custom(validateAnalyticsDateRange)
  .messages({
    "any.custom": "{{#message}}",
  })
  .unknown(false);

/* =========================================================
   GET CATEGORY PERFORMANCE
========================================================= */

const getAnalyticsCategoriesSchema = Joi.object({
  range: analyticsRangeField,

  startDate: Joi.when("range", {
    is: "CUSTOM",
    then: analyticsDateField.required(),
    otherwise: Joi.forbidden(),
  }),

  endDate: Joi.when("range", {
    is: "CUSTOM",
    then: analyticsDateField.required(),
    otherwise: Joi.forbidden(),
  }),

  limit: analyticsLimitField.default(6),
})
  .custom(validateAnalyticsDateRange)
  .messages({
    "any.custom": "{{#message}}",
  })
  .unknown(false);

/* =========================================================
   GET FULFILLMENT ANALYTICS
========================================================= */

const getAnalyticsFulfillmentSchema = analyticsDateRangeSchema;

/* =========================================================
   EXPORT ANALYTICS REPORT
========================================================= */

const getAnalyticsExportSchema = Joi.object({
  range: analyticsRangeField,

  startDate: Joi.when("range", {
    is: "CUSTOM",
    then: analyticsDateField.required(),
    otherwise: Joi.forbidden(),
  }),

  endDate: Joi.when("range", {
    is: "CUSTOM",
    then: analyticsDateField.required(),
    otherwise: Joi.forbidden(),
  }),

  format: Joi.string()
    .trim()
    .lowercase()
    .valid("csv")
    .default("csv")
    .messages({
      "string.base": "Export format must be a valid string.",
      "any.only": "Only CSV export format is supported.",
    }),
})
  .custom(validateAnalyticsDateRange)
  .messages({
    "any.custom": "{{#message}}",
  })
  .unknown(false);

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  ANALYTICS_RANGES,
  DEFAULT_ANALYTICS_RANGE,
  ANALYTICS_LIMITS,
  MAX_DATE_RANGE_DAYS,
  ANALYTICS_SALES_PERIODS,
analyticsSalesPeriodField,

  analyticsRangeField,
  analyticsDateField,
  analyticsLimitField,
  analyticsDateRangeSchema,

  getAnalyticsSchema,
  getAnalyticsOverviewSchema,
  getAnalyticsSalesSchema,
  getAnalyticsOrdersSchema,
  getAnalyticsCustomersSchema,
  getAnalyticsProductsSchema,
  getAnalyticsCategoriesSchema,
  getAnalyticsFulfillmentSchema,
  getAnalyticsExportSchema,
};
