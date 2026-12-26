
"use strict";

const { sendOtpEmail } = require("./otp-email.service");
const { sendOtpWhatsApp } = require("./otp-whatsapp.service");
const ApiError = require("../../../utils/ApiError");

/**
 * Send OTP through the appropriate delivery channel.
 *
 * @param {Object} params
 * @param {string} params.identifier
 * @param {"EMAIL"|"PHONE"} params.type
 * @param {string|number} params.otp
 * @param {"LOGIN"|"CONTACT_LINK"} [params.purpose="LOGIN"]
 *
 * @returns {Promise<{success: boolean, messageId: string|null}>}
 */
const sendOtpDelivery = async ({
    identifier,
    type,
    otp,
    purpose = "LOGIN",
}) => {
    if (!identifier || typeof identifier !== "string") {
        throw new ApiError(422, "A valid OTP recipient is required.");
    }

    if (!["EMAIL", "PHONE"].includes(type)) {
        throw new ApiError(422, "Invalid OTP delivery type.");
    }

    if (!["LOGIN", "CONTACT_LINK"].includes(purpose)) {
        throw new ApiError(422, "Invalid OTP purpose.");
    }

    if (!/^\d{6}$/.test(String(otp))) {
        throw new ApiError(422, "A valid 6-digit OTP is required.");
    }

    if (type === "EMAIL") {
        return await sendOtpEmail({
            email: identifier.trim().toLowerCase(),
            otp: String(otp),
            purpose,
        });
    }

    if (type === "PHONE") {
        return await sendOtpWhatsApp({
            phone: identifier.trim(),
            otp: String(otp),
            purpose,
        });
    }

    throw new ApiError(
        422,
        "Unable to determine OTP delivery channel."
    );
};

module.exports = {
    sendOtpDelivery,
};
