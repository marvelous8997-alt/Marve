
"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");
const { adminTestimonialService } = require("../../services");

const {
  createTestimonialSchema,
  updateTestimonialSchema,
  updateTestimonialStatusSchema,
  updateTestimonialFeaturedSchema,
} = require("../../validations/admin/testimonial.validation");

// CREATE TESTIMONIAL
const createTestimonial = asyncHandler(async (req, res) => {
  const { error, value } = createTestimonialSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    return ResponseHelper.validationError(
      res,
      error.details.map((item) => item.message)
    );
  }

  const testimonial = await adminTestimonialService.createTestimonial(
    value,
    req.files || {},
    req.user.id
  );

  return ResponseHelper.success(
    res,
    "Testimonial created successfully.",
    testimonial,
    201
  );
});

// GET TESTIMONIAL LIST
const getTestimonials = asyncHandler(async (req, res) => {
  const result = await adminTestimonialService.getTestimonials({
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 10,
    search: req.query.search || "",
    status: req.query.status,
    rating: req.query.rating,
    featured: req.query.featured,
    sortBy: req.query.sortBy || "sort_order",
    sortOrder: req.query.sortOrder || "ASC",
  });

  return ResponseHelper.success(
    res,
    "Testimonials fetched successfully.",
    result
  );
});

// GET TESTIMONIAL DETAILS
const getTestimonial = asyncHandler(async (req, res) => {
  const testimonial = await adminTestimonialService.getTestimonial(
    req.params.uuid
  );

  return ResponseHelper.success(
    res,
    "Testimonial fetched successfully.",
    testimonial
  );
});

// UPDATE TESTIMONIAL
const updateTestimonial = asyncHandler(async (req, res) => {
  const { error, value } = updateTestimonialSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    return ResponseHelper.validationError(
      res,
      error.details.map((item) => item.message)
    );
  }

  const testimonial = await adminTestimonialService.updateTestimonial(
    req.params.uuid,
    value,
    req.files || {},
    req.user.id
  );

  return ResponseHelper.success(
    res,
    "Testimonial updated successfully.",
    testimonial
  );
});

// UPDATE TESTIMONIAL STATUS
const updateTestimonialStatus = asyncHandler(async (req, res) => {
  const { error, value } = updateTestimonialStatusSchema.validate(
    req.body,
    {
      abortEarly: false,
      stripUnknown: true,
    }
  );

  if (error) {
    return ResponseHelper.validationError(
      res,
      error.details.map((item) => item.message)
    );
  }

  const testimonial = await adminTestimonialService.updateTestimonialStatus(
    req.params.uuid,
    value.status,
    req.user.id
  );

  return ResponseHelper.success(
    res,
    "Testimonial status updated successfully.",
    testimonial
  );
});

// UPDATE TESTIMONIAL FEATURED STATUS
const updateTestimonialFeatured = asyncHandler(async (req, res) => {
  const { error, value } = updateTestimonialFeaturedSchema.validate(
    req.body,
    {
      abortEarly: false,
      stripUnknown: true,
    }
  );

  if (error) {
    return ResponseHelper.validationError(
      res,
      error.details.map((item) => item.message)
    );
  }

  const testimonial = await adminTestimonialService.updateTestimonialFeatured(
    req.params.uuid,
    value.is_featured,
    req.user.id
  );

  return ResponseHelper.success(
    res,
    "Testimonial featured status updated successfully.",
    testimonial
  );
});

// DELETE TESTIMONIAL
const deleteTestimonial = asyncHandler(async (req, res) => {
  await adminTestimonialService.deleteTestimonial(req.params.uuid);

  return ResponseHelper.success(
    res,
    "Testimonial deleted successfully."
  );
});

module.exports = {
  createTestimonial,
  getTestimonials,
  getTestimonial,
  updateTestimonial,
  updateTestimonialStatus,
  updateTestimonialFeatured,
  deleteTestimonial,
};
