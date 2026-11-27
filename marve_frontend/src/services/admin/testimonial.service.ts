
import {
  createTestimonialApi,
  getTestimonialsApi,
  getTestimonialApi,
  updateTestimonialApi,
  updateTestimonialStatusApi,
  updateTestimonialFeaturedApi,
  deleteTestimonialApi,
} from "@/src/api/admin/testimonial.api";

import type {
  CreateTestimonialRequest,
  UpdateTestimonialRequest,
  UpdateTestimonialStatusRequest,
  UpdateTestimonialFeaturedRequest,
  GetTestimonialsApiResponse,
  GetTestimonialApiResponse,
  CreateTestimonialApiResponse,
  UpdateTestimonialApiResponse,
  UpdateTestimonialStatusApiResponse,
  UpdateTestimonialFeaturedApiResponse,
  DeleteTestimonialApiResponse,
} from "@/src/api/admin/testimonial.api";

import type {
  TestimonialFilters,
} from "@/src/types/admin/testimonial.types";

import {
  createTestimonialSchema,
  updateTestimonialSchema,
  updateTestimonialStatusSchema,
  updateTestimonialFeaturedSchema,
} from "@/src/validations/admin/testimonial.validation";

import type {
  CreateTestimonialFormValues,
  UpdateTestimonialFormValues,
  UpdateTestimonialStatusFormValues,
  UpdateTestimonialFeaturedFormValues,
} from "@/src/validations/admin/testimonial.validation";

/* =========================
   Create Testimonial Service
========================= */

export const createTestimonialService = async (
  values: CreateTestimonialFormValues
): Promise<CreateTestimonialApiResponse> => {
  const payload = createTestimonialSchema.parse(values);

  return await createTestimonialApi(
    payload as CreateTestimonialRequest
  );
};

/* =========================
   Get Testimonials Service
========================= */

export const getTestimonialsService = async (
  params: TestimonialFilters = {}
): Promise<GetTestimonialsApiResponse> => {
  return await getTestimonialsApi(params);
};

/* =========================
   Get Testimonial Details Service
========================= */

export const getTestimonialDetailsService = async (
  uuid: string
): Promise<GetTestimonialApiResponse> => {
  return await getTestimonialApi(uuid);
};

/* =========================
   Update Testimonial Service
========================= */

export const updateTestimonialService = async (
  uuid: string,
  values: UpdateTestimonialFormValues
): Promise<UpdateTestimonialApiResponse> => {
  const payload = updateTestimonialSchema.parse(values);

  return await updateTestimonialApi(
    uuid,
    payload as UpdateTestimonialRequest
  );
};

/* =========================
   Update Testimonial Status Service
========================= */

export const updateTestimonialStatusService = async (
  uuid: string,
  values: UpdateTestimonialStatusFormValues
): Promise<UpdateTestimonialStatusApiResponse> => {
  const payload = updateTestimonialStatusSchema.parse(values);

  return await updateTestimonialStatusApi(
    uuid,
    payload as UpdateTestimonialStatusRequest
  );
};

/* =========================
   Update Testimonial Featured Service
========================= */

export const updateTestimonialFeaturedService = async (
  uuid: string,
  values: UpdateTestimonialFeaturedFormValues
): Promise<UpdateTestimonialFeaturedApiResponse> => {
  const payload = updateTestimonialFeaturedSchema.parse(values);

  return await updateTestimonialFeaturedApi(
    uuid,
    payload as UpdateTestimonialFeaturedRequest
  );
};

/* =========================
   Delete Testimonial Service
========================= */

export const deleteTestimonialService = async (
  uuid: string
): Promise<DeleteTestimonialApiResponse> => {
  return await deleteTestimonialApi(uuid);
};
