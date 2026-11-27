
"use strict";

const Joi = require("joi");

/* =========================================================
   TESTIMONIAL FIELDS
========================================================= */

const testimonialFields = {
  customer_name: Joi.string()
    .trim()
    .min(1)
    .max(150)
    .messages({
      "string.empty": "Customer name is required.",
      "string.min": "Customer name is required.",
      "string.max": "Customer name cannot exceed 150 characters.",
      "any.required": "Customer name is required.",
    }),

  customer_role: Joi.string()
    .trim()
    .max(150)
    .allow("", null)
    .messages({
      "string.max": "Customer role cannot exceed 150 characters.",
    }),

  customer_company: Joi.string()
    .trim()
    .max(150)
    .allow("", null)
    .messages({
      "string.max": "Customer company cannot exceed 150 characters.",
    }),

  message: Joi.string()
    .trim()
    .min(1)
    .required()
    .messages({
      "string.empty": "Testimonial message is required.",
      "string.min": "Testimonial message is required.",
      "any.required": "Testimonial message is required.",
    }),

  rating: Joi.number()
    .integer()
    .min(1)
    .max(5)
    .messages({
      "number.base": "Rating must be a valid number.",
      "number.integer": "Rating must be an integer.",
      "number.min": "Rating must be at least 1.",
      "number.max": "Rating cannot exceed 5.",
    }),

  status: Joi.string()
    .trim()
    .uppercase()
    .valid("ACTIVE", "INACTIVE")
    .messages({
      "any.only": "Status must be ACTIVE or INACTIVE.",
    }),

  is_featured: Joi.boolean()
    .empty("")
    .messages({
      "boolean.base": "Featured must be true or false.",
    }),

  sort_order: Joi.number()
    .integer()
    .min(0)
    .messages({
      "number.base": "Sort order must be a number.",
      "number.integer": "Sort order must be an integer.",
      "number.min": "Sort order cannot be negative.",
    }),

  remove_customer_image: Joi.boolean()
    .empty("")
    .messages({
      "boolean.base": "Remove customer image must be true or false.",
    }),
};

/* =========================================================
   CREATE TESTIMONIAL
========================================================= */

const createTestimonialSchema = Joi.object({
  ...testimonialFields,

  customer_name: testimonialFields.customer_name.required(),

  message: testimonialFields.message.required(),

  rating: testimonialFields.rating.default(5),

  status: testimonialFields.status.default("ACTIVE"),

  is_featured: testimonialFields.is_featured.default(false),

  sort_order: testimonialFields.sort_order.default(0),
}).unknown(false);

/* =========================================================
   UPDATE TESTIMONIAL
========================================================= */

const updateTestimonialSchema = Joi.object({
  ...testimonialFields,
})
  .min(1)
  .unknown(false);

/* =========================================================
   UPDATE TESTIMONIAL STATUS
========================================================= */

const updateTestimonialStatusSchema = Joi.object({
  status: Joi.string()
    .trim()
    .uppercase()
    .valid("ACTIVE", "INACTIVE")
    .required()
    .messages({
      "string.empty": "Testimonial status is required.",
      "any.only": "Status must be ACTIVE or INACTIVE.",
      "any.required": "Testimonial status is required.",
    }),
}).unknown(false);

/* =========================================================
   UPDATE TESTIMONIAL FEATURED STATUS
========================================================= */

const updateTestimonialFeaturedSchema = Joi.object({
  is_featured: Joi.boolean()
    .required()
    .messages({
      "boolean.base": "Featured must be true or false.",
      "any.required": "Featured status is required.",
    }),
}).unknown(false);

/* =========================================================
   TESTIMONIAL UUID PARAMS
========================================================= */

const testimonialUuidSchema = Joi.object({
  uuid: Joi.string()
    .guid({
      version: ["uuidv4", "uuidv5"],
    })
    .required()
    .messages({
      "string.empty": "Testimonial UUID is required.",
      "string.guid": "Please provide a valid testimonial UUID.",
      "any.required": "Testimonial UUID is required.",
    }),
}).unknown(false);

/* =========================================================
   GET TESTIMONIALS QUERY
========================================================= */

const getTestimonialsSchema = Joi.object({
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
      "string.max": "Search cannot exceed 255 characters.",
    }),

  status: Joi.string()
    .trim()
    .uppercase()
    .valid("ACTIVE", "INACTIVE"),

  rating: Joi.number()
    .integer()
    .min(1)
    .max(5),

  featured: Joi.string()
    .trim()
    .lowercase()
    .valid("true", "false", "1", "0"),

  sortBy: Joi.string()
    .valid(
      "customer_name",
      "customer_role",
      "customer_company",
      "rating",
      "status",
      "is_featured",
      "sort_order",
      "createdAt",
      "updatedAt"
    )
    .default("sort_order"),

  sortOrder: Joi.string()
    .trim()
    .uppercase()
    .valid("ASC", "DESC")
    .default("ASC"),
}).unknown(false);

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  createTestimonialSchema,
  updateTestimonialSchema,
  updateTestimonialStatusSchema,
  updateTestimonialFeaturedSchema,
  testimonialUuidSchema,
  getTestimonialsSchema,
};
