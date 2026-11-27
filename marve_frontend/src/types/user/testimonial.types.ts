
/* =========================================================
   TESTIMONIAL TYPES
========================================================= */

export type TestimonialStatus = "ACTIVE" | "INACTIVE";

/* =========================================================
   USER TESTIMONIAL
========================================================= */

export interface UserTestimonial {
  id: number;
  uuid: string;
  customer_name: string;
  customer_role: string | null;
  customer_company: string | null;
  customer_image: string | null;
  message: string;
  rating: number;
  is_featured: boolean;
  sort_order: number;
  createdAt: string;
  updatedAt: string;
}

/* =========================================================
   API RESPONSE
========================================================= */

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T | null;
  errors: unknown;
  timestamp: string;
}

/* =========================================================
   GET TESTIMONIALS RESPONSE
========================================================= */

export type GetTestimonialsResponse =
  ApiResponse<UserTestimonial[]>;

/* =========================================================
   GET TESTIMONIAL BY UUID RESPONSE
========================================================= */

export type GetTestimonialByUuidResponse =
  ApiResponse<UserTestimonial>;
