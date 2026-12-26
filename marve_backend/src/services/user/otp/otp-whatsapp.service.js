
"use strict";

const {
    SendWhatsAppMessageCommand,
} = require("@aws-sdk/client-socialmessaging");

const {
    whatsappClient,
} = require("../../../database/config/aws.config");

const ApiError = require("../../../utils/ApiError");

/* =========================================================
   WHATSAPP CONFIGURATION
========================================================= */

const ORIGINATION_PHONE_NUMBER_ID =
    process.env.AWS_WHATSAPP_PHONE_NUMBER_ID;

const META_API_VERSION =
    process.env.AWS_WHATSAPP_META_API_VERSION || "v20.0";

const OTP_TEMPLATE_NAME =
    process.env.AWS_WHATSAPP_OTP_TEMPLATE_NAME;

const OTP_TEMPLATE_LANGUAGE =
    process.env.AWS_WHATSAPP_OTP_TEMPLATE_LANGUAGE;

/* =========================================================
   PHONE NUMBER NORMALIZATION
========================================================= */

const normalizePhoneNumber = (phone) => {
    if (typeof phone !== "string" || !phone.trim()) {
        throw new ApiError(
            422,
            "A valid phone number is required."
        );
    }

    let normalized = phone.trim().replace(/[\s()-]/g, "");

    // Convert Indian 10-digit number into E.164 format.
    if (/^[6-9]\d{9}$/.test(normalized)) {
        normalized = `+91${normalized}`;
    }

    if (!/^\+[1-9]\d{1,14}$/.test(normalized)) {
        throw new ApiError(
            422,
            "Please provide a valid phone number with country code."
        );
    }

    return normalized;
};

/* =========================================================
   BUILD AUTHENTICATION TEMPLATE PAYLOAD
========================================================= */

const buildOtpWhatsAppPayload = ({
    phone,
    otp,
}) => {
    if (!/^\d{6}$/.test(String(otp))) {
        throw new ApiError(
            422,
            "A valid 6-digit OTP is required."
        );
    }

    if (!OTP_TEMPLATE_NAME || !OTP_TEMPLATE_LANGUAGE) {
        throw new ApiError(
            500,
            "WhatsApp OTP template configuration is missing."
        );
    }

    return {
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: phone,
        type: "template",
        template: {
            name: OTP_TEMPLATE_NAME,
            language: {
                code: OTP_TEMPLATE_LANGUAGE,
            },
            components: [
                {
                    type: "body",
                    parameters: [
                        {
                            type: "text",
                            text: String(otp),
                        },
                    ],
                },
                {
                    type: "button",
                    sub_type: "copy_code",
                    index: "0",
                    parameters: [
                        {
                            type: "action",
                            action: {
                                otp: String(otp),
                            },
                        },
                    ],
                },
            ],
        },
    };
};

/* =========================================================
   SEND WHATSAPP OTP
========================================================= */

const sendOtpWhatsApp = async ({
    phone,
    otp,
    purpose = "LOGIN",
}) => {
    if (!["LOGIN", "CONTACT_LINK"].includes(purpose)) {
        throw new ApiError(
            422,
            "Invalid OTP purpose."
        );
    }

    const destinationPhoneNumber =
        normalizePhoneNumber(phone);

    if (
        !ORIGINATION_PHONE_NUMBER_ID ||
        !OTP_TEMPLATE_NAME ||
        !OTP_TEMPLATE_LANGUAGE
    ) {
        throw new ApiError(
            500,
            "WhatsApp sender or template configuration is missing."
        );
    }

    const messagePayload = buildOtpWhatsAppPayload({
        phone: destinationPhoneNumber,
        otp,
    });

    try {
        const response = await whatsappClient.send(
            new SendWhatsAppMessageCommand({
                originationPhoneNumberId:
                    ORIGINATION_PHONE_NUMBER_ID,

                metaApiVersion: META_API_VERSION,

                message: Buffer.from(
                    JSON.stringify(messagePayload)
                ),
            })
        );

        return {
            success: true,
            messageId: response.messageId || null,
        };
    } catch (error) {
        // Never log OTP or complete WhatsApp message content.
        console.error(
            "[AWS WhatsApp] OTP delivery failed:",
            {
                name: error.name,
                message: error.message,
            }
        );

        throw new ApiError(
            502,
            "Unable to send WhatsApp verification code. Please try again later."
        );
    }
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    sendOtpWhatsApp,
};
