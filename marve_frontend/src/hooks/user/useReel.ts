
"use client";

import {
  useState,
  useCallback,
  useEffect,
} from "react";

import axios from "axios";
import { toast } from "sonner";

import {
  getReelsService,
  getAllReelsService,
  getReelByUuidService,
} from "@/src/services/user/reel.service";

import type {
  UserReel,
  GetReelsParams,
  ReelPagination,
} from "@/src/types/user/reel.types";

/* =========================
   Error Message Handler
========================= */

const getReelErrorMessage = (
  err: unknown,
  fallback: string
): string => {
  if (axios.isAxiosError(err)) {
    const status = err.response?.status;
    const serverMessage = err.response?.data?.message;

    if (status === 404) {
      return serverMessage || "Reel not found.";
    }

    if (status === 400) {
      return serverMessage || "Invalid reel request.";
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

/* =========================
   Custom Reel Hook
========================= */

export default function useReel() {
  const [reels, setReels] = useState<UserReel[]>([]);

  const [allReels, setAllReels] = useState<UserReel[]>([]);

  const [reel, setReel] = useState<UserReel | null>(null);

  const [pagination, setPagination] =
    useState<ReelPagination>({
      total: 0,
      page: 1,
      limit: 10,
      totalPages: 0,
    });

  const [isLoading, setIsLoading] = useState(false);

  const [isFetchingReel, setIsFetchingReel] =
    useState(false);

  const [isFetchingAll, setIsFetchingAll] =
    useState(false);

  const [error, setError] = useState<string | null>(null);

  /* =========================
     Get Active Reels
     With Pagination
  ========================= */

  const fetchReels = useCallback(
    async (
      params?: GetReelsParams,
      showErrorToast = false
    ) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await getReelsService(params);

        if (
          !response.success ||
          !response.data ||
          !Array.isArray(response.data.reels)
        ) {
          throw new Error(
            response.message || "Unable to fetch reels."
          );
        }

        const reelList = response.data.reels;

        setReels(reelList);
        setPagination(response.data.pagination);

        return reelList;
      } catch (err: unknown) {
        const message = getReelErrorMessage(
          err,
          "Unable to fetch reels. Please try again."
        );

        setError(message);

        if (showErrorToast) {
          toast.error(message);
        }

        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  /* =========================
     Get All Active Reels
     Without Pagination
  ========================= */

  const fetchAllReels = useCallback(
    async (
      params?: Pick<
        GetReelsParams,
        "search" | "productId"
      >
    ) => {
      setIsFetchingAll(true);
      setError(null);

      try {
        const response = await getAllReelsService(params);

        if (
          !response.success ||
          !response.data ||
          !Array.isArray(response.data.reels)
        ) {
          throw new Error(
            response.message || "Unable to fetch all reels."
          );
        }

        const reelList = response.data.reels;

        setAllReels(reelList);

        return reelList;
      } catch (err: unknown) {
        const message = getReelErrorMessage(
          err,
          "Unable to fetch all reels. Please try again."
        );

        setError(message);

        return null;
      } finally {
        setIsFetchingAll(false);
      }
    },
    []
  );

  /* =========================
     Get Active Reel By UUID
  ========================= */

  const fetchReelByUuid = useCallback(
    async (uuid: string) => {
      setIsFetchingReel(true);
      setError(null);
      setReel(null);

      try {
        const response = await getReelByUuidService(uuid);

        if (!response.success || !response.data) {
          throw new Error(
            response.message || "Unable to fetch reel."
          );
        }

        setReel(response.data);

        return response.data;
      } catch (err: unknown) {
        const message = getReelErrorMessage(
          err,
          "Unable to fetch reel details. Please try again."
        );

        setError(message);

        return null;
      } finally {
        setIsFetchingReel(false);
      }
    },
    []
  );

  /* =========================
     Refresh Reels
  ========================= */

  const refreshReels = useCallback(
    async (params?: GetReelsParams) => {
      return await fetchReels(params, true);
    },
    [fetchReels]
  );

  /* =========================
     Initial Reels Fetch
  ========================= */

  useEffect(() => {
    void fetchReels();
  }, [fetchReels]);

  /* =========================
     Clear Error
  ========================= */

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /* =========================
     Return
  ========================= */

  return {
    reels,
    allReels,
    reel,
    pagination,

    isLoading,
    isFetchingReel,
    isFetchingAll,

    error,

    fetchReels,
    fetchAllReels,
    fetchReelByUuid,

    refreshReels,
    clearError,
  };
}
