import {
  sendOtpApi,
  verifyOtpApi,
  sendContactLinkOtpApi,
verifyContactLinkOtpApi,
} from "@/src/api/user/auth.api";
import {
  sendOtpSchema,
  verifyOtpSchema,
  sendContactLinkOtpSchema,
verifyContactLinkOtpSchema,
} from "@/src/validations/user/auth.validation";
import type {
  SendOtpFormValues,
  VerifyOtpFormValues,
  SendContactLinkOtpFormValues,
VerifyContactLinkOtpFormValues,
} from "@/src/validations/user/auth.validation";
import type {
  SendOtpApiResponse,
  VerifyOtpApiResponse,
  SendContactLinkOtpApiResponse,
  VerifyContactLinkOtpApiResponse,
} from "@/src/types/user/auth.types";

export const sendOtpService = async (
  values: SendOtpFormValues
): Promise<SendOtpApiResponse> => {
  const payload = sendOtpSchema.parse(values);
  return await sendOtpApi(payload);
};

export const verifyOtpService = async (
  values: VerifyOtpFormValues
): Promise<VerifyOtpApiResponse> => {
  const payload = verifyOtpSchema.parse(values);
  return await verifyOtpApi(payload);
};

// SEND CONTACT LINK OTP
export const sendContactLinkOtpService = async (
  values: SendContactLinkOtpFormValues
): Promise<SendContactLinkOtpApiResponse> => {
  const payload = sendContactLinkOtpSchema.parse(values);

  return await sendContactLinkOtpApi(payload);
};

// VERIFY CONTACT LINK OTP
export const verifyContactLinkOtpService = async (
  values: VerifyContactLinkOtpFormValues
): Promise<VerifyContactLinkOtpApiResponse> => {
  const payload = verifyContactLinkOtpSchema.parse(values);

  return await verifyContactLinkOtpApi(payload);
};