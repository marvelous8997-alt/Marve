
import { z } from "zod";

/* =========================
   Review Constants
========================= */

export const MAX_REVIEW_IMAGES = 5;

export const MAX_REVIEW_VIDEO = 1;

export const MAX_REVIEW_IMAGE_SIZE = 10 * 1024 * 1024;

export const MAX_REVIEW_VIDEO_SIZE = 50 * 1024 * 1024;

export const ALLOWED_REVIEW_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export const ALLOWED_REVIEW_VIDEO_TYPES = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
];

/* =========================
   Review Media Validation
========================= */

const reviewImageSchema = z
  .instanceof(File)
  .refine(
    (file) => ALLOWED_REVIEW_IMAGE_TYPES.includes(file.type),
    "Only JPG, PNG and WEBP images are allowed."
  )
  .refine(
    (file) => file.size <= MAX_REVIEW_IMAGE_SIZE,
    "Each review image must be 10 MB or less."
  );

const reviewVideoSchema = z
  .instanceof(File)
  .refine(
    (file) => ALLOWED_REVIEW_VIDEO_TYPES.includes(file.type),
    "Only MP4, WEBM and MOV videos are allowed."
  )
  .refine(
    (file) => file.size <= MAX_REVIEW_VIDEO_SIZE,
    "Review video must be 50 MB or less."
  );

/* =========================
   Create Review Schema
========================= */

export const createReviewSchema = z.object({
  orderItemUuid: z
    .string()
    .trim()
    .uuid("Please provide a valid order item UUID."),

  rating: z
    .number()
    .int("Rating must be a whole number.")
    .min(1, "Please select at least 1 star.")
    .max(5, "Rating cannot exceed 5 stars."),

  title: z
    .string()
    .trim()
    .max(255, "Review title cannot exceed 255 characters.")
    .optional()
    .or(z.literal("")),

  comment: z
    .string()
    .trim()
    .min(1, "Review comment is required.")
    .max(5000, "Review comment cannot exceed 5000 characters."),

  images: z
    .array(reviewImageSchema)
    .max(
      MAX_REVIEW_IMAGES,
      "You can upload a maximum of 5 review images."
    )
    .optional()
    .default([]),

  video: reviewVideoSchema
    .optional()
    .nullable(),
});

/* =========================
   Create Review Form Values
========================= */

export type CreateReviewFormValues = z.infer<
  typeof createReviewSchema
>;

/* =========================
   Review Media Types
========================= */

export type ReviewImageFile = z.infer<
  typeof reviewImageSchema
>;

export type ReviewVideoFile = z.infer<
  typeof reviewVideoSchema
>;
