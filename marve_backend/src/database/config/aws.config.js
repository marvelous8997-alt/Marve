
"use strict";

const {
    SESv2Client,
} = require("@aws-sdk/client-sesv2");

const {
    PinpointSMSVoiceV2Client,
} = require("@aws-sdk/client-pinpoint-sms-voice-v2");

const {
    SocialMessagingClient,
} = require("@aws-sdk/client-socialmessaging");

/* AWS REGION CONFIGURATION */

const AWS_REGION =
    process.env.AWS_REGION || "ap-south-1";

const AWS_SES_REGION =
    process.env.AWS_SES_REGION || AWS_REGION;

const AWS_SMS_REGION =
    process.env.AWS_SMS_REGION || "ap-south-1";

const AWS_WHATSAPP_REGION =
    process.env.AWS_WHATSAPP_REGION || AWS_REGION;

/* AWS CLIENT CONFIGURATION */

const awsClientConfig = {
    maxAttempts: 3,
};

/* AMAZON SES CLIENT */

const sesClient = new SESv2Client({
    ...awsClientConfig,
    region: AWS_SES_REGION,
});

/* AWS SMS CLIENT */

const smsClient = new PinpointSMSVoiceV2Client({
    ...awsClientConfig,
    region: AWS_SMS_REGION,
});

/* AWS WHATSAPP CLIENT */

const whatsappClient = new SocialMessagingClient({
    ...awsClientConfig,
    region: AWS_WHATSAPP_REGION,
});

/* EXPORTS */

module.exports = {
    AWS_REGION,
    AWS_SES_REGION,
    AWS_SMS_REGION,
    AWS_WHATSAPP_REGION,

    sesClient,
    smsClient,
    whatsappClient,
};
