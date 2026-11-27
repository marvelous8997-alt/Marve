
import { z } from "zod";

/* =========================================================
   CONSTANTS
========================================================= */

export const REEL_STATUSES = ["ACTIVE", "INACTIVE"] as const;

const MAX_VIDEO_SIZE = 100 * 1024 * 1024;
const MAX_THUMBNAIL_SIZE = 10 * 1024 * 1024;

const ALLOWED_VIDEO_TYPES = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
] as const;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

/* =========================================================
   REEL FIELD SCHEMAS
========================================================= */

// Product ID
const reelProductIdSchema = z
  .union([z.number(), z.string()])
  .refine(
    (value) => {
      if (typeof value === "number") {
        return Number.isInteger(value) && value > 0;
      }

      return /^[1-9]\d*$/.test(value.trim());
    },
    "Please select a valid product."
  );

// Reel title
const reelTitleSchema = z
  .string()
  .trim()
  .min(1, "Please enter a reel title.")
  .min(2, "Reel title must be at least 2 characters long.")
  .max(150, "Reel title cannot exceed 150 characters.");

// Reel subtitle
const reelSubtitleSchema = z
  .string()
  .trim()
  .max(255, "Reel subtitle cannot exceed 255 characters.")
  .optional()
  .or(z.literal(""));

// Instagram Reel URL

const reelInstagramUrlSchema = z
  .string()
  .trim()
  .min(1, "Please enter an Instagram Reel URL.")
  .max(500, "Instagram URL cannot exceed 500 characters.")
  .url("Please enter a valid Instagram URL.")
  .refine(
    (value) => {
      try {
        const url = new URL(value);

        const allowedHosts = [
          "instagram.com",
          "www.instagram.com",
          "m.instagram.com",
        ];

        const validPath =
          /^\/(?:reel|reels|p)\/[A-Za-z0-9_-]+\/?$/i;

        return (
          url.protocol === "https:" &&
          allowedHosts.includes(url.hostname.toLowerCase()) &&
          !url.search &&
          !url.hash &&
          validPath.test(url.pathname)
        );
      } catch {
        return false;
      }
    },
    "Please enter a valid Instagram Reel URL."
  );


// Sort order
const reelSortOrderSchema = z
  .number({
    error: "Please enter a valid sort order.",
  })
  .int("Sort order must be a whole number.")
  .min(0, "Sort order cannot be negative.");

// Status
const reelStatusSchema = z.enum(REEL_STATUSES, {
  error: "Please select a valid reel status.",
});

/* =========================================================
   MEDIA SCHEMAS
========================================================= */

// Video file
const reelVideoSchema = z
  .instanceof(File, {
    message: "Please select a valid video file.",
  })
  .refine(
    (file) => file.size <= MAX_VIDEO_SIZE,
    "Reel video must be 100 MB or less."
  )
  .refine(
    (file) =>
      ALLOWED_VIDEO_TYPES.includes(
        file.type as (typeof ALLOWED_VIDEO_TYPES)[number]
      ),
    "Only MP4, WEBM and MOV videos are allowed."
  )
  .nullable()
  .optional();

// Thumbnail file
const reelThumbnailSchema = z
  .instanceof(File, {
    message: "Please select a valid thumbnail image.",
  })
  .refine(
    (file) => file.size <= MAX_THUMBNAIL_SIZE,
    "Reel thumbnail must be 10 MB or less."
  )
  .refine(
    (file) =>
      ALLOWED_IMAGE_TYPES.includes(
        file.type as (typeof ALLOWED_IMAGE_TYPES)[number]
      ),
    "Only JPG, PNG and WEBP thumbnail images are allowed."
  )
  .nullable()
  .optional();

/* =========================================================
   CREATE REEL SCHEMA
========================================================= */

export const createReelSchema = z
  .object({
    title: reelTitleSchema,
    subtitle: reelSubtitleSchema,

    instagram_url: reelInstagramUrlSchema,

    product_id: reelProductIdSchema,

    video: reelVideoSchema.refine(
      (file) => file instanceof File,
      "Please upload a reel video."
    ),

    thumbnail: reelThumbnailSchema,

    status: reelStatusSchema.default("ACTIVE"),

    sort_order: reelSortOrderSchema.default(0),
  })
  .strict();

/* =========================================================
   UPDATE REEL SCHEMA
========================================================= */

export const updateReelSchema = z
  .object({
    title: reelTitleSchema.optional(),

    subtitle: reelSubtitleSchema,

    instagram_url: reelInstagramUrlSchema.optional(),

    product_id: reelProductIdSchema.optional(),

    video: reelVideoSchema,

    thumbnail: reelThumbnailSchema,

    status: reelStatusSchema.optional(),

    sort_order: reelSortOrderSchema.optional(),
  })
  .strict()
  .refine(
    (data) => Object.values(data).some((value) => value !== undefined),
    {
      message: "Please provide at least one field to update.",
    }
  );

/* =========================================================
   UPDATE REEL STATUS SCHEMA
========================================================= */

export const updateReelStatusSchema = z
  .object({
    status: reelStatusSchema,
  })
  .strict();

/* =========================================================
   FORM TYPES
========================================================= */

export type CreateReelFormValues = z.infer<typeof createReelSchema>;

export type UpdateReelFormValues = z.infer<typeof updateReelSchema>;

export type UpdateReelStatusFormValues = z.infer<
  typeof updateReelStatusSchema
>;

export type ReelStatusValue = (typeof REEL_STATUSES)[number];
