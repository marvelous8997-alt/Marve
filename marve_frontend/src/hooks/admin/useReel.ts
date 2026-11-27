
"use client";

import { useState, useCallback } from "react";
import { ZodError } from "zod";
import { toast } from "sonner";
import axios from "axios";

import {
  createReelService,
  getReelsService,
  getReelDetailsService,
  updateReelService,
  updateReelStatusService,
  deleteReelService,
} from "@/src/services/admin/reel.service";

import type {
  Reel,
  ReelFilters,
} from "@/src/types/admin/reel.types";

import type {
  CreateReelFormValues,
  UpdateReelFormValues,
  UpdateReelStatusFormValues,
} from "@/src/validations/admin/reel.validation";

/* =========================================================
   REEL ERROR MESSAGE
========================================================= */

const getReelErrorMessage = (
  err: unknown,
  fallback: string
): string => {
  if (err instanceof ZodError) {
    return (
      err.issues[0]?.message ||
      "Please check your reel details."
    );
  }

  if (axios.isAxiosError(err)) {
    const status = err.response?.status;
    const serverMessage = err.response?.data?.message;

    if (status === 400) {
      return serverMessage || "Invalid reel details or media.";
    }

    if (status === 401) {
      return serverMessage || "Please log in again.";
    }

    if (status === 403) {
      return (
        serverMessage ||
        "You do not have permission to manage reels."
      );
    }

    if (status === 404) {
      return serverMessage || "Reel not found.";
    }

    if (status === 409) {
      return (
        serverMessage ||
        "A reel with these details already exists."
      );
    }

    if (status === 413) {
      return (
        serverMessage ||
        "An uploaded file exceeds the allowed size."
      );
    }

    if (status === 422) {
      return serverMessage || "Please check your reel details.";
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
   REEL HOOK
========================================================= */

export default function useReel() {
  const [reels, setReels] = useState<Reel[]>([]);
  const [selectedReel, setSelectedReel] = useState<Reel | null>(
    null
  );

  const [pagination, setPagination] = useState({
    count: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const [error, setError] = useState<string | null>(null);

  /* =========================================================
     FETCH REELS
  ========================================================= */

  const fetchReels = useCallback(
    async (params: ReelFilters = {}) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await getReelsService(params);

        if (!response.success || !response.data) {
          throw new Error(
            response.message || "Unable to fetch reels."
          );
        }

        const result = response.data;

        type ReelListData = {
          rows?: Reel[];
          reels?: Reel[];
          count?: number;
          total?: number;
          page?: number;
          limit?: number;
          totalPages?: number;
          pagination?: {
            total?: number;
            count?: number;
            page?: number;
            limit?: number;
            totalPages?: number;
          };
        };

        const resultObject: ReelListData | null =
          Array.isArray(result)
            ? null
            : (result as unknown as ReelListData);

        const rows: Reel[] = Array.isArray(result)
          ? result
          : Array.isArray(resultObject?.rows)
            ? resultObject.rows
            : Array.isArray(resultObject?.reels)
              ? resultObject.reels
              : [];

        setReels(rows);

        if (resultObject) {
          const meta = resultObject.pagination ?? resultObject;

          const total = Number(
            meta.total ??
              meta.count ??
              resultObject.count ??
              rows.length
          );

          const page = Number(
            meta.page ?? params.page ?? pagination.page
          );

          const limit = Number(
            meta.limit ?? params.limit ?? pagination.limit
          );

          const safeLimit = Math.max(
            Number.isFinite(limit) ? limit : 10,
            1
          );

          setPagination({
            count: Number.isFinite(total) ? total : rows.length,
            page:
              Number.isFinite(page) && page > 0 ? page : 1,
            limit: safeLimit,
            totalPages: Number(
              meta.totalPages ??
                Math.ceil(
                  (Number.isFinite(total) ? total : rows.length) /
                    safeLimit
                )
            ),
          });
        } else {
          setPagination((previous) => ({
            ...previous,
            count: rows.length,
            totalPages: Math.ceil(
              rows.length / Math.max(previous.limit, 1)
            ),
          }));
        }

        return result;
      } catch (err: unknown) {
        const message = getReelErrorMessage(
          err,
          "Unable to fetch reels."
        );

        setError(message);
        toast.error(message);

        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [pagination.page, pagination.limit]
  );

  /* =========================================================
     FETCH REEL DETAILS
  ========================================================= */

  const fetchReelDetails = useCallback(async (uuid: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await getReelDetailsService(uuid);

      if (!response.success || !response.data) {
        throw new Error(
          response.message || "Unable to fetch reel details."
        );
      }

      setSelectedReel(response.data);

      return response.data;
    } catch (err: unknown) {
      const message = getReelErrorMessage(
        err,
        "Unable to fetch reel details."
      );

      setError(message);
      toast.error(message);

      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /* =========================================================
     CREATE REEL
  ========================================================= */

  const createReel = useCallback(
    async (values: CreateReelFormValues) => {
      setIsSubmitting(true);
      setError(null);

      try {
        const response = await createReelService(values);

        if (!response.success || !response.data) {
          throw new Error(
            response.message || "Unable to create reel."
          );
        }

        const createdReel = response.data;

        setReels((previous) => [
          createdReel,
          ...(Array.isArray(previous) ? previous : []),
        ]);

        setPagination((previous) => ({
          ...previous,
          count: previous.count + 1,
        }));

        toast.success(
          response.message || "Reel created successfully."
        );

        return createdReel;
      } catch (err: unknown) {
        const message = getReelErrorMessage(
          err,
          "Unable to create reel."
        );

        setError(message);
        toast.error(message);

        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    []
  );

  /* =========================================================
     UPDATE REEL
  ========================================================= */

  const updateReel = useCallback(
    async (uuid: string, values: UpdateReelFormValues) => {
      setIsSubmitting(true);
      setError(null);

      try {
        const response = await updateReelService(uuid, values);

        if (!response.success || !response.data) {
          throw new Error(
            response.message || "Unable to update reel."
          );
        }

        const updatedReel = response.data;

        setReels((previous) =>
          previous.map((reel) =>
            reel.uuid === uuid ? updatedReel : reel
          )
        );

        setSelectedReel((previous) =>
          previous?.uuid === uuid ? updatedReel : previous
        );

        toast.success(
          response.message || "Reel updated successfully."
        );

        return updatedReel;
      } catch (err: unknown) {
        const message = getReelErrorMessage(
          err,
          "Unable to update reel."
        );

        setError(message);
        toast.error(message);

        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    []
  );

  /* =========================================================
     UPDATE REEL STATUS
  ========================================================= */

  const updateReelStatus = useCallback(
    async (
      uuid: string,
      values: UpdateReelStatusFormValues
    ) => {
      setIsUpdatingStatus(true);
      setError(null);

      try {
        const response = await updateReelStatusService(
          uuid,
          values
        );

        if (!response.success || !response.data) {
          throw new Error(
            response.message ||
              "Unable to update reel status."
          );
        }

        const updatedReel = response.data;

        setReels((previous) =>
          previous.map((reel) =>
            reel.uuid === uuid ? updatedReel : reel
          )
        );

        setSelectedReel((previous) =>
          previous?.uuid === uuid ? updatedReel : previous
        );

        toast.success(
          response.message ||
            "Reel status updated successfully."
        );

        return updatedReel;
      } catch (err: unknown) {
        const message = getReelErrorMessage(
          err,
          "Unable to update reel status."
        );

        setError(message);
        toast.error(message);

        throw err;
      } finally {
        setIsUpdatingStatus(false);
      }
    },
    []
  );

  /* =========================================================
     DELETE REEL
  ========================================================= */

  const deleteReel = useCallback(async (uuid: string) => {
    setIsDeleting(true);
    setError(null);

    try {
      const response = await deleteReelService(uuid);

      if (!response.success) {
        throw new Error(
          response.message || "Unable to delete reel."
        );
      }

      setReels((previous) =>
        previous.filter((reel) => reel.uuid !== uuid)
      );

      setSelectedReel((previous) =>
        previous?.uuid === uuid ? null : previous
      );

      setPagination((previous) => ({
        ...previous,
        count: Math.max(0, previous.count - 1),
      }));

      toast.success(
        response.message || "Reel deleted successfully."
      );

      return response;
    } catch (err: unknown) {
      const message = getReelErrorMessage(
        err,
        "Unable to delete reel."
      );

      setError(message);
      toast.error(message);

      throw err;
    } finally {
      setIsDeleting(false);
    }
  }, []);

  /* =========================================================
     CLEAR SELECTED REEL
  ========================================================= */

  const clearSelectedReel = useCallback(() => {
    setSelectedReel(null);
  }, []);

  /* =========================================================
     CLEAR ERROR
  ========================================================= */

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /* =========================================================
     RETURN
  ========================================================= */

  return {
    reels,
    selectedReel,
    pagination,

    isLoading,
    isSubmitting,
    isDeleting,
    isUpdatingStatus,
    error,

    fetchReels,
    fetchReelDetails,
    createReel,
    updateReel,
    updateReelStatus,
    deleteReel,

    clearSelectedReel,
    clearError,
  };
}
