
import axiosInstance from "@/src/lib/axios";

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
   API Endpoints
========================= */

export const API = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || "",

  REVIEW: {
    CREATE: "/user/reviews/create",

    GET_MY_REVIEWS: "/user/reviews/my-reviews",

    GET_MY_REVIEW_BY_UUID: (uuid: string) =>
      `/user/reviews/${uuid}`,

    GET_PRODUCT_REVIEWS: (productUuid: string) =>
      `/user/reviews/product/${productUuid}`,

    GET_PRODUCT_STATS: (productUuid: string) =>
      `/user/reviews/product/${productUuid}/stats`,
  },
};

/* =========================
   Create Review API
========================= */

export const createReviewApi = async (
  payload: CreateReviewPayload,
  media?: ReviewMediaFiles
): Promise<CreateReviewResponse> => {
  const formData = new FormData();

  formData.append("orderItemUuid", payload.orderItemUuid);
  formData.append("rating", String(payload.rating));
  formData.append("comment", payload.comment);

  if (payload.title) {
    formData.append("title", payload.title);
  }

  // Append review images.
  media?.images?.forEach((image) => {
    formData.append("images", image);
  });

  // Append review video.
  if (media?.video) {
    formData.append("video", media.video);
  }

  const response =
    await axiosInstance.post<CreateReviewResponse>(
      API.REVIEW.CREATE,
      formData
    );

  return response.data;
};

/* =========================
   Get Logged-in User Reviews API
========================= */

export const getUserReviewsApi = async (
  params?: GetUserReviewsParams
): Promise<GetUserReviewsResponse> => {
  const response =
    await axiosInstance.get<GetUserReviewsResponse>(
      API.REVIEW.GET_MY_REVIEWS,
      { params }
    );

  return response.data;
};

/* =========================
   Get Logged-in User Review By UUID API
========================= */

export const getUserReviewApi = async (
  uuid: string
): Promise<GetUserReviewResponse> => {
  const response =
    await axiosInstance.get<GetUserReviewResponse>(
      API.REVIEW.GET_MY_REVIEW_BY_UUID(uuid)
    );

  return response.data;
};

/* =========================
   Get Approved Product Reviews API
========================= */

export const getProductReviewsApi = async (
  productUuid: string,
  params?: GetProductReviewsParams
): Promise<GetProductReviewsResponse> => {
  const response =
    await axiosInstance.get<GetProductReviewsResponse>(
      API.REVIEW.GET_PRODUCT_REVIEWS(productUuid),
      { params }
    );

  return response.data;
};

/* =========================
   Get Product Review Statistics API
========================= */

export const getProductReviewStatsApi = async (
  productUuid: string
): Promise<GetProductReviewStatsResponse> => {
  const response =
    await axiosInstance.get<GetProductReviewStatsResponse>(
      API.REVIEW.GET_PRODUCT_STATS(productUuid)
    );

  return response.data;
};
