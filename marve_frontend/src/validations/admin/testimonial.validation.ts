
import { z } from "zod";

export const TESTIMONIAL_STATUSES = ["ACTIVE", "INACTIVE"] as const;

const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

/* =========================
   Basic Field Schemas
========================= */

const testimonialCustomerNameSchema = z
  .string()
  .trim()
  .min(1, "Please enter the customer name.")
  .max(150, "Customer name cannot exceed 150 characters.");

const testimonialCustomerRoleSchema = z
  .string()
  .trim()
  .max(150, "Customer role cannot exceed 150 characters.")
  .optional()
  .or(z.literal(""));

const testimonialCustomerCompanySchema = z
  .string()
  .trim()
  .max(150, "Customer company cannot exceed 150 characters.")
  .optional()
  .or(z.literal(""));

const testimonialMessageSchema = z
  .string()
  .trim()
  .min(1, "Please enter the testimonial message.")
  .max(10000, "Testimonial message cannot exceed 10000 characters.");

const testimonialRatingSchema = z
  .number({
    error: "Please select a valid rating.",
  })
  .int("Rating must be a whole number.")
  .min(1, "Rating must be at least 1.")
  .max(5, "Rating cannot exceed 5.");

const testimonialStatusSchema = z.enum(TESTIMONIAL_STATUSES, {
  error: "Please select a valid testimonial status.",
});

const testimonialBooleanSchema = z.boolean();

const testimonialSortOrderSchema = z
  .number({
    error: "Please enter a valid sort order.",
  })
  .int("Sort order must be a whole number.")
  .min(0, "Sort order cannot be negative.");

/* =========================
   Testimonial Image Schema
========================= */

const testimonialImageFileSchema = z
  .instanceof(File, {
    message: "Please select a valid customer image.",
  })
  .refine(
    (file) => file.size <= MAX_IMAGE_SIZE,
    "Customer image must be 10 MB or less."
  )
  .refine(
    (file) =>
      ALLOWED_IMAGE_TYPES.includes(
        file.type as (typeof ALLOWED_IMAGE_TYPES)[number]
      ),
    "Only JPG, PNG and WEBP images are allowed."
  );

const testimonialImageSchema = testimonialImageFileSchema.nullable().optional();

const removeTestimonialImageSchema = z.boolean().optional();

/* =========================
   Create Testimonial Schema
========================= */

export const createTestimonialSchema = z
  .object({
    customer_name: testimonialCustomerNameSchema,
    customer_role: testimonialCustomerRoleSchema,
    customer_company: testimonialCustomerCompanySchema,

    message: testimonialMessageSchema,
    rating: testimonialRatingSchema.default(5),

    status: testimonialStatusSchema.default("ACTIVE"),
    is_featured: testimonialBooleanSchema.default(false),

    sort_order: testimonialSortOrderSchema.default(0),

    customer_image: testimonialImageSchema,
  })
  .strict();

/* =========================
   Update Testimonial Schema
========================= */

export const updateTestimonialSchema = z
  .object({
    customer_name: testimonialCustomerNameSchema.optional(),
    customer_role: testimonialCustomerRoleSchema,
    customer_company: testimonialCustomerCompanySchema,

    message: testimonialMessageSchema.optional(),
    rating: testimonialRatingSchema.optional(),

    status: testimonialStatusSchema.optional(),
    is_featured: testimonialBooleanSchema.optional(),

    sort_order: testimonialSortOrderSchema.optional(),

    customer_image: testimonialImageSchema,
    remove_customer_image: removeTestimonialImageSchema,
  })
  .strict()
  .refine(
    (data) =>
      Object.values(data).some((value) => value !== undefined),
    {
      message: "Please provide at least one field to update.",
    }
  )
  .refine(
    (data) => !(data.customer_image && data.remove_customer_image),
    {
      message:
        "Please upload a new image or remove the existing image, not both.",
      path: ["customer_image"],
    }
  );

/* =========================
   Update Status Schema
========================= */

export const updateTestimonialStatusSchema = z
  .object({
    status: testimonialStatusSchema,
  })
  .strict();

/* =========================
   Update Featured Schema
========================= */

export const updateTestimonialFeaturedSchema = z
  .object({
    is_featured: testimonialBooleanSchema,
  })
  .strict();

/* =========================
   Other Schemas and Types
========================= */

export const testimonialUuidSchema = z
  .string()
  .uuid("Please provide a valid testimonial ID.");

export type CreateTestimonialFormValues = z.infer<
  typeof createTestimonialSchema
>;

export type UpdateTestimonialFormValues = z.infer<
  typeof updateTestimonialSchema
>;

export type UpdateTestimonialStatusFormValues = z.infer<
  typeof updateTestimonialStatusSchema
>;

export type UpdateTestimonialFeaturedFormValues = z.infer<
  typeof updateTestimonialFeaturedSchema
>;

export type TestimonialStatusValue =
  (typeof TESTIMONIAL_STATUSES)[number];
