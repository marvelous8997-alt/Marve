
"use client";

import { useState, useCallback, useEffect } from "react";
import axios from "axios";
import { toast } from "sonner";

import {
  getAnalyticsService,
  refreshAnalyticsService,
  getAnalyticsOverviewService,
  getAnalyticsSalesService,
  getAnalyticsOrdersService,
  getAnalyticsCustomersService,
  getAnalyticsProductsService,
  getAnalyticsCategoriesService,
  getAnalyticsFulfillmentService,
  exportAnalyticsService,
} from "@/src/services/admin/analytics.service";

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
   ERROR MESSAGE HELPER
========================================================= */

const getAnalyticsErrorMessage = (
  err: unknown,
  fallback: string
): string => {
  if (axios.isAxiosError(err)) {
    const status = err.response?.status;

    const responseData = err.response?.data;

    const serverMessage =
      responseData &&
      typeof responseData === "object" &&
      "message" in responseData
        ? String(responseData.message)
        : undefined;

    if (status === 400) {
      return serverMessage || "Invalid analytics request.";
    }

    if (status === 401) {
      return serverMessage || "Please log in again.";
    }

    if (status === 403) {
      return (
        serverMessage ||
        "You do not have permission to access analytics."
      );
    }

    if (status === 404) {
      return serverMessage || "Analytics data not found.";
    }

    if (status === 422) {
      return serverMessage || "Please check the selected date range.";
    }

    if (status === 429) {
      return (
        serverMessage ||
        "Too many requests. Please try again later."
      );
    }

    if (status && status >= 500) {
      return "Something went wrong on the server. Please try again later.";
    }

    return serverMessage || fallback;
  }

  if (err instanceof Error) {
    return err.message;
  }

  return fallback;
};

/* =========================================================
   DATE RANGE HELPERS
========================================================= */

const getDateRangeParams = (
  range: AnalyticsRange,
  startDate?: string,
  endDate?: string
): AnalyticsDateRangeQuery => ({
  range,

  ...(range === "CUSTOM" && {
    startDate,
    endDate,
  }),
});

const getSalesPeriodFromRange = (
  range: AnalyticsRange
): AnalyticsSalesPeriod => {
  switch (range) {
    case "7D":
      return "7D";

    case "90D":
      return "90D";

    case "THIS_YEAR":
      return "1Y";

    case "TODAY":
    case "30D":
    case "CUSTOM":
    default:
      return "30D";
  }
};

/* =========================================================
   CSV DOWNLOAD HELPER
========================================================= */

const downloadAnalyticsFile = (
  blob: Blob,
  filename: string
): void => {
  const fileUrl = window.URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = fileUrl;
  link.download = filename;

  document.body.appendChild(link);
  link.click();

  document.body.removeChild(link);

  window.URL.revokeObjectURL(fileUrl);
};

/* =========================================================
   HOOK
========================================================= */

export default function useAnalytics() {
  /* =======================================================
     ANALYTICS DATA STATES
  ======================================================= */

  const [analytics, setAnalytics] =
    useState<AnalyticsData | null>(null);

  const [overview, setOverview] =
    useState<AnalyticsOverview | null>(null);

  const [salesOverview, setSalesOverview] =
    useState<AnalyticsSalesOverview | null>(null);

  const [ordersOverview, setOrdersOverview] =
    useState<AnalyticsOrdersOverview | null>(null);

  const [customerInsights, setCustomerInsights] =
    useState<AnalyticsCustomerInsights | null>(null);

  const [productPerformance, setProductPerformance] =
    useState<AnalyticsProductPerformance | null>(null);

  const [categoryPerformance, setCategoryPerformance] =
    useState<AnalyticsCategoryPerformance | null>(null);

  const [fulfillment, setFulfillment] =
    useState<AnalyticsFulfillment | null>(null);

  /* =======================================================
     FILTER STATES
  ======================================================= */

  const [range, setRange] =
    useState<AnalyticsRange>("30D");

  const [startDate, setStartDate] =
    useState<string>("");

  const [endDate, setEndDate] =
    useState<string>("");

  const [salesPeriod, setSalesPeriod] =
    useState<AnalyticsSalesPeriod>("30D");

  /* =======================================================
     LOADING STATES
  ======================================================= */

  const [isLoading, setIsLoading] = useState(false);

  const [isRefreshing, setIsRefreshing] = useState(false);

  const [isLoadingOverview, setIsLoadingOverview] =
    useState(false);

  const [isLoadingSales, setIsLoadingSales] =
    useState(false);

  const [isLoadingOrders, setIsLoadingOrders] =
    useState(false);

  const [isLoadingCustomers, setIsLoadingCustomers] =
    useState(false);

  const [isLoadingProducts, setIsLoadingProducts] =
    useState(false);

  const [isLoadingCategories, setIsLoadingCategories] =
    useState(false);

  const [isLoadingFulfillment, setIsLoadingFulfillment] =
    useState(false);

  const [isExporting, setIsExporting] = useState(false);

  const [error, setError] = useState<string | null>(null);

  /* =======================================================
     CURRENT FILTER PARAMS
  ======================================================= */

  const getCurrentDateRange = useCallback(
    (): AnalyticsDateRangeQuery =>
      getDateRangeParams(range, startDate, endDate),
    [range, startDate, endDate]
  );

  /* =======================================================
     UPDATE ANALYTICS DATA
  ======================================================= */

  const updateAnalyticsState = useCallback(
    (result: AnalyticsData) => {
      setAnalytics(result);

      setOverview(result.overview);
      setSalesOverview(result.salesOverview);
      setOrdersOverview(result.ordersOverview);
      setCustomerInsights(result.customerInsights);
      setProductPerformance(result.productPerformance);
      setCategoryPerformance(result.categoryPerformance);
      setFulfillment(result.fulfillment);

      if (result.salesOverview?.period) {
        setSalesPeriod(result.salesOverview.period);
      }
    },
    []
  );

  /* =======================================================
     FETCH COMPLETE ANALYTICS
  ======================================================= */

  const fetchAnalytics = useCallback(
    async (
      params: AnalyticsQuery = {}
    ): Promise<AnalyticsData> => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await getAnalyticsService({
          ...getCurrentDateRange(),
          ...params,
        });

        if (!result) {
          throw new Error("Unable to fetch analytics data.");
        }

        updateAnalyticsState(result);

        return result;
      } catch (err: unknown) {
        const message = getAnalyticsErrorMessage(
          err,
          "Unable to fetch analytics data."
        );

        setError(message);
        toast.error(message);

        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [getCurrentDateRange, updateAnalyticsState]
  );

  /* =======================================================
     INITIAL ANALYTICS FETCH
  ======================================================= */

  useEffect(() => {
    void fetchAnalytics().catch(() => undefined);
  }, [fetchAnalytics]);

  /* =======================================================
     REFRESH COMPLETE ANALYTICS
  ======================================================= */

  const refreshAnalytics = useCallback(
    async (
      params: AnalyticsQuery = {}
    ): Promise<AnalyticsData> => {
      setIsRefreshing(true);
      setError(null);

      try {
        const result = await refreshAnalyticsService({
          ...getCurrentDateRange(),
          ...params,
        });

        if (!result) {
          throw new Error("Unable to refresh analytics.");
        }

        updateAnalyticsState(result);

        toast.success("Analytics refreshed successfully.");

        return result;
      } catch (err: unknown) {
        const message = getAnalyticsErrorMessage(
          err,
          "Unable to refresh analytics."
        );

        setError(message);
        toast.error(message);

        throw err;
      } finally {
        setIsRefreshing(false);
      }
    },
    [getCurrentDateRange, updateAnalyticsState]
  );

  /* =======================================================
     CHANGE DATE RANGE
  ======================================================= */

  const changeDateRange = useCallback(
    async (selectedRange: AnalyticsRange) => {
      setRange(selectedRange);

      if (selectedRange === "CUSTOM") {
        return;
      }

      setStartDate("");
      setEndDate("");

      const params = getDateRangeParams(selectedRange);

      return await fetchAnalytics(params);
    },
    [fetchAnalytics]
  );

  /* =======================================================
     APPLY CUSTOM DATE RANGE
  ======================================================= */

  const applyCustomDateRange = useCallback(async () => {
    if (!startDate || !endDate) {
      const message = "Please select both start date and end date.";

      setError(message);
      toast.error(message);

      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      const message = "Start date cannot be after end date.";

      setError(message);
      toast.error(message);

      return;
    }

    setRange("CUSTOM");

    return await fetchAnalytics({
      range: "CUSTOM",
      startDate,
      endDate,
    });
  }, [startDate, endDate, fetchAnalytics]);

  /* =======================================================
     FETCH ANALYTICS OVERVIEW
  ======================================================= */

  const fetchAnalyticsOverview = useCallback(
    async (): Promise<AnalyticsOverview> => {
      setIsLoadingOverview(true);
      setError(null);

      try {
        const result = await getAnalyticsOverviewService(
          getCurrentDateRange()
        );

        if (!result) {
          throw new Error("Unable to fetch analytics overview.");
        }

        setOverview(result);

        setAnalytics((previous) =>
          previous
            ? {
                ...previous,
                overview: result,
              }
            : previous
        );

        return result;
      } catch (err: unknown) {
        const message = getAnalyticsErrorMessage(
          err,
          "Unable to fetch analytics overview."
        );

        setError(message);
        toast.error(message);

        throw err;
      } finally {
        setIsLoadingOverview(false);
      }
    },
    [getCurrentDateRange]
  );

  /* =======================================================
     FETCH SALES OVERVIEW
  ======================================================= */

  const fetchSalesOverview = useCallback(
    async (
      selectedPeriod: AnalyticsSalesPeriod = salesPeriod
    ): Promise<AnalyticsSalesOverview> => {
      setIsLoadingSales(true);
      setError(null);

      try {
        const result = await getAnalyticsSalesService({
          ...getCurrentDateRange(),
          period: selectedPeriod,
        });

        if (!result) {
          throw new Error("Unable to fetch sales overview.");
        }

        setSalesOverview(result);
        setSalesPeriod(selectedPeriod);

        setAnalytics((previous) =>
          previous
            ? {
                ...previous,
                salesOverview: result,
              }
            : previous
        );

        return result;
      } catch (err: unknown) {
        const message = getAnalyticsErrorMessage(
          err,
          "Unable to fetch sales overview."
        );

        setError(message);
        toast.error(message);

        throw err;
      } finally {
        setIsLoadingSales(false);
      }
    },
    [getCurrentDateRange, salesPeriod]
  );

  /* =======================================================
     CHANGE SALES PERIOD
  ======================================================= */

  const changeSalesPeriod = useCallback(
    async (selectedPeriod: AnalyticsSalesPeriod) => {
      if (selectedPeriod === salesPeriod) return;

      return await fetchSalesOverview(selectedPeriod);
    },
    [salesPeriod, fetchSalesOverview]
  );

  /* =======================================================
     FETCH ORDERS OVERVIEW
  ======================================================= */

  const fetchOrdersOverview = useCallback(
    async (): Promise<AnalyticsOrdersOverview> => {
      setIsLoadingOrders(true);
      setError(null);

      try {
        const result = await getAnalyticsOrdersService(
          getCurrentDateRange()
        );

        if (!result) {
          throw new Error("Unable to fetch orders analytics.");
        }

        setOrdersOverview(result);

        setAnalytics((previous) =>
          previous
            ? {
                ...previous,
                ordersOverview: result,
              }
            : previous
        );

        return result;
      } catch (err: unknown) {
        const message = getAnalyticsErrorMessage(
          err,
          "Unable to fetch orders analytics."
        );

        setError(message);
        toast.error(message);

        throw err;
      } finally {
        setIsLoadingOrders(false);
      }
    },
    [getCurrentDateRange]
  );

  /* =======================================================
     FETCH CUSTOMER INSIGHTS
  ======================================================= */

  const fetchCustomerInsights = useCallback(
    async (): Promise<AnalyticsCustomerInsights> => {
      setIsLoadingCustomers(true);
      setError(null);

      try {
        const result = await getAnalyticsCustomersService(
          getCurrentDateRange()
        );

        if (!result) {
          throw new Error("Unable to fetch customer insights.");
        }

        setCustomerInsights(result);

        setAnalytics((previous) =>
          previous
            ? {
                ...previous,
                customerInsights: result,
              }
            : previous
        );

        return result;
      } catch (err: unknown) {
        const message = getAnalyticsErrorMessage(
          err,
          "Unable to fetch customer insights."
        );

        setError(message);
        toast.error(message);

        throw err;
      } finally {
        setIsLoadingCustomers(false);
      }
    },
    [getCurrentDateRange]
  );

  /* =======================================================
     FETCH PRODUCT PERFORMANCE
  ======================================================= */

  const fetchProductPerformance = useCallback(
    async (
      limit = 5
    ): Promise<AnalyticsProductPerformance> => {
      setIsLoadingProducts(true);
      setError(null);

      try {
        const result = await getAnalyticsProductsService({
          ...getCurrentDateRange(),
          limit,
        });

        if (!result) {
          throw new Error("Unable to fetch product performance.");
        }

        setProductPerformance(result);

        setAnalytics((previous) =>
          previous
            ? {
                ...previous,
                productPerformance: result,
              }
            : previous
        );

        return result;
      } catch (err: unknown) {
        const message = getAnalyticsErrorMessage(
          err,
          "Unable to fetch product performance."
        );

        setError(message);
        toast.error(message);

        throw err;
      } finally {
        setIsLoadingProducts(false);
      }
    },
    [getCurrentDateRange]
  );

  /* =======================================================
     FETCH CATEGORY PERFORMANCE
  ======================================================= */

  const fetchCategoryPerformance = useCallback(
    async (
      limit = 6
    ): Promise<AnalyticsCategoryPerformance> => {
      setIsLoadingCategories(true);
      setError(null);

      try {
        const result = await getAnalyticsCategoriesService({
          ...getCurrentDateRange(),
          limit,
        });

        if (!result) {
          throw new Error("Unable to fetch category performance.");
        }

        setCategoryPerformance(result);

        setAnalytics((previous) =>
          previous
            ? {
                ...previous,
                categoryPerformance: result,
              }
            : previous
        );

        return result;
      } catch (err: unknown) {
        const message = getAnalyticsErrorMessage(
          err,
          "Unable to fetch category performance."
        );

        setError(message);
        toast.error(message);

        throw err;
      } finally {
        setIsLoadingCategories(false);
      }
    },
    [getCurrentDateRange]
  );

  /* =======================================================
     FETCH FULFILLMENT ANALYTICS
  ======================================================= */

  const fetchFulfillment = useCallback(
    async (): Promise<AnalyticsFulfillment> => {
      setIsLoadingFulfillment(true);
      setError(null);

      try {
        const result = await getAnalyticsFulfillmentService(
          getCurrentDateRange()
        );

        if (!result) {
          throw new Error("Unable to fetch fulfillment analytics.");
        }

        setFulfillment(result);

        setAnalytics((previous) =>
          previous
            ? {
                ...previous,
                fulfillment: result,
              }
            : previous
        );

        return result;
      } catch (err: unknown) {
        const message = getAnalyticsErrorMessage(
          err,
          "Unable to fetch fulfillment analytics."
        );

        setError(message);
        toast.error(message);

        throw err;
      } finally {
        setIsLoadingFulfillment(false);
      }
    },
    [getCurrentDateRange]
  );

  /* =======================================================
     EXPORT ANALYTICS REPORT
  ======================================================= */

  const exportAnalytics = useCallback(
    async (
      params: AnalyticsExportQuery = {}
    ): Promise<void> => {
      setIsExporting(true);
      setError(null);

      try {
        const exportParams: AnalyticsExportQuery = {
          ...getCurrentDateRange(),
          format: "CSV",
          ...params,
        };

        const blob = await exportAnalyticsService(exportParams);

        if (!(blob instanceof Blob) || blob.size === 0) {
          throw new Error("Analytics report is empty.");
        }

        const dateLabel =
          exportParams.range === "CUSTOM"
            ? `${exportParams.startDate || "start"}-to-${exportParams.endDate || "end"}`
            : (exportParams.range || "30D").toLowerCase();

        const filename = `marve-analytics-${dateLabel}.csv`;

        downloadAnalyticsFile(blob, filename);

        toast.success("Analytics report downloaded successfully.");
      } catch (err: unknown) {
        const message = getAnalyticsErrorMessage(
          err,
          "Unable to export analytics report."
        );

        setError(message);
        toast.error(message);

        throw err;
      } finally {
        setIsExporting(false);
      }
    },
    [getCurrentDateRange]
  );

  /* =======================================================
     REFRESH INDIVIDUAL ANALYTICS SECTIONS
  ======================================================= */

  const refreshAnalyticsOverview = useCallback(async () => {
    return await fetchAnalyticsOverview();
  }, [fetchAnalyticsOverview]);

  const refreshSalesOverview = useCallback(
    async (
      selectedPeriod: AnalyticsSalesPeriod = salesPeriod
    ) => {
      return await fetchSalesOverview(selectedPeriod);
    },
    [salesPeriod, fetchSalesOverview]
  );

  const refreshOrdersOverview = useCallback(async () => {
    return await fetchOrdersOverview();
  }, [fetchOrdersOverview]);

  const refreshCustomerInsights = useCallback(async () => {
    return await fetchCustomerInsights();
  }, [fetchCustomerInsights]);

  const refreshProductPerformance = useCallback(
    async (limit = 5) => {
      return await fetchProductPerformance(limit);
    },
    [fetchProductPerformance]
  );

  const refreshCategoryPerformance = useCallback(
    async (limit = 6) => {
      return await fetchCategoryPerformance(limit);
    },
    [fetchCategoryPerformance]
  );

  const refreshFulfillment = useCallback(async () => {
    return await fetchFulfillment();
  }, [fetchFulfillment]);

  /* =======================================================
     CLEAR HELPERS
  ======================================================= */

  const clearAnalytics = useCallback(() => {
    setAnalytics(null);

    setOverview(null);
    setSalesOverview(null);
    setOrdersOverview(null);
    setCustomerInsights(null);
    setProductPerformance(null);
    setCategoryPerformance(null);
    setFulfillment(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /* =======================================================
     RETURN
  ======================================================= */

  return {
    /* Analytics data */

    analytics,
    overview,
    salesOverview,
    ordersOverview,
    customerInsights,
    productPerformance,
    categoryPerformance,
    fulfillment,

    /* Date filters */

    range,
    setRange,

    startDate,
    setStartDate,

    endDate,
    setEndDate,

    salesPeriod,
    setSalesPeriod,

    /* Filter actions */

    changeDateRange,
    applyCustomDateRange,
    changeSalesPeriod,

    /* Loading states */

    isLoading,
    isRefreshing,

    isLoadingOverview,
    isLoadingSales,
    isLoadingOrders,
    isLoadingCustomers,
    isLoadingProducts,
    isLoadingCategories,
    isLoadingFulfillment,

    isExporting,

    /* Error */

    error,

    /* Fetch functions */

    fetchAnalytics,
    fetchAnalyticsOverview,
    fetchSalesOverview,
    fetchOrdersOverview,
    fetchCustomerInsights,
    fetchProductPerformance,
    fetchCategoryPerformance,
    fetchFulfillment,

    /* Refresh functions */

    refreshAnalytics,
    refreshAnalyticsOverview,
    refreshSalesOverview,
    refreshOrdersOverview,
    refreshCustomerInsights,
    refreshProductPerformance,
    refreshCategoryPerformance,
    refreshFulfillment,

    /* Export */

    exportAnalytics,

    /* Clear functions */

    clearAnalytics,
    clearError,
  };
}
