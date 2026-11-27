
"use strict";

const express = require("express");
const router = express.Router();

const {
    userAuthController,
} = require("../../../../../src/controllers/index");

const {
    otpSendRateLimiter,
    otpVerifyRateLimiter,
} = require("../../../../middleware/otpRateLimiter");

const authenticate = require("../../../../middleware/authenticate");

/* =========================================================
   LOGIN OTP ROUTES
========================================================= */

// Send Login OTP
router.post(
    "/send-otp",
    otpSendRateLimiter,
    userAuthController.sendOtp
);

// Verify Login OTP
router.post(
    "/verify-otp",
    otpVerifyRateLimiter,
    userAuthController.verifyOtp
);

/* =========================================================
   CONTACT LINKING OTP ROUTES
========================================================= */

// Send Contact Linking OTP
router.post(
    "/link-contact/send-otp",
    authenticate,
    otpSendRateLimiter,
    userAuthController.sendContactLinkOtp
);

// Verify Contact Linking OTP
router.post(
    "/link-contact/verify-otp",
    authenticate,
    otpVerifyRateLimiter,
    userAuthController.verifyContactLinkOtp
);

/* =========================================================
   EXPORTS
========================================================= */

module.exports = router;
