
"use strict";

const multer = require("multer");

const MAX_IMAGE_SIZE =
  Number(process.env.MAX_IMAGE_SIZE) || 10 * 1024 * 1024;

const MAX_VIDEO_SIZE =
  Number(process.env.MAX_VIDEO_SIZE) || 50 * 1024 * 1024;

const MAX_IMAGES = 5;

const ALLOWED_IMAGE_TYPES = (
  process.env.ALLOWED_IMAGE_TYPES ||
  "image/jpeg,image/png,image/webp"
)
  .split(",")
  .map((type) => type.trim().toLowerCase())
  .filter(Boolean);

const ALLOWED_VIDEO_TYPES = (
  process.env.ALLOWED_VIDEO_TYPES ||
  "video/mp4,video/webm,video/quicktime"
)
  .split(",")
  .map((type) => type.trim().toLowerCase())
  .filter(Boolean);

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    // Shared Multer limit; individual image/video limits
    // are checked separately below.
    fileSize: Math.max(MAX_IMAGE_SIZE, MAX_VIDEO_SIZE),
    files: MAX_IMAGES + 1,
    fields: 50,
  },

  fileFilter(req, file, cb) {
    const mimeType = file.mimetype?.toLowerCase();

    if (file.fieldname === "images") {
      if (!ALLOWED_IMAGE_TYPES.includes(mimeType)) {
        return cb(
          new Error("Only JPG, PNG and WEBP review images are allowed.")
        );
      }

      return cb(null, true);
    }

    if (file.fieldname === "video") {
      if (!ALLOWED_VIDEO_TYPES.includes(mimeType)) {
        return cb(
          new Error("Only MP4, WEBM and MOV review videos are allowed.")
        );
      }

      return cb(null, true);
    }

    return cb(new Error("Unsupported review media field."));
  },
});

const uploadReviewMedia = (req, res, next) => {
  upload.fields([
    { name: "images", maxCount: MAX_IMAGES },
    { name: "video", maxCount: 1 },
  ])(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({
          success: false,
          message:
            "An uploaded review file exceeds the maximum allowed file size.",
          limits: {
            imageSizeMB: Math.round(
              MAX_IMAGE_SIZE / (1024 * 1024)
            ),
            videoSizeMB: Math.round(
              MAX_VIDEO_SIZE / (1024 * 1024)
            ),
          },
        });
      }

      if (
        err.code === "LIMIT_FILE_COUNT" ||
        err.code === "LIMIT_UNEXPECTED_FILE"
      ) {
        return res.status(400).json({
          success: false,
          message:
            "You can upload a maximum of 5 review images and 1 review video.",
        });
      }

      return res.status(400).json({
        success: false,
        message: err.message || "Review media upload failed.",
      });
    }

    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || "Review media upload failed.",
      });
    }

    // Extract uploaded review media.
    const images = req.files?.images || [];
    const videos = req.files?.video || [];

    // Validate individual image size.
    const oversizedImage = images.some(
      (file) => file.size > MAX_IMAGE_SIZE
    );

    if (oversizedImage) {
      return res.status(413).json({
        success: false,
        message: `Each review image must be ${Math.round(
          MAX_IMAGE_SIZE / (1024 * 1024)
        )} MB or less.`,
      });
    }

    // Validate individual video size.
    const oversizedVideo = videos.some(
      (file) => file.size > MAX_VIDEO_SIZE
    );

    if (oversizedVideo) {
      return res.status(413).json({
        success: false,
        message: `The review video must be ${Math.round(
          MAX_VIDEO_SIZE / (1024 * 1024)
        )} MB or less.`,
      });
    }

    next();
  });
};

module.exports = uploadReviewMedia;
