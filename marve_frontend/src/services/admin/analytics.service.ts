
import {
  getAnalyticsApi,
  refreshAnalyticsApi,
  getAnalyticsOverviewApi,
  getAnalyticsSalesApi,
  getAnalyticsOrdersApi,
  getAnalyticsCustomersApi,
  getAnalyticsProductsApi,
  getAnalyticsCategoriesApi,
  getAnalyticsFulfillmentApi,
  exportAnalyticsApi,
} from "@/src/api/admin/analytics.api";

import type {
  GetAnalyticsRequest,
  GetAnalyticsOverviewRequest,
  GetAnalyticsSalesRequest,
  GetAnalyticsOrdersRequest,
  GetAnalyticsCustomersRequest,
  GetAnalyticsProductsRequest,
  GetAnalyticsCategoriesRequest,
  GetAnalyticsFulfillmentRequest,
  ExportAnalyticsRequest,
  GetAnalyticsApiResponse,
  RefreshAnalyticsApiResponse,
  GetAnalyticsOverviewApiResponse,
  GetAnalyticsSalesApiResponse,
  GetAnalyticsOrdersApiResponse,
  GetAnalyticsCustomersApiResponse,
  GetAnalyticsProductsApiResponse,
  GetAnalyticsCategoriesApiResponse,
  GetAnalyticsFulfillmentApiResponse,
} from "@/src/api/admin/analytics.api";

import type {
  AnalyticsData,
  AnalyticsOverview,
  AnalyticsSalesOverview,
  AnalyticsOrdersOverview,
  AnalyticsCustomerInsights,
  AnalyticsProductPerformance,
  AnalyticsCategoryPerformance,
  AnalyticsFulfillment,
  AnalyticsRange,
  AnalyticsSalesPeriod,
  AnalyticsQuery,
  AnalyticsDateRangeQuery,
  AnalyticsExportQuery,
} from "@/src/types/admin/analytics.types";

/* =========================================================
   GET COMPLETE ANALYTICS SERVICE
========================================================= */

export const getAnalyticsService = async (
  params: AnalyticsQuery = {}
): Promise<AnalyticsData> => {
  const response: GetAnalyticsApiResponse =
    await getAnalyticsApi(params);

  return response.data;
};

/* =========================================================
   REFRESH ANALYTICS SERVICE
========================================================= */

export const refreshAnalyticsService = async (
  params: AnalyticsQuery = {}
): Promise<AnalyticsData> => {
  const response: RefreshAnalyticsApiResponse =
    await refreshAnalyticsApi(params);

  return response.data;
};

/* =========================================================
   GET ANALYTICS OVERVIEW SERVICE
========================================================= */

export const getAnalyticsOverviewService = async (
  params: GetAnalyticsOverviewRequest = {}
): Promise<AnalyticsOverview> => {
  const response: GetAnalyticsOverviewApiResponse =
    await getAnalyticsOverviewApi(params);

  return response.data;
};

/* =========================================================
   GET SALES OVERVIEW SERVICE
========================================================= */

export const getAnalyticsSalesService = async (
  params: GetAnalyticsSalesRequest = {}
): Promise<AnalyticsSalesOverview> => {
  const response: GetAnalyticsSalesApiResponse =
    await getAnalyticsSalesApi(params);

  return response.data;
};

/* =========================================================
   GET ORDERS OVERVIEW SERVICE
========================================================= */

export const getAnalyticsOrdersService = async (
  params: GetAnalyticsOrdersRequest = {}
): Promise<AnalyticsOrdersOverview> => {
  const response: GetAnalyticsOrdersApiResponse =
    await getAnalyticsOrdersApi(params);

  return response.data;
};

/* =========================================================
   GET CUSTOMER INSIGHTS SERVICE
========================================================= */

export const getAnalyticsCustomersService = async (
  params: GetAnalyticsCustomersRequest = {}
): Promise<AnalyticsCustomerInsights> => {
  const response: GetAnalyticsCustomersApiResponse =
    await getAnalyticsCustomersApi(params);

  return response.data;
};

/* =========================================================
   GET PRODUCT PERFORMANCE SERVICE
========================================================= */

export const getAnalyticsProductsService = async (
  params: GetAnalyticsProductsRequest = {}
): Promise<AnalyticsProductPerformance> => {
  const response: GetAnalyticsProductsApiResponse =
    await getAnalyticsProductsApi(params);

  return response.data;
};

/* =========================================================
   GET CATEGORY PERFORMANCE SERVICE
========================================================= */

export const getAnalyticsCategoriesService = async (
  params: GetAnalyticsCategoriesRequest = {}
): Promise<AnalyticsCategoryPerformance> => {
  const response: GetAnalyticsCategoriesApiResponse =
    await getAnalyticsCategoriesApi(params);

  return response.data;
};

/* =========================================================
   GET FULFILLMENT ANALYTICS SERVICE
========================================================= */

export const getAnalyticsFulfillmentService = async (
  params: GetAnalyticsFulfillmentRequest = {}
): Promise<AnalyticsFulfillment> => {
  const response: GetAnalyticsFulfillmentApiResponse =
    await getAnalyticsFulfillmentApi(params);

  return response.data;
};

/* =========================================================
   EXPORT ANALYTICS REPORT SERVICE
========================================================= */

export const exportAnalyticsService = async (
  params: ExportAnalyticsRequest = {}
): Promise<Blob> => {
  return await exportAnalyticsApi(params);
};

/* =========================================================
   REFRESH INDIVIDUAL ANALYTICS SECTIONS
========================================================= */

export const refreshAnalyticsOverviewService = async (
  params: GetAnalyticsOverviewRequest = {}
): Promise<AnalyticsOverview> => {
  return await getAnalyticsOverviewService(params);
};

export const refreshAnalyticsSalesService = async (
  params: GetAnalyticsSalesRequest = {}
): Promise<AnalyticsSalesOverview> => {
  return await getAnalyticsSalesService(params);
};

export const refreshAnalyticsOrdersService = async (
  params: GetAnalyticsOrdersRequest = {}
): Promise<AnalyticsOrdersOverview> => {
  return await getAnalyticsOrdersService(params);
};

export const refreshAnalyticsCustomersService = async (
  params: GetAnalyticsCustomersRequest = {}
): Promise<AnalyticsCustomerInsights> => {
  return await getAnalyticsCustomersService(params);
};

export const refreshAnalyticsProductsService = async (
  params: GetAnalyticsProductsRequest = {}
): Promise<AnalyticsProductPerformance> => {
  return await getAnalyticsProductsService(params);
};

export const refreshAnalyticsCategoriesService = async (
  params: GetAnalyticsCategoriesRequest = {}
): Promise<AnalyticsCategoryPerformance> => {
  return await getAnalyticsCategoriesService(params);
};

export const refreshAnalyticsFulfillmentService = async (
  params: GetAnalyticsFulfillmentRequest = {}
): Promise<AnalyticsFulfillment> => {
  return await getAnalyticsFulfillmentService(params);
};

/* =========================================================
   EXPORT TYPES FOR CONVENIENCE
========================================================= */

export type {
  AnalyticsData,
  AnalyticsOverview,
  AnalyticsSalesOverview,
  AnalyticsOrdersOverview,
  AnalyticsCustomerInsights,
  AnalyticsProductPerformance,
  AnalyticsCategoryPerformance,
  AnalyticsFulfillment,
  AnalyticsRange,
  AnalyticsSalesPeriod,
  AnalyticsQuery,
  AnalyticsDateRangeQuery,
  AnalyticsExportQuery,
};
