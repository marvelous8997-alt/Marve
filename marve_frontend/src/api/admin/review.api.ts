
import axiosInstance from "@/src/lib/axios";

import type {
  AdminReview,
  ReviewFilters,
  ReviewListResult,
  ReviewApiResponse,
  ReviewStatus,
  ReviewStatusCounts,
  ReviewActionResult,
} from "@/src/types/admin/review.types";

/* =========================================================
   API ENDPOINTS
========================================================= */

export const API = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || "",

  REVIEW: {
    LIST: "/admin/reviews/list",

    DETAILS: (uuid: string) =>
      `/admin/reviews/list/${encodeURIComponent(uuid)}`,

    STATUS_COUNTS: "/admin/reviews/status-counts",

    APPROVE: (uuid: string) =>
      `/admin/reviews/approve/${encodeURIComponent(uuid)}`,

    HIDE: (uuid: string) =>
      `/admin/reviews/hide/${encodeURIComponent(uuid)}`,

    DELETE: (uuid: string) =>
      `/admin/reviews/delete/${encodeURIComponent(uuid)}`,
  },
};

/* =========================================================
   REQUEST TYPES
========================================================= */

export interface GetReviewsRequest extends ReviewFilters {
  page?: number;
  limit?: number;
}

export interface ReviewIdentifierRequest {
  uuid: string;
}

/* =========================================================
   RESPONSE TYPES
========================================================= */

export type GetReviewsApiResponse =
  ReviewApiResponse<ReviewListResult>;

export type GetReviewApiResponse =
  ReviewApiResponse<AdminReview>;

export type GetReviewStatusCountsApiResponse =
  ReviewApiResponse<ReviewStatusCounts>;

export type ApproveReviewApiResponse =
  ReviewApiResponse<AdminReview>;

export type HideReviewApiResponse =
  ReviewApiResponse<AdminReview>;

export type DeleteReviewApiResponse =
  ReviewApiResponse<ReviewActionResult>;

/* =========================================================
   QUERY PARAMETER HELPER
========================================================= */

const buildQueryParams = (
  params: Record<
    string,
    string | number | boolean | undefined | null
  >
): Record<string, string | number | boolean> => {
  const queryParams: Record<
    string,
    string | number | boolean
  > = {};

  Object.entries(params).forEach(([key, value]) => {
    if (
      value !== undefined &&
      value !== null &&
      value !== ""
    ) {
      queryParams[key] = value;
    }
  });

  return queryParams;
};

/* =========================================================
   GET REVIEWS API
========================================================= */

export const getReviewsApi = async (
  params: GetReviewsRequest = {}
): Promise<GetReviewsApiResponse> => {
  const queryParams = buildQueryParams({
    page: params.page,
    limit: params.limit,
    search: params.search,
    status: params.status,
    rating: params.rating,
    sortBy: params.sortBy,
    sortOrder: params.sortOrder,
  });

  const response =
    await axiosInstance.get<GetReviewsApiResponse>(
      API.REVIEW.LIST,
      {
        params: queryParams,
      }
    );

  return response.data;
};

/* =========================================================
   GET REVIEW DETAILS API
========================================================= */

export const getReviewApi = async (
  uuid: string
): Promise<GetReviewApiResponse> => {
  const response =
    await axiosInstance.get<GetReviewApiResponse>(
      API.REVIEW.DETAILS(uuid)
    );

  return response.data;
};

/* =========================================================
   GET REVIEW STATUS COUNTS API
========================================================= */

export const getReviewStatusCountsApi =
  async (): Promise<GetReviewStatusCountsApiResponse> => {
    const response =
      await axiosInstance.get<GetReviewStatusCountsApiResponse>(
        API.REVIEW.STATUS_COUNTS
      );

    return response.data;
  };

/* =========================================================
   APPROVE REVIEW API
========================================================= */

export const approveReviewApi = async (
  uuid: string
): Promise<ApproveReviewApiResponse> => {
  const response =
    await axiosInstance.patch<ApproveReviewApiResponse>(
      API.REVIEW.APPROVE(uuid)
    );

  return response.data;
};

/* =========================================================
   HIDE REVIEW API
========================================================= */

export const hideReviewApi = async (
  uuid: string
): Promise<HideReviewApiResponse> => {
  const response =
    await axiosInstance.patch<HideReviewApiResponse>(
      API.REVIEW.HIDE(uuid)
    );

  return response.data;
};

/* =========================================================
   DELETE REVIEW API
========================================================= */

export const deleteReviewApi = async (
  uuid: string
): Promise<DeleteReviewApiResponse> => {
  const response =
    await axiosInstance.delete<DeleteReviewApiResponse>(
      API.REVIEW.DELETE(uuid)
    );

  return response.data;
};

/* =========================================================
   EXPORT TYPES FOR CONVENIENCE
========================================================= */

export type {
  ReviewStatus,
  ReviewFilters,
  ReviewStatusCounts,
  AdminReview,
};
