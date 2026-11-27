
"use strict";

const Joi = require("joi");

/* =========================================================
   COMMON VALIDATION
========================================================= */

const phoneRegex = /^\+?[1-9]\d{9,14}$/;

const emailSchema = Joi.string()
    .trim()
    .email({
        tlds: { allow: false },
    })
    .lowercase()
    .messages({
        "string.email": "Please provide a valid email address.",
    });

const phoneSchema = Joi.string()
    .trim()
    .pattern(phoneRegex)
    .messages({
        "string.pattern.base": "Please provide a valid phone number.",
    });

const identifier = Joi.alternatives()
    .try(emailSchema, phoneSchema)
    .required()
    .messages({
        "any.required": "Email or phone number is required.",
        "alternatives.match":
            "Please provide a valid email address or phone number.",
    });

const otpSchema = Joi.string()
    .trim()
    .length(6)
    .pattern(/^\d{6}$/)
    .required()
    .messages({
        "any.required": "OTP is required.",
        "string.empty": "OTP is required.",
        "string.length": "OTP must be exactly 6 digits.",
        "string.pattern.base": "OTP must contain only numbers.",
    });

/* =========================================================
   LOGIN OTP VALIDATION
========================================================= */

const sendOtpSchema = Joi.object({
    identifier,
    offersOptIn: Joi.boolean()
        .optional()
        .default(true),
}).required();

const verifyOtpSchema = Joi.object({
    identifier,
    otp: otpSchema,
}).required();

/* =========================================================
   CONTACT LINK OTP VALIDATION
========================================================= */

// Send OTP to alternate email or phone
const sendContactLinkOtpSchema = Joi.object({
    identifier,
    type: Joi.string()
        .valid("EMAIL", "PHONE")
        .required(),
}).required();

// Verify alternate email or phone OTP
const verifyContactLinkOtpSchema = Joi.object({
    identifier,
    type: Joi.string()
        .valid("EMAIL", "PHONE")
        .required(),
    otp: otpSchema,
}).required();

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    sendOtpSchema,
    verifyOtpSchema,

    sendContactLinkOtpSchema,
    verifyContactLinkOtpSchema,
};
