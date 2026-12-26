
"use strict";

const {
    SendEmailCommand,
} = require("@aws-sdk/client-sesv2");

const {
    sesClient,
} = require("../../../database/config/aws.config");

const ApiError = require("../../../utils/ApiError");

/* =========================================================
   EMAIL CONFIGURATION
========================================================= */

const FROM_EMAIL = process.env.AWS_SES_FROM_EMAIL;

const APP_NAME = process.env.APP_NAME || "MARVE";

const OTP_EXPIRY_MINUTES = 1;

/* =========================================================
   EMAIL TEMPLATE
========================================================= */

const getOtpEmailTemplate = ({
    otp,
    purpose = "LOGIN",
}) => {
    const heading =
        purpose === "CONTACT_LINK"
            ? "Verify your contact details"
            : "Your MARVE login verification code";

    const message =
        purpose === "CONTACT_LINK"
            ? "Use the verification code below to verify and link your email address or phone number with your MARVE account."
            : "Use the verification code below to securely sign in to your MARVE account.";

    const subject =
        purpose === "CONTACT_LINK"
            ? "MARVE - Contact Verification OTP"
            : "MARVE - Login Verification OTP";

    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${subject}</title>
</head>

<body style="
    margin: 0;
    padding: 30px 15px;
    background-color: #F8F5F0;
    font-family: Arial, Helvetica, sans-serif;
    color: #39312B;
">

    <div style="
        max-width: 520px;
        margin: 0 auto;
        background: #ffffff;
        border-radius: 12px;
        overflow: hidden;
        border: 1px solid #eee7df;
    ">

        <div style="
            padding: 28px 20px;
            text-align: center;
            background: #6B3E1E;
        ">
            <h1 style="
                margin: 0;
                color: #ffffff;
                font-size: 28px;
                letter-spacing: 3px;
            ">
                MARVE
            </h1>
        </div>

        <div style="padding: 35px 28px;">

            <h2 style="
                margin: 0 0 15px;
                font-size: 21px;
                color: #39312B;
            ">
                ${heading}
            </h2>

            <p style="
                margin: 0 0 25px;
                font-size: 14px;
                line-height: 1.7;
                color: #8A7D72;
            ">
                ${message}
            </p>

            <div style="
                padding: 22px 15px;
                text-align: center;
                background: #F8F5F0;
                border-radius: 8px;
            ">
                <p style="
                    margin: 0 0 10px;
                    font-size: 12px;
                    color: #8A7D72;
                    letter-spacing: 1px;
                ">
                    YOUR VERIFICATION CODE
                </p>

                <h1 style="
                    margin: 0;
                    color: #6B3E1E;
                    font-size: 34px;
                    letter-spacing: 9px;
                ">
                    ${otp}
                </h1>
            </div>

            <p style="
                margin: 22px 0 0;
                font-size: 13px;
                line-height: 1.7;
                color: #8A7D72;
            ">
                This OTP is valid for ${OTP_EXPIRY_MINUTES} minute.
                Please do not share this code with anyone.
            </p>

            <p style="
                margin: 18px 0 0;
                font-size: 13px;
                line-height: 1.7;
                color: #8A7D72;
            ">
                If you did not request this code, you can safely
                ignore this email.
            </p>

        </div>

        <div style="
            padding: 18px 20px;
            text-align: center;
            background: #F8F5F0;
            border-top: 1px solid #eee7df;
        ">
            <p style="
                margin: 0;
                font-size: 12px;
                color: #A0958C;
            ">
                © ${new Date().getFullYear()} MARVE. All rights reserved.
            </p>
        </div>

    </div>

</body>
</html>
`;

    const text = `
${APP_NAME}

${heading}

${message}

Your verification code: ${otp}

This OTP is valid for ${OTP_EXPIRY_MINUTES} minute.

Please do not share this code with anyone.

If you did not request this code, you can safely ignore this email.
`;

    return {
        subject,
        html,
        text,
    };
};

/* =========================================================
   SEND EMAIL OTP
========================================================= */

const sendOtpEmail = async ({
    email,
    otp,
    purpose = "LOGIN",
}) => {
    if (!email || typeof email !== "string") {
        throw new ApiError(
            422,
            "A valid email address is required."
        );
    }

    if (!/^\d{6}$/.test(String(otp))) {
        throw new ApiError(
            422,
            "A valid 6-digit OTP is required."
        );
    }

    if (!["LOGIN", "CONTACT_LINK"].includes(purpose)) {
        throw new ApiError(
            422,
            "Invalid OTP purpose."
        );
    }

    if (!FROM_EMAIL) {
        throw new ApiError(
            500,
            "Email delivery configuration is missing."
        );
    }

    const emailTemplate = getOtpEmailTemplate({
        otp: String(otp),
        purpose,
    });

    const command = new SendEmailCommand({
        FromEmailAddress: FROM_EMAIL,

        Destination: {
            ToAddresses: [email.trim().toLowerCase()],
        },

        Content: {
            Simple: {
                Subject: {
                    Data: emailTemplate.subject,
                    Charset: "UTF-8",
                },

                Body: {
                    Html: {
                        Data: emailTemplate.html,
                        Charset: "UTF-8",
                    },

                    Text: {
                        Data: emailTemplate.text,
                        Charset: "UTF-8",
                    },
                },
            },
        },
    });

    try {
        const response = await sesClient.send(command);

        return {
            success: true,
            messageId: response.MessageId || null,
        };
    } catch (error) {
        // Do not log OTP or email content.
        console.error(
            "[AWS SES] Email delivery failed:",
            {
                name: error.name,
                message: error.message,
            }
        );

        throw new ApiError(
            502,
            "Unable to send verification email. Please try again later."
        );
    }
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
    sendOtpEmail,
};
