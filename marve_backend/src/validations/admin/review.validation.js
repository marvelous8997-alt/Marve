
"use strict";

const Joi = require("joi");

/* =========================================================
   CONSTANTS
========================================================= */

const REVIEW_STATUSES = [
  "PENDING",
  "APPROVED",
  "HIDDEN",
];

const REVIEW_RATINGS = [1, 2, 3, 4, 5];

const REVIEW_SORT_FIELDS = [
  "rating",
  "status",
  "createdAt",
  "updatedAt",
];

/* =========================================================
   COMMON FIELDS
========================================================= */

// Review identifier can be numeric ID or UUID.
const reviewIdentifierField = Joi.alternatives()
  .try(
    Joi.number().integer().positive(),
    Joi.string().trim().min(1).max(100)
  )
  .required()
  .messages({
    "alternatives.match": "Please provide a valid review identifier.",
    "any.required": "Review identifier is required.",
  });

// Review status.
const reviewStatusField = Joi.string()
  .trim()
  .uppercase()
  .valid(...REVIEW_STATUSES)
  .messages({
    "string.empty": "Review status is required.",
    "any.only": "Invalid review status.",
  });

// Review rating.
const reviewRatingField = Joi.number()
  .integer()
  .valid(...REVIEW_RATINGS)
  .messages({
    "number.base": "Review rating must be a valid number.",
    "number.integer": "Review rating must be an integer.",
    "any.only": "Review rating must be between 1 and 5.",
  });

/* =========================================================
   GET REVIEWS - QUERY VALIDATION
========================================================= */

const getReviewsSchema = Joi.object({
  page: Joi.number()
    .integer()
    .min(1)
    .default(1)
    .messages({
      "number.base": "Page must be a valid number.",
      "number.integer": "Page must be an integer.",
      "number.min": "Page must be at least 1.",
    }),

  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(10)
    .messages({
      "number.base": "Limit must be a valid number.",
      "number.integer": "Limit must be an integer.",
      "number.min": "Limit must be at least 1.",
      "number.max": "Limit cannot exceed 100.",
    }),

  search: Joi.string()
    .trim()
    .max(255)
    .allow("")
    .default("")
    .messages({
      "string.base": "Search must be a valid string.",
      "string.max": "Search cannot exceed 255 characters.",
    }),

  status: Joi.string()
    .trim()
    .uppercase()
    .valid("ALL", ...REVIEW_STATUSES)
    .default("ALL")
    .messages({
      "any.only": "Invalid review status filter.",
    }),

  rating: Joi.alternatives()
    .try(
      Joi.number()
        .integer()
        .valid(...REVIEW_RATINGS),

      Joi.string()
        .trim()
        .valid(
          "ALL",
          "1",
          "2",
          "3",
          "4",
          "5"
        )
    )
    .default("ALL")
    .messages({
      "alternatives.match": "Review rating must be between 1 and 5 or ALL.",
    }),

  sortBy: Joi.string()
    .trim()
    .valid(...REVIEW_SORT_FIELDS)
    .default("createdAt")
    .messages({
      "any.only": "Invalid review sorting field.",
    }),

  sortOrder: Joi.string()
    .trim()
    .uppercase()
    .valid("ASC", "DESC")
    .default("DESC")
    .messages({
      "any.only": "Sort order must be ASC or DESC.",
    }),
}).unknown(false);

/* =========================================================
   GET SINGLE REVIEW
========================================================= */

const getReviewSchema = Joi.object({
  identifier: reviewIdentifierField,
}).unknown(false);

/* =========================================================
   APPROVE REVIEW
========================================================= */

const approveReviewSchema = Joi.object({
  identifier: reviewIdentifierField,
}).unknown(false);

/* =========================================================
   HIDE REVIEW
========================================================= */

const hideReviewSchema = Joi.object({
  identifier: reviewIdentifierField,
}).unknown(false);

/* =========================================================
   DELETE REVIEW
========================================================= */

const deleteReviewSchema = Joi.object({
  identifier: reviewIdentifierField,
}).unknown(false);

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  REVIEW_STATUSES,
  REVIEW_RATINGS,
  REVIEW_SORT_FIELDS,

  reviewIdentifierField,
  reviewStatusField,
  reviewRatingField,

  getReviewsSchema,
  getReviewSchema,
  approveReviewSchema,
  hideReviewSchema,
  deleteReviewSchema,
};
