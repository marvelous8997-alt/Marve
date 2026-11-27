
import {
  createReviewApi,
  getUserReviewsApi,
  getUserReviewApi,
  getProductReviewsApi,
  getProductReviewStatsApi,
} from "@/src/api/user/review.api";

import type {
  CreateReviewResponse,
  GetUserReviewsResponse,
  GetUserReviewResponse,
  GetProductReviewsResponse,
  GetProductReviewStatsResponse,
  CreateReviewPayload,
  GetUserReviewsParams,
  GetProductReviewsParams,
  ReviewMediaFiles,
} from "@/src/types/user/review.types";

/* =========================
   Create Review Service
========================= */

export const createReviewService = async (
  payload: CreateReviewPayload,
  media?: ReviewMediaFiles
): Promise<CreateReviewResponse> => {
  return await createReviewApi(payload, media);
};

/* =========================
   Get Logged-in User Reviews Service
========================= */

export const getUserReviewsService = async (
  params?: GetUserReviewsParams
): Promise<GetUserReviewsResponse> => {
  return await getUserReviewsApi(params);
};

/* =========================
   Get Logged-in User Review By UUID Service
========================= */

export const getUserReviewService = async (
  uuid: string
): Promise<GetUserReviewResponse> => {
  return await getUserReviewApi(uuid);
};

/* =========================
   Get Approved Product Reviews Service
========================= */

export const getProductReviewsService = async (
  productUuid: string,
  params?: GetProductReviewsParams
): Promise<GetProductReviewsResponse> => {
  return await getProductReviewsApi(productUuid, params);
};

/* =========================
   Get Product Review Statistics Service
========================= */

export const getProductReviewStatsService = async (
  productUuid: string
): Promise<GetProductReviewStatsResponse> => {
  return await getProductReviewStatsApi(productUuid);
};
