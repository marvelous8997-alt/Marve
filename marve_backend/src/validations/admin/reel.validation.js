
"use strict";

const Joi = require("joi");

/* =========================================================
   REEL FIELDS
========================================================= */

const reelFields = {
  title: Joi.string()
    .trim()
    .min(1)
    .max(150)
    .messages({
      "string.base": "Reel title must be a string.",
      "string.empty": "Reel title is required.",
      "string.min": "Reel title is required.",
      "string.max": "Reel title cannot exceed 150 characters.",
      "any.required": "Reel title is required.",
    }),

  subtitle: Joi.string()
    .trim()
    .max(255)
    .allow("", null)
    .messages({
      "string.base": "Reel subtitle must be a string.",
      "string.max": "Reel subtitle cannot exceed 255 characters.",
    }),


instagram_url: Joi.string()
  .trim()
  .uri({
    scheme: ["https"],
  })
  .max(500)
  .custom((value, helpers) => {
    try {
      const parsedUrl = new URL(value);
      const hostname = parsedUrl.hostname.toLowerCase();

      const allowedHosts = [
        "instagram.com",
        "www.instagram.com",
        "m.instagram.com",
      ];

      if (!allowedHosts.includes(hostname)) {
        return helpers.error("string.instagramUrl");
      }

      const validPath =
        /^\/(?:reel|reels|p)\/[A-Za-z0-9_-]+\/?$/i;

      if (!validPath.test(parsedUrl.pathname)) {
        return helpers.error("string.instagramUrl");
      }

      return value;
    } catch {
      return helpers.error("string.uri");
    }
  })
  .messages({
    "string.base": "Instagram URL must be a string.",
    "string.empty": "Instagram URL is required.",
    "string.uri": "Please enter a valid Instagram URL.",
    "string.max": "Instagram URL cannot exceed 500 characters.",
    "string.instagramUrl": "Please enter a valid Instagram Reel URL.",
    "any.required": "Instagram Reel URL is required.",
  }),


  product_id: Joi.number()
    .integer()
    .positive()
    .messages({
      "number.base": "Please select a valid product.",
      "number.integer": "Product ID must be an integer.",
      "number.positive": "Please select a valid product.",
    }),

  status: Joi.string()
    .trim()
    .uppercase()
    .valid("ACTIVE", "INACTIVE")
    .messages({
      "string.base": "Reel status must be a string.",
      "any.only": "Status must be ACTIVE or INACTIVE.",
    }),

  sort_order: Joi.number()
    .integer()
    .min(0)
    .messages({
      "number.base": "Sort order must be a number.",
      "number.integer": "Sort order must be an integer.",
      "number.min": "Sort order cannot be negative.",
    }),
};

/* =========================================================
   CREATE REEL
========================================================= */

const createReelSchema = Joi.object({
  ...reelFields,

  title: reelFields.title.required(),
  instagram_url: reelFields.instagram_url.required(),
  product_id: reelFields.product_id.required(),

  status: reelFields.status.default("ACTIVE"),
  sort_order: reelFields.sort_order.default(0),
}).unknown(false);

/* =========================================================
   UPDATE REEL
========================================================= */

const updateReelSchema = Joi.object({
  ...reelFields,
})
  .min(1)
  .unknown(false);

/* =========================================================
   UPDATE REEL STATUS
========================================================= */

const updateReelStatusSchema = Joi.object({
  status: Joi.string()
    .trim()
    .uppercase()
    .valid("ACTIVE", "INACTIVE")
    .required()
    .messages({
      "string.base": "Reel status must be a string.",
      "string.empty": "Reel status is required.",
      "any.only": "Status must be ACTIVE or INACTIVE.",
      "any.required": "Reel status is required.",
    }),
}).unknown(false);

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  createReelSchema,
  updateReelSchema,
  updateReelStatusSchema,
};
