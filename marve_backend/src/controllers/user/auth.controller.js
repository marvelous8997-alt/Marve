
"use strict";

const ResponseHelper = require("../../helpers/response.helper");
const asyncHandler = require("../../middleware/asyncHandler");

const { userAuthService } = require("../../services/index");

const {
    sendOtpSchema,
    verifyOtpSchema,
    sendContactLinkOtpSchema,
    verifyContactLinkOtpSchema,
} = require("../../validations/user/auth.validation");

/* =========================================================
   SEND LOGIN OTP
========================================================= */

const sendOtp = asyncHandler(async (req, res) => {
    const { error, value } = sendOtpSchema.validate(
        req.body,
        {
            abortEarly: true,
        }
    );

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const result = await userAuthService.sendOtp(value);

    return ResponseHelper.success(
        res,
        "OTP sent successfully.",
        result,
        200
    );
});

/* =========================================================
   VERIFY LOGIN OTP
========================================================= */

const verifyOtp = asyncHandler(async (req, res) => {
    const { error, value } = verifyOtpSchema.validate(
        req.body,
        {
            abortEarly: true,
        }
    );

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const result = await userAuthService.verifyOtp(value);

    return ResponseHelper.success(
        res,
        "OTP verified successfully. Login successful.",
        result,
        200
    );
});

/* =========================================================
   SEND CONTACT LINK OTP
========================================================= */

const sendContactLinkOtp = asyncHandler(async (req, res) => {
    const { error, value } = sendContactLinkOtpSchema.validate(
        req.body,
        {
            abortEarly: true,
        }
    );

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const userId = req.user?.id;

    if (!userId) {
        return ResponseHelper.error(
            res,
            "Authentication required.",
            null,
            401
        );
    }

    const result = await userAuthService.sendContactLinkOtp({
        userId,
        identifier: value.identifier,
    });

    return ResponseHelper.success(
        res,
        "Contact verification OTP sent successfully.",
        result,
        200
    );
});

/* =========================================================
   VERIFY CONTACT LINK OTP
========================================================= */

const verifyContactLinkOtp = asyncHandler(async (req, res) => {
    const { error, value } = verifyContactLinkOtpSchema.validate(
        req.body,
        {
            abortEarly: true,
        }
    );

    if (error) {
        return ResponseHelper.error(
            res,
            error.details[0].message,
            null,
            422
        );
    }

    const userId = req.user?.id;

    if (!userId) {
        return ResponseHelper.error(
            res,
            "Authentication required.",
            null,
            401
        );
    }

    const result = await userAuthService.verifyContactLinkOtp({
        userId,
        identifier: value.identifier,
        otp: value.otp,
    });

    return ResponseHelper.success(
        res,
        "Contact verified and linked successfully.",
        result,
        200
    );
});

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    sendOtp,
    verifyOtp,
    sendContactLinkOtp,
    verifyContactLinkOtp,
};
