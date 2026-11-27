
import axiosInstance from "@/src/lib/axios";

import type {
  DashboardData,
  DashboardStats,
  SalesOverview,
  DashboardRecentOrder,
  DashboardTopProduct,
  DashboardRecentReview,
  DashboardQuery,
  DashboardListQuery,
  DashboardApiResponse,
  DashboardPeriod,
} from "@/src/types/admin/dashboard.types";

/* =========================================================
   API ENDPOINTS
========================================================= */

export const API = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || "",

  DASHBOARD: {
    GET: "/admin/dashboard",

    REFRESH: "/admin/dashboard/refresh",

    STATS: "/admin/dashboard/stats",

    SALES_OVERVIEW: "/admin/dashboard/sales-overview",

    RECENT_ORDERS: "/admin/dashboard/recent-orders",

    TOP_PRODUCTS: "/admin/dashboard/top-products",

    RECENT_REVIEWS: "/admin/dashboard/recent-reviews",
  },
};

/* =========================================================
   REQUEST TYPES
========================================================= */

export interface GetDashboardRequest extends DashboardQuery {}

export interface GetSalesOverviewRequest {
  period?: DashboardPeriod;
}

export interface GetDashboardListRequest
  extends DashboardListQuery {}

/* =========================================================
   RESPONSE TYPES
========================================================= */

export type GetDashboardApiResponse =
  DashboardApiResponse<DashboardData>;

export type RefreshDashboardApiResponse =
  DashboardApiResponse<DashboardData>;

export type GetDashboardStatsApiResponse =
  DashboardApiResponse<DashboardStats>;

export type GetSalesOverviewApiResponse =
  DashboardApiResponse<SalesOverview>;

export type GetRecentOrdersApiResponse =
  DashboardApiResponse<DashboardRecentOrder[]>;

export type GetTopProductsApiResponse =
  DashboardApiResponse<DashboardTopProduct[]>;

export type GetRecentReviewsApiResponse =
  DashboardApiResponse<DashboardRecentReview[]>;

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
   GET DASHBOARD API
========================================================= */

export const getDashboardApi = async (
  params: GetDashboardRequest = {}
): Promise<GetDashboardApiResponse> => {
  const queryParams = buildQueryParams({
    period: params.period,
    recentOrdersLimit: params.recentOrdersLimit,
    topProductsLimit: params.topProductsLimit,
    recentReviewsLimit: params.recentReviewsLimit,
  });

  const response =
    await axiosInstance.get<GetDashboardApiResponse>(
      API.DASHBOARD.GET,
      {
        params: queryParams,
      }
    );

  return response.data;
};

/* =========================================================
   REFRESH DASHBOARD API
========================================================= */

export const refreshDashboardApi = async (
  params: GetDashboardRequest = {}
): Promise<RefreshDashboardApiResponse> => {
  const queryParams = buildQueryParams({
    period: params.period,
    recentOrdersLimit: params.recentOrdersLimit,
    topProductsLimit: params.topProductsLimit,
    recentReviewsLimit: params.recentReviewsLimit,
  });

  const response =
    await axiosInstance.get<RefreshDashboardApiResponse>(
      API.DASHBOARD.REFRESH,
      {
        params: queryParams,
      }
    );

  return response.data;
};

/* =========================================================
   GET DASHBOARD STATS API
========================================================= */

export const getDashboardStatsApi =
  async (): Promise<GetDashboardStatsApiResponse> => {
    const response =
      await axiosInstance.get<GetDashboardStatsApiResponse>(
        API.DASHBOARD.STATS
      );

    return response.data;
  };

/* =========================================================
   GET SALES OVERVIEW API
========================================================= */

export const getSalesOverviewApi = async (
  params: GetSalesOverviewRequest = {}
): Promise<GetSalesOverviewApiResponse> => {
  const queryParams = buildQueryParams({
    period: params.period,
  });

  const response =
    await axiosInstance.get<GetSalesOverviewApiResponse>(
      API.DASHBOARD.SALES_OVERVIEW,
      {
        params: queryParams,
      }
    );

  return response.data;
};

/* =========================================================
   GET RECENT ORDERS API
========================================================= */

export const getRecentOrdersApi = async (
  params: GetDashboardListRequest = {}
): Promise<GetRecentOrdersApiResponse> => {
  const queryParams = buildQueryParams({
    limit: params.limit,
  });

  const response =
    await axiosInstance.get<GetRecentOrdersApiResponse>(
      API.DASHBOARD.RECENT_ORDERS,
      {
        params: queryParams,
      }
    );

  return response.data;
};

/* =========================================================
   GET TOP PRODUCTS API
========================================================= */

export const getTopProductsApi = async (
  params: GetDashboardListRequest = {}
): Promise<GetTopProductsApiResponse> => {
  const queryParams = buildQueryParams({
    limit: params.limit,
  });

  const response =
    await axiosInstance.get<GetTopProductsApiResponse>(
      API.DASHBOARD.TOP_PRODUCTS,
      {
        params: queryParams,
      }
    );

  return response.data;
};

/* =========================================================
   GET RECENT REVIEWS API
========================================================= */

export const getRecentReviewsApi = async (
  params: GetDashboardListRequest = {}
): Promise<GetRecentReviewsApiResponse> => {
  const queryParams = buildQueryParams({
    limit: params.limit,
  });

  const response =
    await axiosInstance.get<GetRecentReviewsApiResponse>(
      API.DASHBOARD.RECENT_REVIEWS,
      {
        params: queryParams,
      }
    );

  return response.data;
};

/* =========================================================
   EXPORT TYPES FOR CONVENIENCE
========================================================= */

export type {
  DashboardPeriod,
  DashboardQuery,
  DashboardListQuery,
};
