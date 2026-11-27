
import {
  getReviewsApi,
  getReviewApi,
  getReviewStatusCountsApi,
  approveReviewApi,
  hideReviewApi,
  deleteReviewApi,
} from "@/src/api/admin/review.api";

import type {
  GetReviewsRequest,
  GetReviewsApiResponse,
  GetReviewApiResponse,
  GetReviewStatusCountsApiResponse,
  ApproveReviewApiResponse,
  HideReviewApiResponse,
  DeleteReviewApiResponse,
} from "@/src/api/admin/review.api";

import type {
  AdminReview,
  ReviewFilters,
  ReviewListResult,
  ReviewPagination,
  ReviewStatusCounts,
} from "@/src/types/admin/review.types";

/* =========================================================
   RESPONSE NORMALIZATION HELPERS
========================================================= */

const normalizePagination = (
  pagination?: Partial<ReviewPagination> | null,
  fallback?: {
    page?: number;
    limit?: number;
    count?: number;
  }
): ReviewPagination => {
  const page = Number(
    pagination?.page ?? fallback?.page ?? 1
  );

  const limit = Number(
    pagination?.limit ?? fallback?.limit ?? 10
  );

  const count = Number(
    pagination?.count ?? fallback?.count ?? 0
  );

  return {
    page,
    limit,
    count,
    totalPages: Number(
      pagination?.totalPages ??
        Math.ceil(count / Math.max(limit, 1))
    ),
  };
};

/* =========================================================
   NORMALIZE REVIEW LIST
========================================================= */

const normalizeReviewList = (
  response: GetReviewsApiResponse,
  params: GetReviewsRequest = {}
): ReviewListResult => {
  const data = response.data;

  if (Array.isArray(data)) {
    return {
      rows: data,
      count: data.length,
      page: params.page ?? 1,
      limit: params.limit ?? 10,
      totalPages: Math.ceil(
        data.length / Math.max(params.limit ?? 10, 1)
      ),
    };
  }

  const result = data as ReviewListResult & {
    rows?: AdminReview[];
    reviews?: AdminReview[];
    data?: AdminReview[];
    pagination?: Partial<ReviewPagination>;
    count?: number;
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
  };

  // Backend Sequelize response uses "rows".
  const rows = Array.isArray(result.rows)
    ? result.rows
    : Array.isArray(result.reviews)
      ? result.reviews
      : Array.isArray(result.data)
        ? result.data
        : [];

  // Backend returns "count".
  const count = Number(
    result.count ?? result.total ?? rows.length
  );

  const pagination = normalizePagination(
    result.pagination ?? {
      count,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
    },
    {
      page: params.page,
      limit: params.limit,
      count,
    }
  );

  return {
    rows,
    ...pagination,
  };
};

/* =========================================================
   GET REVIEWS SERVICE
========================================================= */

export const getReviewsService = async (
  params: ReviewFilters = {}
): Promise<ReviewListResult> => {
  const response = await getReviewsApi(params);

  return normalizeReviewList(response, params);
};

/* =========================================================
   GET REVIEW DETAILS SERVICE
========================================================= */

export const getReviewDetailsService = async (
  uuid: string
): Promise<AdminReview> => {
  const response: GetReviewApiResponse =
    await getReviewApi(uuid);

  return response.data;
};

/* =========================================================
   GET REVIEW STATUS COUNTS SERVICE
========================================================= */

export const getReviewStatusCountsService =
  async (): Promise<ReviewStatusCounts> => {
    const response: GetReviewStatusCountsApiResponse =
      await getReviewStatusCountsApi();

    return response.data;
  };

/* =========================================================
   APPROVE REVIEW SERVICE
========================================================= */

export const approveReviewService = async (
  uuid: string
): Promise<ApproveReviewApiResponse> => {
  return await approveReviewApi(uuid);
};

/* =========================================================
   HIDE REVIEW SERVICE
========================================================= */

export const hideReviewService = async (
  uuid: string
): Promise<HideReviewApiResponse> => {
  return await hideReviewApi(uuid);
};

/* =========================================================
   DELETE REVIEW SERVICE
========================================================= */

export const deleteReviewService = async (
  uuid: string
): Promise<DeleteReviewApiResponse> => {
  return await deleteReviewApi(uuid);
};

/* =========================================================
   REFRESH REVIEW DETAILS SERVICE
========================================================= */

export const refreshReviewDetailsService = async (
  uuid: string
): Promise<AdminReview> => {
  return await getReviewDetailsService(uuid);
};

/* =========================================================
   EXPORT TYPES FOR CONVENIENCE
========================================================= */

export type {
  AdminReview,
  ReviewFilters,
  ReviewListResult,
  ReviewPagination,
  ReviewStatusCounts,
};
