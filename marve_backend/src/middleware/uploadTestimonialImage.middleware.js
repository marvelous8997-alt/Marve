
"use strict";

const multer = require("multer");

const MAX_IMAGE_SIZE =
  Number(process.env.MAX_IMAGE_SIZE) || 10 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = (
  process.env.ALLOWED_IMAGE_TYPES ||
  "image/jpeg,image/png,image/webp"
)
  .split(",")
  .map((type) => type.trim().toLowerCase())
  .filter(Boolean);

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: MAX_IMAGE_SIZE,
    files: 1,
    fields: 50,
  },

  fileFilter(req, file, cb) {
    const mimeType = file.mimetype?.toLowerCase();

    const allowedFields = [
      "customer_image",
      "customerImage",
      "image",
    ];

    if (!allowedFields.includes(file.fieldname)) {
      return cb(
        new Error("Unsupported testimonial image field.")
      );
    }

    if (!ALLOWED_IMAGE_TYPES.includes(mimeType)) {
      return cb(
        new Error("Only JPG, PNG and WEBP testimonial images are allowed.")
      );
    }

    return cb(null, true);
  },
});

const uploadTestimonialImage = (req, res, next) => {
  upload.fields([
    { name: "customer_image", maxCount: 1 },
    { name: "customerImage", maxCount: 1 },
    { name: "image", maxCount: 1 },
  ])(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({
          success: false,
          message: `The testimonial image must be ${Math.round(
            MAX_IMAGE_SIZE / (1024 * 1024)
          )} MB or less.`,
        });
      }

      if (
        err.code === "LIMIT_FILE_COUNT" ||
        err.code === "LIMIT_UNEXPECTED_FILE"
      ) {
        return res.status(400).json({
          success: false,
          message: "You can upload only one testimonial image.",
        });
      }

      return res.status(400).json({
        success: false,
        message: err.message || "Testimonial image upload failed.",
      });
    }

    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || "Testimonial image upload failed.",
      });
    }

    const uploadedImages = [
      ...(req.files?.customer_image || []),
      ...(req.files?.customerImage || []),
      ...(req.files?.image || []),
    ];

    if (uploadedImages.length > 1) {
      return res.status(400).json({
        success: false,
        message: "You can upload only one testimonial image.",
      });
    }

    next();
  });
};

module.exports = uploadTestimonialImage;
