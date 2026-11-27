
"use strict";

const multer = require("multer");

/* =========================================================
   CONSTANTS
========================================================= */

// Reel thumbnail maximum size: 10 MB
const MAX_THUMBNAIL_SIZE =
  Number(process.env.REEL_MAX_THUMBNAIL_SIZE) ||
  10 * 1024 * 1024;

// Reel video maximum size: 100 MB
const MAX_VIDEO_SIZE =
  Number(process.env.REEL_MAX_VIDEO_SIZE) ||
  100 * 1024 * 1024;

// Allowed thumbnail MIME types
const ALLOWED_THUMBNAIL_TYPES = (
  process.env.REEL_ALLOWED_THUMBNAIL_TYPES ||
  "image/jpeg,image/png,image/webp"
)
  .split(",")
  .map((type) => type.trim().toLowerCase())
  .filter(Boolean);

// Allowed video MIME types
const ALLOWED_VIDEO_TYPES = (
  process.env.REEL_ALLOWED_VIDEO_TYPES ||
  "video/mp4,video/webm,video/quicktime"
)
  .split(",")
  .map((type) => type.trim().toLowerCase())
  .filter(Boolean);

/* =========================================================
   MULTER CONFIGURATION
========================================================= */

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    // Multer uses one shared file-size limit.
    // Individual field limits are checked separately below.
    fileSize: Math.max(MAX_THUMBNAIL_SIZE, MAX_VIDEO_SIZE),

    // Maximum 1 video + 1 thumbnail
    files: 2,

    fields: 50,
  },

  fileFilter(req, file, cb) {
    const mimeType = file.mimetype?.toLowerCase();

    // Reel video
    if (file.fieldname === "video") {
      if (!ALLOWED_VIDEO_TYPES.includes(mimeType)) {
        return cb(
          new Error("Only MP4, WEBM and MOV Reel videos are allowed.")
        );
      }

      return cb(null, true);
    }

    // Reel thumbnail
    if (file.fieldname === "thumbnail") {
      if (!ALLOWED_THUMBNAIL_TYPES.includes(mimeType)) {
        return cb(
          new Error("Only JPG, PNG and WEBP Reel thumbnails are allowed.")
        );
      }

      return cb(null, true);
    }

    return cb(new Error("Unsupported Reel media field."));
  },
});

/* =========================================================
   REEL MEDIA UPLOAD MIDDLEWARE
========================================================= */

const uploadReelMedia = (req, res, next) => {
  upload.fields([
    { name: "video", maxCount: 1 },
    { name: "thumbnail", maxCount: 1 },
  ])(req, res, (err) => {
    // Multer-specific errors
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({
          success: false,
          message:
            "An uploaded Reel media file exceeds the maximum allowed file size.",
          limits: {
            thumbnailSizeMB: Math.round(
              MAX_THUMBNAIL_SIZE / (1024 * 1024)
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
            "You can upload a maximum of 1 video and 1 thumbnail per Reel.",
        });
      }

      return res.status(400).json({
        success: false,
        message: err.message || "Reel media upload failed.",
      });
    }

    // Other upload errors
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || "Reel media upload failed.",
      });
    }

    /* =====================================================
       INDIVIDUAL FILE SIZE VALIDATION
    ===================================================== */

    const videos = req.files?.video || [];
    const thumbnails = req.files?.thumbnail || [];

    // Validate thumbnail size
    const oversizedThumbnail = thumbnails.some(
      (file) => file.size > MAX_THUMBNAIL_SIZE
    );

    if (oversizedThumbnail) {
      return res.status(413).json({
        success: false,
        message: `Reel thumbnail must be ${Math.round(
          MAX_THUMBNAIL_SIZE / (1024 * 1024)
        )} MB or less.`,
      });
    }

    // Validate video size
    const oversizedVideo = videos.some(
      (file) => file.size > MAX_VIDEO_SIZE
    );

    if (oversizedVideo) {
      return res.status(413).json({
        success: false,
        message: `Reel video must be ${Math.round(
          MAX_VIDEO_SIZE / (1024 * 1024)
        )} MB or less.`,
      });
    }

    next();
  });
};

module.exports = uploadReelMedia;
