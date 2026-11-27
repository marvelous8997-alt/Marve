
import {
  getDashboardApi,
  refreshDashboardApi,
  getDashboardStatsApi,
  getSalesOverviewApi,
  getRecentOrdersApi,
  getTopProductsApi,
  getRecentReviewsApi,
} from "@/src/api/admin/dashboard.api";

import type {
  GetDashboardRequest,
  GetSalesOverviewRequest,
  GetDashboardListRequest,
  GetDashboardApiResponse,
  RefreshDashboardApiResponse,
  GetDashboardStatsApiResponse,
  GetSalesOverviewApiResponse,
  GetRecentOrdersApiResponse,
  GetTopProductsApiResponse,
  GetRecentReviewsApiResponse,
} from "@/src/api/admin/dashboard.api";

import type {
  DashboardData,
  DashboardStats,
  SalesOverview,
  DashboardRecentOrder,
  DashboardTopProduct,
  DashboardRecentReview,
  DashboardPeriod,
  DashboardQuery,
  DashboardListQuery,
} from "@/src/types/admin/dashboard.types";

/* =========================================================
   GET COMPLETE DASHBOARD SERVICE
========================================================= */

export const getDashboardService = async (
  params: DashboardQuery = {}
): Promise<DashboardData> => {
  const response: GetDashboardApiResponse =
    await getDashboardApi(params);

  return response.data;
};

/* =========================================================
   REFRESH DASHBOARD SERVICE
========================================================= */

export const refreshDashboardService = async (
  params: DashboardQuery = {}
): Promise<DashboardData> => {
  const response: RefreshDashboardApiResponse =
    await refreshDashboardApi(params);

  return response.data;
};

/* =========================================================
   GET DASHBOARD STATS SERVICE
========================================================= */

export const getDashboardStatsService =
  async (): Promise<DashboardStats> => {
    const response: GetDashboardStatsApiResponse =
      await getDashboardStatsApi();

    return response.data;
  };

/* =========================================================
   GET SALES OVERVIEW SERVICE
========================================================= */

export const getSalesOverviewService = async (
  params: GetSalesOverviewRequest = {}
): Promise<SalesOverview> => {
  const response: GetSalesOverviewApiResponse =
    await getSalesOverviewApi(params);

  return response.data;
};

/* =========================================================
   GET RECENT ORDERS SERVICE
========================================================= */

export const getRecentOrdersService = async (
  params: DashboardListQuery = {}
): Promise<DashboardRecentOrder[]> => {
  const response: GetRecentOrdersApiResponse =
    await getRecentOrdersApi(params);

  return response.data;
};

/* =========================================================
   GET TOP PRODUCTS SERVICE
========================================================= */

export const getTopProductsService = async (
  params: GetDashboardListRequest = {}
): Promise<DashboardTopProduct[]> => {
  const response: GetTopProductsApiResponse =
    await getTopProductsApi(params);

  return response.data;
};

/* =========================================================
   GET RECENT REVIEWS SERVICE
========================================================= */

export const getRecentReviewsService = async (
  params: DashboardListQuery = {}
): Promise<DashboardRecentReview[]> => {
  const response: GetRecentReviewsApiResponse =
    await getRecentReviewsApi(params);

  return response.data;
};

/* =========================================================
   REFRESH INDIVIDUAL DASHBOARD SECTIONS
========================================================= */

export const refreshDashboardStatsService = async (
): Promise<DashboardStats> => {
  return await getDashboardStatsService();
};

export const refreshSalesOverviewService = async (
  params: GetSalesOverviewRequest = {}
): Promise<SalesOverview> => {
  return await getSalesOverviewService(params);
};

export const refreshRecentOrdersService = async (
  params: DashboardListQuery = {}
): Promise<DashboardRecentOrder[]> => {
  return await getRecentOrdersService(params);
};

export const refreshTopProductsService = async (
  params: DashboardListQuery = {}
): Promise<DashboardTopProduct[]> => {
  return await getTopProductsService(params);
};

export const refreshRecentReviewsService = async (
  params: DashboardListQuery = {}
): Promise<DashboardRecentReview[]> => {
  return await getRecentReviewsService(params);
};

/* =========================================================
   EXPORT TYPES FOR CONVENIENCE
========================================================= */

export type {
  DashboardData,
  DashboardStats,
  SalesOverview,
  DashboardRecentOrder,
  DashboardTopProduct,
  DashboardRecentReview,
  DashboardPeriod,
  DashboardQuery,
  DashboardListQuery,
};
