import axiosInstance from "@/src/lib/axios";
import type {
  SendOtpRequest,
  SendOtpApiResponse,
  VerifyOtpRequest,
  VerifyOtpApiResponse,
  SendContactLinkOtpRequest,
  VerifyContactLinkOtpRequest,
  SendContactLinkOtpApiResponse,
  VerifyContactLinkOtpApiResponse,
} from "@/src/types/user/auth.types";

export const API = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || "",
  AUTH: {
    SEND_OTP: "/user/auth/send-otp",
    VERIFY_OTP: "/user/auth/verify-otp",
    SEND_CONTACT_LINK_OTP: "/user/auth/link-contact/send-otp",
    VERIFY_CONTACT_LINK_OTP: "/user/auth/link-contact/verify-otp",
  },
};

// Send OTP API
export const sendOtpApi = async (
  payload: SendOtpRequest
): Promise<SendOtpApiResponse> => {
  const response = await axiosInstance.post<SendOtpApiResponse>(
    API.AUTH.SEND_OTP,
    payload
  );
  return response.data;
};

// Verify OTP API
export const verifyOtpApi = async (
  payload: VerifyOtpRequest
): Promise<VerifyOtpApiResponse> => {
  const response = await axiosInstance.post<VerifyOtpApiResponse>(
    API.AUTH.VERIFY_OTP,
    payload
  );
  return response.data;
};

export const sendContactLinkOtpApi = async (
  payload: SendContactLinkOtpRequest
): Promise<SendContactLinkOtpApiResponse> => {
  const response =
    await axiosInstance.post<SendContactLinkOtpApiResponse>(
      API.AUTH.SEND_CONTACT_LINK_OTP,
      payload
    );

  return response.data;
};

export const verifyContactLinkOtpApi = async (
  payload: VerifyContactLinkOtpRequest
): Promise<VerifyContactLinkOtpApiResponse> => {
  const response =
    await axiosInstance.post<VerifyContactLinkOtpApiResponse>(
      API.AUTH.VERIFY_CONTACT_LINK_OTP,
      payload
    );

  return response.data;
};