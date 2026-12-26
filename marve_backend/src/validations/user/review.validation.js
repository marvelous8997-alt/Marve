
"use strict";

const Joi = require("joi");

// REVIEW STATUS
const REVIEW_STATUSES = [
  "PENDING",
  "APPROVED",
  "HIDDEN",
];

// REVIEW RATING
const ratingField = Joi.number()
  .integer()
  .min(1)
  .max(5)
  .required()
  .messages({
    "number.base": "Rating must be a number.",
    "number.integer": "Rating must be a whole number.",
    "number.min": "Rating must be at least 1.",
    "number.max": "Rating cannot exceed 5.",
    "any.required": "Rating is required.",
  });

// REVIEW TITLE
const titleField = Joi.string()
  .trim()
  .max(255)
  .allow(null, "")
  .optional()
  .messages({
    "string.base": "Review title must be a string.",
    "string.max": "Review title cannot exceed 255 characters.",
  });

// REVIEW COMMENT
const commentField = Joi.string()
  .trim()
  .min(1)
  .required()
  .messages({
    "string.base": "Review comment must be a string.",
    "string.empty": "Review comment is required.",
    "string.min": "Review comment is required.",
    "any.required": "Review comment is required.",
  });

// ORDER ITEM UUID
const orderItemUuidField = Joi.string()
  .trim()
  .guid({ version: ["uuidv4", "uuidv5"] })
  .required()
  .messages({
    "string.empty": "Order item UUID is required.",
    "string.guid": "Please provide a valid order item UUID.",
    "any.required": "Order item UUID is required.",
  });

// CREATE REVIEW
const createReviewSchema = Joi.object({
  orderItemUuid: orderItemUuidField,

  rating: ratingField,

  title: titleField,

  comment: commentField,
})
  .required()
  .unknown(false);

// REVIEW UUID
const reviewUuidSchema = Joi.object({
  uuid: Joi.string()
    .trim()
    .guid({ version: ["uuidv4", "uuidv5"] })
    .required()
    .messages({
      "string.empty": "Review UUID is required.",
      "string.guid": "Please provide a valid review UUID.",
      "any.required": "Review UUID is required.",
    }),
})
  .required()
  .unknown(false);

// PRODUCT UUID
// PRODUCT UUID
const productUuidSchema = Joi.object({
  productUuid: Joi.string()
    .trim()
    .guid({ version: ["uuidv1", "uuidv4", "uuidv5"] })
    .required()
    .messages({
      "string.empty": "Product UUID is required.",
      "string.guid": "Please provide a valid product UUID.",
      "any.required": "Product UUID is required.",
    }),
})
  .required()
  .unknown(false);

// COMMON PAGINATION FIELDS
const paginationFields = {
  page: Joi.number()
    .integer()
    .min(1)
    .default(1)
    .messages({
      "number.base": "Page must be a number.",
      "number.integer": "Page must be an integer.",
      "number.min": "Page must be at least 1.",
    }),

  limit: Joi.number()
    .integer()
    .min(1)
    .max(100)
    .default(10)
    .messages({
      "number.base": "Limit must be a number.",
      "number.integer": "Limit must be an integer.",
      "number.min": "Limit must be at least 1.",
      "number.max": "Limit cannot exceed 100.",
    }),
};

// USER REVIEW LIST QUERY
const getUserReviewsQuerySchema = Joi.object({
  ...paginationFields,

  status: Joi.string()
    .trim()
    .uppercase()
    .valid(...REVIEW_STATUSES)
    .optional()
    .messages({
      "any.only": "Please provide a valid review status.",
    }),

  search: Joi.string()
    .trim()
    .max(100)
    .allow("")
    .optional()
    .messages({
      "string.base": "Search must be a string.",
      "string.max": "Search cannot exceed 100 characters.",
    }),
})
  .required()
  .unknown(false);

// PRODUCT REVIEW LIST QUERY
const getProductReviewsQuerySchema = Joi.object({
  ...paginationFields,

  rating: Joi.number()
    .integer()
    .min(1)
    .max(5)
    .optional()
    .messages({
      "number.base": "Rating must be a number.",
      "number.integer": "Rating must be a whole number.",
      "number.min": "Rating must be at least 1.",
      "number.max": "Rating cannot exceed 5.",
    }),

  sortBy: Joi.string()
    .trim()
    .lowercase()
    .valid("newest", "oldest", "highest", "lowest")
    .default("newest")
    .messages({
      "any.only": "Sort by must be newest, oldest, highest, or lowest.",
    }),
})
  .required()
  .unknown(false);

module.exports = {
  createReviewSchema,
  reviewUuidSchema,
  productUuidSchema,
  getUserReviewsQuerySchema,
  getProductReviewsQuerySchema,
};
