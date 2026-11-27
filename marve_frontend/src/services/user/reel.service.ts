
import {
  getReelsApi,
  getAllReelsApi,
  getReelByUuidApi,
} from "@/src/api/user/reel.api";

import type {
  GetReelsResponse,
  GetAllReelsResponse,
  GetReelByUuidResponse,
  GetReelsParams,
} from "@/src/types/user/reel.types";

/* =========================
   Get Active Reels Service
   With Pagination
========================= */

export const getReelsService = async (
  params?: GetReelsParams
): Promise<GetReelsResponse> => {
  return await getReelsApi(params);
};

/* =========================
   Get All Active Reels Service
   Without Pagination
========================= */

export const getAllReelsService = async (
  params?: Pick<GetReelsParams, "search" | "productId">
): Promise<GetAllReelsResponse> => {
  return await getAllReelsApi(params);
};

/* =========================
   Get Active Reel By UUID Service
========================= */

export const getReelByUuidService = async (
  uuid: string
): Promise<GetReelByUuidResponse> => {
  return await getReelByUuidApi(uuid);
};
