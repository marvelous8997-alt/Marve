
"use client";

import {
  useState,
  useCallback,
} from "react";

import axios from "axios";
import { toast } from "sonner";

import {
  createReviewService,
  getUserReviewsService,
  getUserReviewService,
  getProductReviewsService,
  getProductReviewStatsService,
} from "@/src/services/user/review.service";

import type {
  UserReviewWithRelations,
  ProductReviewStats,
  GetUserReviewsParams,
  GetProductReviewsParams,
  ReviewPagination,
  CreateReviewPayload,
  ReviewMediaFiles,
} from "@/src/types/user/review.types";

/* =========================
   Error Message Handler
========================= */

const getReviewErrorMessage = (
  err: unknown,
  fallback: string
): string => {
  if (axios.isAxiosError(err)) {
    const status = err.response?.status;
    const serverMessage = err.response?.data?.message;

    if (status === 400) {
      return serverMessage || "Invalid review request.";
    }

    if (status === 401) {
      return serverMessage || "Please login to continue.";
    }

    if (status === 403) {
      return serverMessage || "You are not allowed to perform this action.";
    }

    if (status === 404) {
      return serverMessage || "Review or product not found.";
    }

    if (status === 409) {
      return serverMessage || "You have already submitted a review for this order item.";
    }

    if (status === 413) {
      return serverMessage || "Review media size is too large.";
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
   Custom Review Hook
========================= */

export default function useReview() {
  const [userReviews, setUserReviews] = useState<
    UserReviewWithRelations[]
  >([]);

  const [productReviews, setProductReviews] = useState<
    UserReviewWithRelations[]
  >([]);

  const [review, setReview] =
    useState<UserReviewWithRelations | null>(null);

  const [productReviewStats, setProductReviewStats] =
    useState<ProductReviewStats | null>(null);

  const [userReviewsPagination, setUserReviewsPagination] =
    useState<ReviewPagination | null>(null);

  const [productReviewsPagination, setProductReviewsPagination] =
    useState<ReviewPagination | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isFetchingUserReviews, setIsFetchingUserReviews] =
    useState(false);

  const [isFetchingReview, setIsFetchingReview] =
    useState(false);

  const [isFetchingProductReviews, setIsFetchingProductReviews] =
    useState(false);

  const [isFetchingProductStats, setIsFetchingProductStats] =
    useState(false);

  const [error, setError] = useState<string | null>(null);

  /* =========================
     Create Review
  ========================= */

  const submitReview = useCallback(
    async (
      payload: CreateReviewPayload,
      media?: ReviewMediaFiles
    ) => {
      setIsSubmitting(true);
      setError(null);

      try {
        const response = await createReviewService(
          payload,
          media
        );

        if (!response.success || !response.data) {
          throw new Error(
            response.message || "Unable to submit review."
          );
        }

        const createdReview = response.data;

        setReview(createdReview);

        setUserReviews((previousReviews) => {
          const alreadyExists = previousReviews.some(
            (item) => item.uuid === createdReview.uuid
          );

          if (alreadyExists) {
            return previousReviews;
          }

          return [createdReview, ...previousReviews];
        });

        toast.success(
          response.message || "Review submitted successfully."
        );

        return createdReview;
      } catch (err: unknown) {
        const message = getReviewErrorMessage(
          err,
          "Unable to submit review. Please try again."
        );

        setError(message);
        toast.error(message);

        return null;
      } finally {
        setIsSubmitting(false);
      }
    },
    []
  );

  /* =========================
     Get Logged-in User Reviews
  ========================= */

  const fetchUserReviews = useCallback(
    async (params?: GetUserReviewsParams) => {
      setIsFetchingUserReviews(true);
      setError(null);

      try {
        const response = await getUserReviewsService(params);

        if (
          !response.success ||
          !response.data ||
          !Array.isArray(response.data.reviews)
        ) {
          throw new Error(
            response.message || "Unable to fetch your reviews."
          );
        }

        const reviewList = response.data.reviews;

        setUserReviews(reviewList);
        setUserReviewsPagination(
          response.data.pagination
        );

        return reviewList;
      } catch (err: unknown) {
        const message = getReviewErrorMessage(
          err,
          "Unable to fetch your reviews. Please try again."
        );

        setError(message);

        return null;
      } finally {
        setIsFetchingUserReviews(false);
      }
    },
    []
  );

  /* =========================
     Get User Review By UUID
  ========================= */

  const fetchUserReview = useCallback(
    async (uuid: string) => {
      setIsFetchingReview(true);
      setError(null);
      setReview(null);

      try {
        const response = await getUserReviewService(uuid);

        if (!response.success || !response.data) {
          throw new Error(
            response.message || "Unable to fetch review."
          );
        }

        setReview(response.data);

        return response.data;
      } catch (err: unknown) {
        const message = getReviewErrorMessage(
          err,
          "Unable to fetch review details. Please try again."
        );

        setError(message);

        return null;
      } finally {
        setIsFetchingReview(false);
      }
    },
    []
  );

  /* =========================
     Get Approved Product Reviews
  ========================= */

  const fetchProductReviews = useCallback(
    async (
      productUuid: string,
      params?: GetProductReviewsParams
    ) => {
      setIsFetchingProductReviews(true);
      setError(null);

      try {
        const response = await getProductReviewsService(
          productUuid,
          params
        );

        if (
          !response.success ||
          !response.data ||
          !Array.isArray(response.data.reviews)
        ) {
          throw new Error(
            response.message ||
              "Unable to fetch product reviews."
          );
        }

        const reviewList = response.data.reviews;

        setProductReviews(reviewList);
        setProductReviewsPagination(
          response.data.pagination
        );

        return reviewList;
      } catch (err: unknown) {
        const message = getReviewErrorMessage(
          err,
          "Unable to fetch product reviews. Please try again."
        );

        setError(message);

        return null;
      } finally {
        setIsFetchingProductReviews(false);
      }
    },
    []
  );

  /* =========================
     Get Product Review Statistics
  ========================= */

  const fetchProductReviewStats = useCallback(
    async (productUuid: string) => {
      setIsFetchingProductStats(true);
      setError(null);

      try {
        const response =
          await getProductReviewStatsService(productUuid);

        if (!response.success || !response.data) {
          throw new Error(
            response.message ||
              "Unable to fetch product review statistics."
          );
        }

        setProductReviewStats(response.data);

        return response.data;
      } catch (err: unknown) {
        const message = getReviewErrorMessage(
          err,
          "Unable to fetch product review statistics. Please try again."
        );

        setError(message);

        return null;
      } finally {
        setIsFetchingProductStats(false);
      }
    },
    []
  );

  /* =========================
     Refresh User Reviews
  ========================= */

  const refreshUserReviews = useCallback(
    async (params?: GetUserReviewsParams) => {
      return await fetchUserReviews(params);
    },
    [fetchUserReviews]
  );

  /* =========================
     Clear Error
  ========================= */

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /* =========================
     Clear Review
  ========================= */

  const clearReview = useCallback(() => {
    setReview(null);
  }, []);

  /* =========================
     Return
  ========================= */

  return {
    userReviews,
    productReviews,
    review,
    productReviewStats,

    userReviewsPagination,
    productReviewsPagination,

    isSubmitting,
    isFetchingUserReviews,
    isFetchingReview,
    isFetchingProductReviews,
    isFetchingProductStats,

    error,

    submitReview,
    fetchUserReviews,
    fetchUserReview,
    fetchProductReviews,
    fetchProductReviewStats,

    refreshUserReviews,

    clearError,
    clearReview,
  };
}
