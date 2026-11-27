
import axiosInstance from "@/src/lib/axios";

import type {
  GetTestimonialsResponse,
  GetTestimonialByUuidResponse,
} from "@/src/types/user/testimonial.types";

/* =========================================================
   API ENDPOINTS
========================================================= */

export const API = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || "",

  TESTIMONIAL: {
    GET_ALL: "/user/testimonials",

    GET_BY_UUID: (uuid: string) =>
      `/user/testimonials/${uuid}`,
  },
};

/* =========================================================
   GET ALL ACTIVE TESTIMONIALS API
========================================================= */

export const getTestimonialsApi =
  async (): Promise<GetTestimonialsResponse> => {
    const response =
      await axiosInstance.get<GetTestimonialsResponse>(
        API.TESTIMONIAL.GET_ALL
      );

    return response.data;
  };

/* =========================================================
   GET ACTIVE TESTIMONIAL BY UUID API
========================================================= */

export const getTestimonialByUuidApi = async (
  uuid: string
): Promise<GetTestimonialByUuidResponse> => {
  const response =
    await axiosInstance.get<GetTestimonialByUuidResponse>(
      API.TESTIMONIAL.GET_BY_UUID(uuid)
    );

  return response.data;
};
