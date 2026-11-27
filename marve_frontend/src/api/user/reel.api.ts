
import axiosInstance from "@/src/lib/axios";

import type {
  GetReelsResponse,
  GetAllReelsResponse,
  GetReelByUuidResponse,
  GetReelsParams,
} from "@/src/types/user/reel.types";

/* =========================
   API Endpoints
========================= */

export const API = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || "",

  REEL: {
    GET_ALL: "/user/reels",

    GET_ALL_ACTIVE: "/user/reels/all",

    GET_BY_UUID: (uuid: string) =>
      `/user/reels/uuid/${encodeURIComponent(uuid)}`,
  },
};

/* =========================
   Get Active Reels API
   With Pagination
========================= */

export const getReelsApi = async (
  params?: GetReelsParams
): Promise<GetReelsResponse> => {
  const response =
    await axiosInstance.get<GetReelsResponse>(
      API.REEL.GET_ALL,
      { params }
    );

  return response.data;
};

/* =========================
   Get All Active Reels API
   Without Pagination
========================= */

export const getAllReelsApi = async (
  params?: Pick<GetReelsParams, "search" | "productId">
): Promise<GetAllReelsResponse> => {
  const response =
    await axiosInstance.get<GetAllReelsResponse>(
      API.REEL.GET_ALL_ACTIVE,
      { params }
    );

  return response.data;
};

/* =========================
   Get Active Reel By UUID API
========================= */

export const getReelByUuidApi = async (
  uuid: string
): Promise<GetReelByUuidResponse> => {
  const response =
    await axiosInstance.get<GetReelByUuidResponse>(
      API.REEL.GET_BY_UUID(uuid)
    );

  return response.data;
};
