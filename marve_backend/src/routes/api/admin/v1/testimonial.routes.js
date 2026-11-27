
"use strict";

const express = require("express");
const router = express.Router();

const {
  adminTestimonialController,
} = require("../../../../controllers/index");

const authenticateAdmin = require("../../../../middleware/authenticateAdmin");
const authorize = require("../../../../middleware/authorize");
const uploadFolder = require("../../../../middleware/uploadFolder");
const uploadTestimonialImage = require(
  "../../../../middleware/uploadTestimonialImage.middleware"
);

// Create Testimonial
router.post(
  "/create",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  uploadFolder("testimonials"),
  uploadTestimonialImage,
  adminTestimonialController.createTestimonial
);

// Get Testimonial List
router.get(
  "/list",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminTestimonialController.getTestimonials
);

// Get Testimonial Details
router.get(
  "/list/:uuid",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminTestimonialController.getTestimonial
);

// Update Testimonial
router.patch(
  "/update/:uuid",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  uploadFolder("testimonials"),
  uploadTestimonialImage,
  adminTestimonialController.updateTestimonial
);

// Update Testimonial Status
router.patch(
  "/status/:uuid",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminTestimonialController.updateTestimonialStatus
);

// Update Testimonial Featured Status
router.patch(
  "/featured/:uuid",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminTestimonialController.updateTestimonialFeatured
);

// Delete Testimonial
router.delete(
  "/:uuid",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminTestimonialController.deleteTestimonial
);

module.exports = router;
