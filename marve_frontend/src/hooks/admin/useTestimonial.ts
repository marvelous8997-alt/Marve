
"use client";

import { useState, useCallback } from "react";
import { ZodError } from "zod";
import { toast } from "sonner";
import axios from "axios";

import {
  createTestimonialService,
  getTestimonialsService,
  getTestimonialDetailsService,
  updateTestimonialService,
  updateTestimonialStatusService,
  updateTestimonialFeaturedService,
  deleteTestimonialService,
} from "@/src/services/admin/testimonial.service";

import type {
  Testimonial,
  TestimonialFilters,
} from "@/src/types/admin/testimonial.types";

import type {
  CreateTestimonialFormValues,
  UpdateTestimonialFormValues,
  UpdateTestimonialStatusFormValues,
  UpdateTestimonialFeaturedFormValues,
} from "@/src/validations/admin/testimonial.validation";

/* =========================================================
   TESTIMONIAL ERROR HANDLER
========================================================= */

const getTestimonialErrorMessage = (
  err: unknown,
  fallback: string
): string => {
  if (err instanceof ZodError) {
    return (
      err.issues[0]?.message ||
      "Please check your testimonial details."
    );
  }

  if (axios.isAxiosError(err)) {
    const status = err.response?.status;
    const serverMessage = err.response?.data?.message;

    if (status === 400) {
      return serverMessage || "Invalid testimonial details or image.";
    }

    if (status === 401) {
      return serverMessage || "Please log in again.";
    }

    if (status === 403) {
      return (
        serverMessage ||
        "You do not have permission to manage testimonials."
      );
    }

    if (status === 404) {
      return serverMessage || "Testimonial not found.";
    }

    if (status === 409) {
      return serverMessage || "A testimonial with these details already exists.";
    }

    if (status === 413) {
      return serverMessage || "The uploaded image exceeds the allowed size.";
    }

    if (status === 422) {
      return serverMessage || "Please check your testimonial details.";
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
   TESTIMONIAL HOOK
========================================================= */

export default function useTestimonial() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);

  const [selectedTestimonial, setSelectedTestimonial] =
    useState<Testimonial | null>(null);

  const [pagination, setPagination] = useState({
    count: 0,
    page: 1,
    limit: 8,
    totalPages: 0,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isUpdatingFeatured, setIsUpdatingFeatured] = useState(false);

  const [error, setError] = useState<string | null>(null);

  /* =========================================================
     FETCH TESTIMONIALS
  ========================================================= */

  const fetchTestimonials = useCallback(
    async (params: TestimonialFilters = {}) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await getTestimonialsService(params);

        if (!response.success || !response.data) {
          throw new Error(
            response.message || "Unable to fetch testimonials."
          );
        }

        const result = response.data;

        type TestimonialListData = {
          rows?: Testimonial[];
          testimonials?: Testimonial[];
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

        const resultObject: TestimonialListData | null =
          Array.isArray(result)
            ? null
            : (result as unknown as TestimonialListData);

        const rows: Testimonial[] = Array.isArray(result)
          ? result
          : Array.isArray(resultObject?.rows)
            ? resultObject.rows
            : Array.isArray(resultObject?.testimonials)
              ? resultObject.testimonials
              : [];

        setTestimonials(rows);

        if (resultObject) {
          const meta = resultObject.pagination ?? resultObject;

          const total = Number(
            meta.total ??
              meta.count ??
              resultObject.count ??
              rows.length
          );

          const page = Number(
            meta.page ?? params.page ?? 1
          );

          const limit = Number(
            meta.limit ?? params.limit ?? 8
          );

          const safeLimit = Math.max(
            Number.isFinite(limit) ? limit : 8,
            1
          );

          setPagination({
            count: Number.isFinite(total) ? total : rows.length,
            page: Number.isFinite(page) && page > 0 ? page : 1,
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
        const message = getTestimonialErrorMessage(
          err,
          "Unable to fetch testimonials."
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
     FETCH TESTIMONIAL DETAILS
  ========================================================= */

  const fetchTestimonialDetails = useCallback(
    async (uuid: string) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await getTestimonialDetailsService(uuid);

        if (!response.success || !response.data) {
          throw new Error(
            response.message || "Unable to fetch testimonial details."
          );
        }

        setSelectedTestimonial(response.data);

        return response.data;
      } catch (err: unknown) {
        const message = getTestimonialErrorMessage(
          err,
          "Unable to fetch testimonial details."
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

  /* =========================================================
     CREATE TESTIMONIAL
  ========================================================= */

  const createTestimonial = useCallback(
    async (values: CreateTestimonialFormValues) => {
      setIsSubmitting(true);
      setError(null);

      try {
        const response = await createTestimonialService(values);

        if (!response.success || !response.data) {
          throw new Error(
            response.message || "Unable to create testimonial."
          );
        }

        const createdTestimonial = response.data;

        setTestimonials((previous) => [
          createdTestimonial,
          ...(Array.isArray(previous) ? previous : []),
        ]);

        setPagination((previous) => ({
          ...previous,
          count: previous.count + 1,
        }));

        toast.success(
          response.message || "Testimonial created successfully."
        );

        return createdTestimonial;
      } catch (err: unknown) {
        const message = getTestimonialErrorMessage(
          err,
          "Unable to create testimonial."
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
     UPDATE TESTIMONIAL
  ========================================================= */

  const updateTestimonial = useCallback(
    async (uuid: string, values: UpdateTestimonialFormValues) => {
      setIsSubmitting(true);
      setError(null);

      try {
        const response = await updateTestimonialService(uuid, values);

        if (!response.success || !response.data) {
          throw new Error(
            response.message || "Unable to update testimonial."
          );
        }

        const updatedTestimonial = response.data;

        setTestimonials((previous) =>
          previous.map((testimonial) =>
            testimonial.uuid === uuid
              ? updatedTestimonial
              : testimonial
          )
        );

        setSelectedTestimonial((previous) =>
          previous?.uuid === uuid
            ? updatedTestimonial
            : previous
        );

        toast.success(
          response.message || "Testimonial updated successfully."
        );

        return updatedTestimonial;
      } catch (err: unknown) {
        const message = getTestimonialErrorMessage(
          err,
          "Unable to update testimonial."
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
     UPDATE TESTIMONIAL STATUS
  ========================================================= */

  const updateTestimonialStatus = useCallback(
    async (
      uuid: string,
      values: UpdateTestimonialStatusFormValues
    ) => {
      setIsUpdatingStatus(true);
      setError(null);

      try {
        const response = await updateTestimonialStatusService(
          uuid,
          values
        );

        if (!response.success || !response.data) {
          throw new Error(
            response.message ||
              "Unable to update testimonial status."
          );
        }

        const updatedTestimonial = response.data;

        setTestimonials((previous) =>
          previous.map((testimonial) =>
            testimonial.uuid === uuid
              ? updatedTestimonial
              : testimonial
          )
        );

        setSelectedTestimonial((previous) =>
          previous?.uuid === uuid
            ? updatedTestimonial
            : previous
        );

        toast.success(
          response.message ||
            "Testimonial status updated successfully."
        );

        return updatedTestimonial;
      } catch (err: unknown) {
        const message = getTestimonialErrorMessage(
          err,
          "Unable to update testimonial status."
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
     UPDATE TESTIMONIAL FEATURED STATUS
  ========================================================= */

  const updateTestimonialFeatured = useCallback(
    async (
      uuid: string,
      values: UpdateTestimonialFeaturedFormValues
    ) => {
      setIsUpdatingFeatured(true);
      setError(null);

      try {
        const response = await updateTestimonialFeaturedService(
          uuid,
          values
        );

        if (!response.success || !response.data) {
          throw new Error(
            response.message ||
              "Unable to update testimonial featured status."
          );
        }

        const updatedTestimonial = response.data;

        setTestimonials((previous) =>
          previous.map((testimonial) =>
            testimonial.uuid === uuid
              ? updatedTestimonial
              : testimonial
          )
        );

        setSelectedTestimonial((previous) =>
          previous?.uuid === uuid
            ? updatedTestimonial
            : previous
        );

        toast.success(
          response.message ||
            "Testimonial featured status updated successfully."
        );

        return updatedTestimonial;
      } catch (err: unknown) {
        const message = getTestimonialErrorMessage(
          err,
          "Unable to update testimonial featured status."
        );

        setError(message);
        toast.error(message);
        throw err;
      } finally {
        setIsUpdatingFeatured(false);
      }
    },
    []
  );

  /* =========================================================
     DELETE TESTIMONIAL
  ========================================================= */

  const deleteTestimonial = useCallback(async (uuid: string) => {
    setIsDeleting(true);
    setError(null);

    try {
      const response = await deleteTestimonialService(uuid);

      if (!response.success) {
        throw new Error(
          response.message || "Unable to delete testimonial."
        );
      }

      setTestimonials((previous) =>
        previous.filter(
          (testimonial) => testimonial.uuid !== uuid
        )
      );

      setSelectedTestimonial((previous) =>
        previous?.uuid === uuid ? null : previous
      );

      setPagination((previous) => ({
        ...previous,
        count: Math.max(0, previous.count - 1),
      }));

      toast.success(
        response.message || "Testimonial deleted successfully."
      );

      return response;
    } catch (err: unknown) {
      const message = getTestimonialErrorMessage(
        err,
        "Unable to delete testimonial."
      );

      setError(message);
      toast.error(message);
      throw err;
    } finally {
      setIsDeleting(false);
    }
  }, []);

  /* =========================================================
     CLEAR SELECTED TESTIMONIAL
  ========================================================= */

  const clearSelectedTestimonial = useCallback(() => {
    setSelectedTestimonial(null);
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
    testimonials,
    selectedTestimonial,
    pagination,

    isLoading,
    isSubmitting,
    isDeleting,
    isUpdatingStatus,
    isUpdatingFeatured,
    error,

    fetchTestimonials,
    fetchTestimonialDetails,
    createTestimonial,
    updateTestimonial,
    updateTestimonialStatus,
    updateTestimonialFeatured,
    deleteTestimonial,

    clearSelectedTestimonial,
    clearError,
  };
}
