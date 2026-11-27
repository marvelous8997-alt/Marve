
import axiosInstance from "@/src/lib/axios";

import type {
  Testimonial,
  TestimonialFilters,
  TestimonialListResult,
  TestimonialApiResponse,
  TestimonialStatus,
} from "@/src/types/admin/testimonial.types";

export const API = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL || "",

  TESTIMONIAL: {
    CREATE: "/admin/testimonials/create",
    LIST: "/admin/testimonials/list",
    DETAILS: (uuid: string) => `/admin/testimonials/list/${uuid}`,
    UPDATE: (uuid: string) => `/admin/testimonials/update/${uuid}`,
    STATUS: (uuid: string) => `/admin/testimonials/status/${uuid}`,
    FEATURED: (uuid: string) => `/admin/testimonials/featured/${uuid}`,
    DELETE: (uuid: string) => `/admin/testimonials/${uuid}`,
  },
};

// REQUEST TYPES

export interface CreateTestimonialRequest {
  customer_name: string;
  customer_role?: string | null;
  customer_company?: string | null;
  message: string;
  rating?: number;
  status?: TestimonialStatus;
  is_featured?: boolean;
  sort_order?: number;
  customer_image?: File | null;
}

export type UpdateTestimonialRequest = Partial<CreateTestimonialRequest> & {
  remove_customer_image?: boolean;
};

export interface UpdateTestimonialStatusRequest {
  status: TestimonialStatus;
}

export interface UpdateTestimonialFeaturedRequest {
  is_featured: boolean;
}

// API RESPONSE TYPES

export type CreateTestimonialApiResponse =
  TestimonialApiResponse<Testimonial>;

export type GetTestimonialApiResponse =
  TestimonialApiResponse<Testimonial>;

export type UpdateTestimonialApiResponse =
  TestimonialApiResponse<Testimonial>;

export type UpdateTestimonialStatusApiResponse =
  TestimonialApiResponse<Testimonial>;

export type UpdateTestimonialFeaturedApiResponse =
  TestimonialApiResponse<Testimonial>;

export type DeleteTestimonialApiResponse =
  TestimonialApiResponse<null>;

export type GetTestimonialsApiResponse =
  TestimonialApiResponse<TestimonialListResult | Testimonial[]>;

// FORM DATA HELPERS

const appendIfDefined = (
  formData: FormData,
  key: string,
  value: string | number | boolean | null | undefined
) => {
  if (value !== undefined && value !== null) {
    formData.append(key, String(value));
  }
};

const appendTestimonialFields = (
  formData: FormData,
  payload: Partial<CreateTestimonialRequest> & {
    remove_customer_image?: boolean;
  }
) => {
  appendIfDefined(formData, "customer_name", payload.customer_name);
  appendIfDefined(formData, "customer_role", payload.customer_role);
  appendIfDefined(formData, "customer_company", payload.customer_company);
  appendIfDefined(formData, "message", payload.message);
  appendIfDefined(formData, "rating", payload.rating);
  appendIfDefined(formData, "status", payload.status);
  appendIfDefined(formData, "is_featured", payload.is_featured);
  appendIfDefined(formData, "sort_order", payload.sort_order);
  appendIfDefined(
    formData,
    "remove_customer_image",
    payload.remove_customer_image
  );

  if (payload.customer_image) {
    formData.append("customer_image", payload.customer_image);
  }
};

// CREATE TESTIMONIAL API

export const createTestimonialApi = async (
  payload: CreateTestimonialRequest
): Promise<CreateTestimonialApiResponse> => {
  const formData = new FormData();

  appendTestimonialFields(formData, payload);

  const response =
    await axiosInstance.post<CreateTestimonialApiResponse>(
      API.TESTIMONIAL.CREATE,
      formData
    );

  return response.data;
};

// GET TESTIMONIALS API

export const getTestimonialsApi = async (
  params: TestimonialFilters = {}
): Promise<GetTestimonialsApiResponse> => {
  const queryParams: Record<string, string | number | boolean> = {};

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      queryParams[key] = value as string | number | boolean;
    }
  });

  const response =
    await axiosInstance.get<GetTestimonialsApiResponse>(
      API.TESTIMONIAL.LIST,
      {
        params: queryParams,
      }
    );

  return response.data;
};

// GET TESTIMONIAL DETAILS API

export const getTestimonialApi = async (
  uuid: string
): Promise<GetTestimonialApiResponse> => {
  const response =
    await axiosInstance.get<GetTestimonialApiResponse>(
      API.TESTIMONIAL.DETAILS(uuid)
    );

  return response.data;
};

// UPDATE TESTIMONIAL API

export const updateTestimonialApi = async (
  uuid: string,
  payload: UpdateTestimonialRequest
): Promise<UpdateTestimonialApiResponse> => {
  const formData = new FormData();

  appendTestimonialFields(formData, payload);

  const response =
    await axiosInstance.patch<UpdateTestimonialApiResponse>(
      API.TESTIMONIAL.UPDATE(uuid),
      formData
    );

  return response.data;
};

// UPDATE TESTIMONIAL STATUS API

export const updateTestimonialStatusApi = async (
  uuid: string,
  payload: UpdateTestimonialStatusRequest
): Promise<UpdateTestimonialStatusApiResponse> => {
  const response =
    await axiosInstance.patch<UpdateTestimonialStatusApiResponse>(
      API.TESTIMONIAL.STATUS(uuid),
      payload
    );

  return response.data;
};

// UPDATE TESTIMONIAL FEATURED API

export const updateTestimonialFeaturedApi = async (
  uuid: string,
  payload: UpdateTestimonialFeaturedRequest
): Promise<UpdateTestimonialFeaturedApiResponse> => {
  const response =
    await axiosInstance.patch<UpdateTestimonialFeaturedApiResponse>(
      API.TESTIMONIAL.FEATURED(uuid),
      payload
    );

  return response.data;
};

// DELETE TESTIMONIAL API

export const deleteTestimonialApi = async (
  uuid: string
): Promise<DeleteTestimonialApiResponse> => {
  const response =
    await axiosInstance.delete<DeleteTestimonialApiResponse>(
      API.TESTIMONIAL.DELETE(uuid)
    );

  return response.data;
};
