
"use client";

import { useState, useCallback } from "react";
import axios from "axios";
import { toast } from "sonner";

import {
  getReviewsService,
  getReviewDetailsService,
  getReviewStatusCountsService,
  approveReviewService,
  hideReviewService,
  deleteReviewService,
} from "@/src/services/admin/review.service";

import type {
  AdminReview,
  ReviewFilters,
  ReviewListResult,
  ReviewStatusCounts,
} from "@/src/types/admin/review.types";

/* =========================================================
   ERROR MESSAGE HELPER
========================================================= */

const getReviewErrorMessage = (
  err: unknown,
  fallback: string
): string => {
  if (axios.isAxiosError(err)) {
    const status = err.response?.status;
    const serverMessage = err.response?.data?.message;

    if (status === 400) {
      return serverMessage || "Invalid review details.";
    }

    if (status === 401) {
      return serverMessage || "Please log in again.";
    }

    if (status === 403) {
      return (
        serverMessage ||
        "You do not have permission to manage reviews."
      );
    }

    if (status === 404) {
      return serverMessage || "Review not found.";
    }

    if (status === 409) {
      return (
        serverMessage ||
        "This review cannot be updated in its current state."
      );
    }

    if (status === 422) {
      return serverMessage || "Please check the submitted details.";
    }

    if (status === 429) {
      return serverMessage || "Too many requests. Please try again later.";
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

export default function useReview() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [selectedReview, setSelectedReview] =
    useState<AdminReview | null>(null);

  const [statusCounts, setStatusCounts] =
    useState<ReviewStatusCounts>({
      ALL: 0,
      PENDING: 0,
      APPROVED: 0,
      HIDDEN: 0,
    });

  const [pagination, setPagination] = useState({
    count: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isFetchingDetails, setIsFetchingDetails] = useState(false);
  const [isFetchingCounts, setIsFetchingCounts] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [isHiding, setIsHiding] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const [error, setError] = useState<string | null>(null);

  /* =========================================================
     FETCH REVIEWS
  ========================================================= */

  const fetchReviews = useCallback(
    async (params: ReviewFilters = {}): Promise<ReviewListResult> => {
      setIsLoading(true);
      setError(null);

      try {
        const result = await getReviewsService(params);

        if (!result || !Array.isArray(result.rows)) {
          throw new Error("Unable to fetch reviews.");
        }

        setReviews(result.rows);

        const total = Number(
          result.count ?? result.rows.length
        );

        const page = Number(
          result.page ?? params.page ?? 1
        );

        const limit = Math.max(
          1,
          Number(result.limit ?? params.limit ?? pagination.limit)
        );

        const safeTotal = Number.isFinite(total)
          ? total
          : result.rows.length;

        const safePage =
          Number.isFinite(page) && page > 0 ? page : 1;

        setPagination({
          count: safeTotal,
          page: safePage,
          limit,
          totalPages: Number(
            result.totalPages ??
              Math.ceil(safeTotal / limit)
          ),
        });

        return result;
      } catch (err: unknown) {
        const message = getReviewErrorMessage(
          err,
          "Unable to fetch reviews."
        );

        setError(message);
        toast.error(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [pagination.limit]
  );

  /* =========================================================
     FETCH REVIEW DETAILS
  ========================================================= */

  const fetchReviewDetails = useCallback(
    async (uuid: string) => {
      if (!uuid) {
        const message = "Review ID is required.";
        setError(message);
        toast.error(message);
        throw new Error(message);
      }

      setIsFetchingDetails(true);
      setError(null);

      try {
        const review = await getReviewDetailsService(uuid);

        if (!review) {
          throw new Error("Unable to fetch review details.");
        }

        setSelectedReview(review);

        setReviews((previous) =>
          previous.map((item) =>
            item.uuid === uuid ? review : item
          )
        );

        return review;
      } catch (err: unknown) {
        const message = getReviewErrorMessage(
          err,
          "Unable to fetch review details."
        );

        setError(message);
        toast.error(message);
        throw err;
      } finally {
        setIsFetchingDetails(false);
      }
    },
    []
  );

  /* =========================================================
     FETCH REVIEW STATUS COUNTS
  ========================================================= */

  const fetchReviewStatusCounts = useCallback(async () => {
    setIsFetchingCounts(true);
    setError(null);

    try {
      const counts = await getReviewStatusCountsService();

      if (!counts) {
        throw new Error("Unable to fetch review status counts.");
      }

      setStatusCounts({
        ALL: Number(counts.ALL ?? 0),
        PENDING: Number(counts.PENDING ?? 0),
        APPROVED: Number(counts.APPROVED ?? 0),
        HIDDEN: Number(counts.HIDDEN ?? 0),
      });

      return counts;
    } catch (err: unknown) {
      const message = getReviewErrorMessage(
        err,
        "Unable to fetch review status counts."
      );

      setError(message);
      toast.error(message);
      throw err;
    } finally {
      setIsFetchingCounts(false);
    }
  }, []);

  /* =========================================================
     APPROVE REVIEW
  ========================================================= */

  const approveReview = useCallback(async (uuid: string) => {
    if (!uuid) {
      const message = "Review ID is required.";
      setError(message);
      toast.error(message);
      throw new Error(message);
    }

    setIsApproving(true);
    setError(null);

    try {
      const response = await approveReviewService(uuid);

      if (!response.success || !response.data) {
        throw new Error(
          response.message || "Unable to approve review."
        );
      }

      const updatedReview = response.data;

      setReviews((previous) =>
        previous.map((review) =>
          review.uuid === uuid ? updatedReview : review
        )
      );

      setSelectedReview((previous) =>
        previous?.uuid === uuid ? updatedReview : previous
      );

      toast.success(
        response.message || "Review approved successfully."
      );

      return updatedReview;
    } catch (err: unknown) {
      const message = getReviewErrorMessage(
        err,
        "Unable to approve review."
      );

      setError(message);
      toast.error(message);
      throw err;
    } finally {
      setIsApproving(false);
    }
  }, []);

  /* =========================================================
     HIDE REVIEW
  ========================================================= */

  const hideReview = useCallback(async (uuid: string) => {
    if (!uuid) {
      const message = "Review ID is required.";
      setError(message);
      toast.error(message);
      throw new Error(message);
    }

    setIsHiding(true);
    setError(null);

    try {
      const response = await hideReviewService(uuid);

      if (!response.success || !response.data) {
        throw new Error(
          response.message || "Unable to hide review."
        );
      }

      const updatedReview = response.data;

      setReviews((previous) =>
        previous.map((review) =>
          review.uuid === uuid ? updatedReview : review
        )
      );

      setSelectedReview((previous) =>
        previous?.uuid === uuid ? updatedReview : previous
      );

      toast.success(
        response.message || "Review hidden successfully."
      );

      return updatedReview;
    } catch (err: unknown) {
      const message = getReviewErrorMessage(
        err,
        "Unable to hide review."
      );

      setError(message);
      toast.error(message);
      throw err;
    } finally {
      setIsHiding(false);
    }
  }, []);

  /* =========================================================
     DELETE REVIEW
  ========================================================= */

  const deleteReview = useCallback(async (uuid: string) => {
    if (!uuid) {
      const message = "Review ID is required.";
      setError(message);
      toast.error(message);
      throw new Error(message);
    }

    setIsDeleting(true);
    setError(null);

    try {
      const response = await deleteReviewService(uuid);

      if (!response.success || !response.data) {
        throw new Error(
          response.message || "Unable to delete review."
        );
      }

      setReviews((previous) =>
        previous.filter((review) => review.uuid !== uuid)
      );

      setSelectedReview((previous) =>
        previous?.uuid === uuid ? null : previous
      );

      toast.success(
        response.message || "Review deleted successfully."
      );

      return response.data;
    } catch (err: unknown) {
      const message = getReviewErrorMessage(
        err,
        "Unable to delete review."
      );

      setError(message);
      toast.error(message);
      throw err;
    } finally {
      setIsDeleting(false);
    }
  }, []);

  /* =========================================================
     REFRESH REVIEW DETAILS
  ========================================================= */

  const refreshReviewDetails = useCallback(
    async (uuid: string) => {
      return await fetchReviewDetails(uuid);
    },
    [fetchReviewDetails]
  );

  /* =========================================================
     CLEAR HELPERS
  ========================================================= */

  const clearSelectedReview = useCallback(() => {
    setSelectedReview(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /* =========================================================
     RETURN
  ========================================================= */

  return {
    reviews,
    selectedReview,
    statusCounts,
    pagination,

    isLoading,
    isFetchingDetails,
    isFetchingCounts,
    isApproving,
    isHiding,
    isDeleting,
    error,

    fetchReviews,
    fetchReviewDetails,
    fetchReviewStatusCounts,
    approveReview,
    hideReview,
    deleteReview,
    refreshReviewDetails,

    clearSelectedReview,
    clearError,
  };
}
