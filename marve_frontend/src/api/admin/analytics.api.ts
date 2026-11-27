
import axiosInstance from "@/src/lib/axios";

import type {
  AnalyticsData,
  AnalyticsOverview,
  AnalyticsSalesOverview,
  AnalyticsOrdersOverview,
  AnalyticsCustomerInsights,
  AnalyticsProductPerformance,
  AnalyticsCategoryPerformance,
  AnalyticsFulfillment,
  AnalyticsQuery,
  AnalyticsDateRangeQuery,
  AnalyticsProductsQuery,
  AnalyticsCategoriesQuery,
  AnalyticsSalesQuery,
  AnalyticsExportQuery,
  AnalyticsApiResponse,
} from "@/src/types/admin/analytics.types";

/* =========================================================
   API ENDPOINTS
========================================================= */

export const API = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || "",

  ANALYTICS: {
    GET: "/admin/analytics",

    REFRESH: "/admin/analytics/refresh",

    OVERVIEW: "/admin/analytics/overview",

    SALES_OVERVIEW: "/admin/analytics/sales-overview",

    ORDERS_OVERVIEW: "/admin/analytics/orders-overview",

    CUSTOMER_INSIGHTS: "/admin/analytics/customer-insights",

    PRODUCT_PERFORMANCE: "/admin/analytics/product-performance",

    CATEGORY_PERFORMANCE: "/admin/analytics/category-performance",

    FULFILLMENT: "/admin/analytics/fulfillment",

    EXPORT: "/admin/analytics/export",
  },
};

/* =========================================================
   REQUEST TYPES
========================================================= */

export interface GetAnalyticsRequest extends AnalyticsQuery {}

export interface GetAnalyticsOverviewRequest
  extends AnalyticsDateRangeQuery {}

export interface GetAnalyticsSalesRequest
  extends AnalyticsSalesQuery {}

export interface GetAnalyticsOrdersRequest
  extends AnalyticsDateRangeQuery {}

export interface GetAnalyticsCustomersRequest
  extends AnalyticsDateRangeQuery {}

export interface GetAnalyticsProductsRequest
  extends AnalyticsProductsQuery {}

export interface GetAnalyticsCategoriesRequest
  extends AnalyticsCategoriesQuery {}

export interface GetAnalyticsFulfillmentRequest
  extends AnalyticsDateRangeQuery {}

export interface ExportAnalyticsRequest
  extends AnalyticsExportQuery {}

/* =========================================================
   RESPONSE TYPES
========================================================= */

export type GetAnalyticsApiResponse =
  AnalyticsApiResponse<AnalyticsData>;

export type RefreshAnalyticsApiResponse =
  AnalyticsApiResponse<AnalyticsData>;

export type GetAnalyticsOverviewApiResponse =
  AnalyticsApiResponse<AnalyticsOverview>;

export type GetAnalyticsSalesApiResponse =
  AnalyticsApiResponse<AnalyticsSalesOverview>;

export type GetAnalyticsOrdersApiResponse =
  AnalyticsApiResponse<AnalyticsOrdersOverview>;

export type GetAnalyticsCustomersApiResponse =
  AnalyticsApiResponse<AnalyticsCustomerInsights>;

export type GetAnalyticsProductsApiResponse =
  AnalyticsApiResponse<AnalyticsProductPerformance>;

export type GetAnalyticsCategoriesApiResponse =
  AnalyticsApiResponse<AnalyticsCategoryPerformance>;

export type GetAnalyticsFulfillmentApiResponse =
  AnalyticsApiResponse<AnalyticsFulfillment>;

/* =========================================================
   QUERY PARAMETER HELPER
========================================================= */

type QueryValue =
  | string
  | number
  | boolean
  | undefined
  | null;

const buildQueryParams = (
  params: Record<string, QueryValue>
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
   COMMON DATE RANGE PARAMS
========================================================= */

const getDateRangeParams = (
  params: AnalyticsDateRangeQuery
): Record<string, QueryValue> => ({
  range: params.range,
  startDate: params.startDate,
  endDate: params.endDate,
});

/* =========================================================
   GET COMPLETE ANALYTICS API
========================================================= */

export const getAnalyticsApi = async (
  params: GetAnalyticsRequest = {}
): Promise<GetAnalyticsApiResponse> => {
  const queryParams = buildQueryParams({
    ...getDateRangeParams(params),
    productLimit: params.productLimit,
    categoryLimit: params.categoryLimit,
  });

  const response =
    await axiosInstance.get<GetAnalyticsApiResponse>(
      API.ANALYTICS.GET,
      {
        params: queryParams,
      }
    );

  return response.data;
};

/* =========================================================
   REFRESH ANALYTICS API
========================================================= */

export const refreshAnalyticsApi = async (
  params: GetAnalyticsRequest = {}
): Promise<RefreshAnalyticsApiResponse> => {
  const queryParams = buildQueryParams({
    ...getDateRangeParams(params),
    productLimit: params.productLimit,
    categoryLimit: params.categoryLimit,
  });

  const response =
    await axiosInstance.get<RefreshAnalyticsApiResponse>(
      API.ANALYTICS.REFRESH,
      {
        params: queryParams,
      }
    );

  return response.data;
};

/* =========================================================
   GET ANALYTICS OVERVIEW API
========================================================= */

export const getAnalyticsOverviewApi = async (
  params: GetAnalyticsOverviewRequest = {}
): Promise<GetAnalyticsOverviewApiResponse> => {
  const queryParams = buildQueryParams(
    getDateRangeParams(params)
  );

  const response =
    await axiosInstance.get<GetAnalyticsOverviewApiResponse>(
      API.ANALYTICS.OVERVIEW,
      {
        params: queryParams,
      }
    );

  return response.data;
};

/* =========================================================
   GET SALES OVERVIEW API
========================================================= */

export const getAnalyticsSalesApi = async (
  params: GetAnalyticsSalesRequest = {}
): Promise<GetAnalyticsSalesApiResponse> => {
  const queryParams = buildQueryParams({
    ...getDateRangeParams(params),
    period: params.period,
  });

  const response =
    await axiosInstance.get<GetAnalyticsSalesApiResponse>(
      API.ANALYTICS.SALES_OVERVIEW,
      {
        params: queryParams,
      }
    );

  return response.data;
};

/* =========================================================
   GET ORDERS OVERVIEW API
========================================================= */

export const getAnalyticsOrdersApi = async (
  params: GetAnalyticsOrdersRequest = {}
): Promise<GetAnalyticsOrdersApiResponse> => {
  const queryParams = buildQueryParams(
    getDateRangeParams(params)
  );

  const response =
    await axiosInstance.get<GetAnalyticsOrdersApiResponse>(
      API.ANALYTICS.ORDERS_OVERVIEW,
      {
        params: queryParams,
      }
    );

  return response.data;
};

/* =========================================================
   GET CUSTOMER INSIGHTS API
========================================================= */

export const getAnalyticsCustomersApi = async (
  params: GetAnalyticsCustomersRequest = {}
): Promise<GetAnalyticsCustomersApiResponse> => {
  const queryParams = buildQueryParams(
    getDateRangeParams(params)
  );

  const response =
    await axiosInstance.get<GetAnalyticsCustomersApiResponse>(
      API.ANALYTICS.CUSTOMER_INSIGHTS,
      {
        params: queryParams,
      }
    );

  return response.data;
};

/* =========================================================
   GET PRODUCT PERFORMANCE API
========================================================= */

export const getAnalyticsProductsApi = async (
  params: GetAnalyticsProductsRequest = {}
): Promise<GetAnalyticsProductsApiResponse> => {
  const queryParams = buildQueryParams({
    ...getDateRangeParams(params),
    limit: params.limit,
  });

  const response =
    await axiosInstance.get<GetAnalyticsProductsApiResponse>(
      API.ANALYTICS.PRODUCT_PERFORMANCE,
      {
        params: queryParams,
      }
    );

  return response.data;
};

/* =========================================================
   GET CATEGORY PERFORMANCE API
========================================================= */

export const getAnalyticsCategoriesApi = async (
  params: GetAnalyticsCategoriesRequest = {}
): Promise<GetAnalyticsCategoriesApiResponse> => {
  const queryParams = buildQueryParams({
    ...getDateRangeParams(params),
    limit: params.limit,
  });

  const response =
    await axiosInstance.get<GetAnalyticsCategoriesApiResponse>(
      API.ANALYTICS.CATEGORY_PERFORMANCE,
      {
        params: queryParams,
      }
    );

  return response.data;
};

/* =========================================================
   GET FULFILLMENT ANALYTICS API
========================================================= */

export const getAnalyticsFulfillmentApi = async (
  params: GetAnalyticsFulfillmentRequest = {}
): Promise<GetAnalyticsFulfillmentApiResponse> => {
  const queryParams = buildQueryParams(
    getDateRangeParams(params)
  );

  const response =
    await axiosInstance.get<GetAnalyticsFulfillmentApiResponse>(
      API.ANALYTICS.FULFILLMENT,
      {
        params: queryParams,
      }
    );

  return response.data;
};

/* =========================================================
   EXPORT ANALYTICS REPORT API
========================================================= */

export const exportAnalyticsApi = async (
  params: ExportAnalyticsRequest = {}
): Promise<Blob> => {
  const queryParams = buildQueryParams({
    ...getDateRangeParams(params),
    format: params.format || "CSV",
  });

  const response = await axiosInstance.get(
    API.ANALYTICS.EXPORT,
    {
      params: queryParams,
      responseType: "blob",
    }
  );

  return response.data;
};

/* =========================================================
   EXPORT TYPES FOR CONVENIENCE
========================================================= */

export type {
  AnalyticsRange,
  AnalyticsSalesPeriod,
  AnalyticsQuery,
  AnalyticsDateRangeQuery,
  AnalyticsExportQuery,
} from "@/src/types/admin/analytics.types";
