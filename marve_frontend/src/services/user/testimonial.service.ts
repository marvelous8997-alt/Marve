
import {
  getTestimonialsApi,
  getTestimonialByUuidApi,
} from "@/src/api/user/testimonial.api";

import type {
  GetTestimonialsResponse,
  GetTestimonialByUuidResponse,
} from "@/src/types/user/testimonial.types";

/* =========================================================
   GET ALL ACTIVE TESTIMONIALS SERVICE
========================================================= */

export const getTestimonialsService =
  async (): Promise<GetTestimonialsResponse> => {
    return await getTestimonialsApi();
  };

/* =========================================================
   GET ACTIVE TESTIMONIAL BY UUID SERVICE
========================================================= */

export const getTestimonialByUuidService = async (
  uuid: string
): Promise<GetTestimonialByUuidResponse> => {
  return await getTestimonialByUuidApi(uuid);
};
