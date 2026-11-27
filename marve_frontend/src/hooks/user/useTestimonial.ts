
"use client";

import {
  useState,
  useCallback,
  useEffect,
} from "react";

import axios from "axios";
import { toast } from "sonner";

import {
  getTestimonialsService,
  getTestimonialByUuidService,
} from "@/src/services/user/testimonial.service";

import type {
  UserTestimonial,
} from "@/src/types/user/testimonial.types";

/* =========================================================
   TESTIMONIAL ERROR MESSAGE
========================================================= */

const getTestimonialErrorMessage = (
  err: unknown,
  fallback: string
): string => {
  if (axios.isAxiosError(err)) {
    const status = err.response?.status;
    const serverMessage = err.response?.data?.message;

    if (status === 404) {
      return serverMessage || "Testimonial not found.";
    }

    if (status === 400) {
      return serverMessage || "Invalid testimonial request.";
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
   USE TESTIMONIAL HOOK
========================================================= */

export default function useTestimonial() {
  const [testimonials, setTestimonials] = useState<
    UserTestimonial[]
  >([]);

  const [testimonial, setTestimonial] =
    useState<UserTestimonial | null>(null);

  const [isLoading, setIsLoading] = useState(false);

  const [isFetchingTestimonial, setIsFetchingTestimonial] =
    useState(false);

  const [error, setError] = useState<string | null>(null);

  /* =========================================================
     GET ALL ACTIVE TESTIMONIALS
  ========================================================= */

  const fetchTestimonials = useCallback(
    async (showErrorToast = false) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await getTestimonialsService();

        if (!response.success || !response.data) {
          throw new Error(
            response.message ||
              "Unable to fetch testimonials."
          );
        }

        setTestimonials(response.data);

        return response.data;
      } catch (err: unknown) {
        const message = getTestimonialErrorMessage(
          err,
          "Unable to fetch testimonials. Please try again."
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

  /* =========================================================
     GET ACTIVE TESTIMONIAL BY UUID
  ========================================================= */

  const fetchTestimonialByUuid = useCallback(
    async (uuid: string) => {
      setIsFetchingTestimonial(true);
      setError(null);
      setTestimonial(null);

      try {
        const response =
          await getTestimonialByUuidService(uuid);

        if (!response.success || !response.data) {
          throw new Error(
            response.message ||
              "Unable to fetch testimonial."
          );
        }

        setTestimonial(response.data);

        return response.data;
      } catch (err: unknown) {
        const message = getTestimonialErrorMessage(
          err,
          "Unable to fetch testimonial. Please try again."
        );

        setError(message);

        return null;
      } finally {
        setIsFetchingTestimonial(false);
      }
    },
    []
  );

  /* =========================================================
     REFRESH TESTIMONIALS
  ========================================================= */

  const refreshTestimonials = useCallback(async () => {
    return await fetchTestimonials(true);
  }, [fetchTestimonials]);

  /* =========================================================
     INITIAL TESTIMONIALS FETCH
  ========================================================= */

  useEffect(() => {
    void fetchTestimonials();
  }, [fetchTestimonials]);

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
    testimonial,

    isLoading,
    isFetchingTestimonial,

    error,

    fetchTestimonials,
    fetchTestimonialByUuid,

    refreshTestimonials,
    clearError,
  };
}
