
"use client";

import { useState, useCallback, useEffect } from "react";
import axios from "axios";
import { toast } from "sonner";

import {
  getDashboardService,
  refreshDashboardService,
  getDashboardStatsService,
  getSalesOverviewService,
  getRecentOrdersService,
  getTopProductsService,
  getRecentReviewsService,
} from "@/src/services/admin/dashboard.service";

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
   ERROR MESSAGE HELPER
========================================================= */

const getDashboardErrorMessage = (
  err: unknown,
  fallback: string
): string => {
  if (axios.isAxiosError(err)) {
    const status = err.response?.status;
    const serverMessage = err.response?.data?.message;

    if (status === 400) {
      return serverMessage || "Invalid dashboard request.";
    }

    if (status === 401) {
      return serverMessage || "Please log in again.";
    }

    if (status === 403) {
      return (
        serverMessage ||
        "You do not have permission to access the dashboard."
      );
    }

    if (status === 404) {
      return serverMessage || "Dashboard data not found.";
    }

    if (status === 422) {
      return serverMessage || "Please check the submitted details.";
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
   HOOK
========================================================= */

export default function useDashboard() {
  /* =======================================================
     DASHBOARD DATA STATES
  ======================================================= */

  const [dashboard, setDashboard] =
    useState<DashboardData | null>(null);

  const [stats, setStats] =
    useState<DashboardStats | null>(null);

  const [salesOverview, setSalesOverview] =
    useState<SalesOverview | null>(null);

  const [recentOrders, setRecentOrders] =
    useState<DashboardRecentOrder[]>([]);

  const [topProducts, setTopProducts] =
    useState<DashboardTopProduct[]>([]);

  const [recentReviews, setRecentReviews] =
    useState<DashboardRecentReview[]>([]);

  /* =======================================================
     FILTER STATES
  ======================================================= */

  const [period, setPeriod] =
    useState<DashboardPeriod>("7D");

  /* =======================================================
     LOADING STATES
  ======================================================= */

  const [isLoading, setIsLoading] = useState(false);

  const [isRefreshing, setIsRefreshing] = useState(false);

  const [isLoadingStats, setIsLoadingStats] =
    useState(false);

  const [isLoadingSales, setIsLoadingSales] =
    useState(false);

  const [isLoadingRecentOrders, setIsLoadingRecentOrders] =
    useState(false);

  const [isLoadingTopProducts, setIsLoadingTopProducts] =
    useState(false);

  const [isLoadingRecentReviews, setIsLoadingRecentReviews] =
    useState(false);

  const [error, setError] = useState<string | null>(null);

  /* =========================================================
     FETCH COMPLETE DASHBOARD
  ========================================================= */

  const fetchDashboard = useCallback(
    async (
      params: DashboardQuery = {}
    ): Promise<DashboardData> => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await getDashboardService(params);

        if (!result) {
          throw new Error("Unable to fetch dashboard data.");
        }

        setDashboard(result);

        setStats(result.stats);
        setSalesOverview(result.salesOverview);

        setRecentOrders(
          Array.isArray(result.recentOrders)
            ? result.recentOrders
            : []
        );

        setTopProducts(
          Array.isArray(result.topProducts)
            ? result.topProducts
            : []
        );

        setRecentReviews(
          Array.isArray(result.recentReviews)
            ? result.recentReviews
            : []
        );

        if (result.salesOverview?.period) {
          setPeriod(result.salesOverview.period);
        }

        return result;
      } catch (err: unknown) {
        const message = getDashboardErrorMessage(
          err,
          "Unable to fetch dashboard data."
        );

        setError(message);
        toast.error(message);

        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );


  /* ========================= Initial Dashboard Fetch ========================= */

useEffect(() => {
  void fetchDashboard().catch(() => undefined);
}, [fetchDashboard]);


  /* =========================================================
     REFRESH COMPLETE DASHBOARD
  ========================================================= */

  const refreshDashboard = useCallback(
    async (
      params: DashboardQuery = {}
    ): Promise<DashboardData> => {
      setIsRefreshing(true);
      setError(null);

      try {
        const result = await refreshDashboardService({
          period,
          ...params,
        });

        if (!result) {
          throw new Error("Unable to refresh dashboard.");
        }

        setDashboard(result);

        setStats(result.stats);
        setSalesOverview(result.salesOverview);

        setRecentOrders(
          Array.isArray(result.recentOrders)
            ? result.recentOrders
            : []
        );

        setTopProducts(
          Array.isArray(result.topProducts)
            ? result.topProducts
            : []
        );

        setRecentReviews(
          Array.isArray(result.recentReviews)
            ? result.recentReviews
            : []
        );

        if (result.salesOverview?.period) {
          setPeriod(result.salesOverview.period);
        }

        toast.success("Dashboard refreshed successfully.");

        return result;
      } catch (err: unknown) {
        const message = getDashboardErrorMessage(
          err,
          "Unable to refresh dashboard."
        );

        setError(message);
        toast.error(message);

        throw err;
      } finally {
        setIsRefreshing(false);
      }
    },
    [period]
  );

  /* =========================================================
     FETCH DASHBOARD STATS
  ========================================================= */

  const fetchDashboardStats = useCallback(
    async (): Promise<DashboardStats> => {
      setIsLoadingStats(true);
      setError(null);

      try {
        const result = await getDashboardStatsService();

        if (!result) {
          throw new Error("Unable to fetch dashboard statistics.");
        }

        setStats(result);

        return result;
      } catch (err: unknown) {
        const message = getDashboardErrorMessage(
          err,
          "Unable to fetch dashboard statistics."
        );

        setError(message);
        toast.error(message);

        throw err;
      } finally {
        setIsLoadingStats(false);
      }
    },
    []
  );

  /* =========================================================
     FETCH SALES OVERVIEW
  ========================================================= */

  const fetchSalesOverview = useCallback(
    async (
      selectedPeriod: DashboardPeriod
    ): Promise<SalesOverview> => {
      setIsLoadingSales(true);
      setError(null);

      try {
        const result = await getSalesOverviewService({
          period: selectedPeriod,
        });

        if (!result) {
          throw new Error("Unable to fetch sales overview.");
        }

        setSalesOverview(result);
        setPeriod(selectedPeriod);

        setDashboard((previous) =>
          previous
            ? {
                ...previous,
                salesOverview: result,
              }
            : previous
        );

        return result;
      } catch (err: unknown) {
        const message = getDashboardErrorMessage(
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
    []
  );

  /* =========================================================
     CHANGE SALES PERIOD
  ========================================================= */

  const changeSalesPeriod = useCallback(
    async (selectedPeriod: DashboardPeriod) => {
      if (selectedPeriod === period) return;

      return await fetchSalesOverview(selectedPeriod);
    },
    [period, fetchSalesOverview]
  );

  /* =========================================================
     FETCH RECENT ORDERS
  ========================================================= */

  const fetchRecentOrders = useCallback(
    async (
      params: DashboardListQuery = {}
    ): Promise<DashboardRecentOrder[]> => {
      setIsLoadingRecentOrders(true);
      setError(null);

      try {
        const result = await getRecentOrdersService(params);

        if (!Array.isArray(result)) {
          throw new Error("Unable to fetch recent orders.");
        }

        setRecentOrders(result);

        setDashboard((previous) =>
          previous
            ? {
                ...previous,
                recentOrders: result,
              }
            : previous
        );

        return result;
      } catch (err: unknown) {
        const message = getDashboardErrorMessage(
          err,
          "Unable to fetch recent orders."
        );

        setError(message);
        toast.error(message);

        throw err;
      } finally {
        setIsLoadingRecentOrders(false);
      }
    },
    []
  );

  /* =========================================================
     FETCH TOP PRODUCTS
  ========================================================= */

  const fetchTopProducts = useCallback(
    async (
      params: DashboardListQuery = {}
    ): Promise<DashboardTopProduct[]> => {
      setIsLoadingTopProducts(true);
      setError(null);

      try {
        const result = await getTopProductsService(params);

        if (!Array.isArray(result)) {
          throw new Error("Unable to fetch top products.");
        }

        setTopProducts(result);

        setDashboard((previous) =>
          previous
            ? {
                ...previous,
                topProducts: result,
              }
            : previous
        );

        return result;
      } catch (err: unknown) {
        const message = getDashboardErrorMessage(
          err,
          "Unable to fetch top products."
        );

        setError(message);
        toast.error(message);

        throw err;
      } finally {
        setIsLoadingTopProducts(false);
      }
    },
    []
  );

  /* =========================================================
     FETCH RECENT REVIEWS
  ========================================================= */

  const fetchRecentReviews = useCallback(
    async (
      params: DashboardListQuery = {}
    ): Promise<DashboardRecentReview[]> => {
      setIsLoadingRecentReviews(true);
      setError(null);

      try {
        const result = await getRecentReviewsService(params);

        if (!Array.isArray(result)) {
          throw new Error("Unable to fetch recent reviews.");
        }

        setRecentReviews(result);

        setDashboard((previous) =>
          previous
            ? {
                ...previous,
                recentReviews: result,
              }
            : previous
        );

        return result;
      } catch (err: unknown) {
        const message = getDashboardErrorMessage(
          err,
          "Unable to fetch recent reviews."
        );

        setError(message);
        toast.error(message);

        throw err;
      } finally {
        setIsLoadingRecentReviews(false);
      }
    },
    []
  );

  /* =========================================================
     REFRESH HELPERS
  ========================================================= */

  const refreshDashboardStats = useCallback(async () => {
    return await fetchDashboardStats();
  }, [fetchDashboardStats]);

  const refreshSalesOverview = useCallback(
    async (selectedPeriod: DashboardPeriod = period) => {
      return await fetchSalesOverview(selectedPeriod);
    },
    [period, fetchSalesOverview]
  );

  const refreshRecentOrders = useCallback(
    async (params: DashboardListQuery = {}) => {
      return await fetchRecentOrders(params);
    },
    [fetchRecentOrders]
  );

  const refreshTopProducts = useCallback(
    async (params: DashboardListQuery = {}) => {
      return await fetchTopProducts(params);
    },
    [fetchTopProducts]
  );

  const refreshRecentReviews = useCallback(
    async (params: DashboardListQuery = {}) => {
      return await fetchRecentReviews(params);
    },
    [fetchRecentReviews]
  );

  /* =========================================================
     CLEAR HELPERS
  ========================================================= */

  const clearDashboard = useCallback(() => {
    setDashboard(null);
    setStats(null);
    setSalesOverview(null);

    setRecentOrders([]);
    setTopProducts([]);
    setRecentReviews([]);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /* =========================================================
     RETURN
  ========================================================= */

  return {
    /* Dashboard data */

    dashboard,
    stats,
    salesOverview,
    recentOrders,
    topProducts,
    recentReviews,

    /* Period */

    period,
    setPeriod,

    /* Loading states */

    isLoading,
    isRefreshing,
    isLoadingStats,
    isLoadingSales,
    isLoadingRecentOrders,
    isLoadingTopProducts,
    isLoadingRecentReviews,

    /* Error */

    error,

    /* Fetch functions */

    fetchDashboard,
    fetchDashboardStats,
    fetchSalesOverview,
    fetchRecentOrders,
    fetchTopProducts,
    fetchRecentReviews,

    /* Period change */

    changeSalesPeriod,

    /* Refresh functions */

    refreshDashboard,
    refreshDashboardStats,
    refreshSalesOverview,
    refreshRecentOrders,
    refreshTopProducts,
    refreshRecentReviews,

    /* Clear functions */

    clearDashboard,
    clearError,
  };
}
