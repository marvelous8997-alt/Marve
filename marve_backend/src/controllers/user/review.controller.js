
"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");
const ApiError = require("../../utils/ApiError");

const { userReviewService } = require("../../services");

const {
  createReviewSchema,
  reviewUuidSchema,
  productUuidSchema,
  getUserReviewsQuerySchema,
  getProductReviewsQuerySchema,
} = require("../../validations/user/review.validation");

// CREATE REVIEW
const createReview = asyncHandler(async (req, res) => {
  const { error, value } = createReviewSchema.validate(req.body, {
    abortEarly: false,
    convert: true,
    stripUnknown: false,
  });

  if (error) {
    throw new ApiError(
      400,
      error.details.map((detail) => detail.message).join(" ")
    );
  }

  // Logged-in user's ID comes from authentication middleware.
  const userId = req.user?.id;

  if (!userId) {
    throw new ApiError(401, "Please log in to submit a review.");
  }

  const result = await userReviewService.createReview(
    value,
    req.files,
    userId
  );

  return ResponseHelper.success(
    res,
    "Review submitted successfully. It is pending approval.",
    result,
    201
  );
});

// GET ALL REVIEWS FOR LOGGED-IN USER
// GET ALL REVIEWS FOR LOGGED-IN USER
const getUserReviews = asyncHandler(async (req, res) => {
  const { error, value } = getUserReviewsQuerySchema.validate(req.query, {
    abortEarly: false,
    convert: true,
    stripUnknown: false,
  });

  if (error) {
    throw new ApiError(
      400,
      error.details.map((detail) => detail.message).join(" ")
    );
  }

  const userId = req.user?.id;

  if (!userId) {
    throw new ApiError(401, "Please log in to view your reviews.");
  }

  const reviews = await userReviewService.getUserReviews(
    value,
    userId
  );

  return ResponseHelper.success(
    res,
    "Reviews fetched successfully.",
    reviews
  );
});

// GET REVIEW BY UUID FOR LOGGED-IN USER
const getUserReview = asyncHandler(async (req, res) => {
  const { error, value } = reviewUuidSchema.validate(req.params, {
    abortEarly: false,
    stripUnknown: false,
  });

  if (error) {
    throw new ApiError(
      400,
      error.details.map((detail) => detail.message).join(" ")
    );
  }

  const userId = req.user?.id;

  if (!userId) {
    throw new ApiError(401, "Please log in to view your review.");
  }

  const review = await userReviewService.getUserReview(
    value.uuid,
    userId
  );

  return ResponseHelper.success(
    res,
    "Review fetched successfully.",
    review
  );
});

// GET APPROVED REVIEWS BY PRODUCT UUID
const getProductReviews = asyncHandler(async (req, res) => {
  const { error: paramsError, value: paramsValue } =
    productUuidSchema.validate(req.params, {
      abortEarly: false,
      stripUnknown: false,
    });

  if (paramsError) {
    throw new ApiError(
      400,
      paramsError.details.map((detail) => detail.message).join(" ")
    );
  }

  const { error: queryError, value: queryValue } =
    getProductReviewsQuerySchema.validate(req.query, {
      abortEarly: false,
      convert: true,
      stripUnknown: false,
    });

  if (queryError) {
    throw new ApiError(
      400,
      queryError.details.map((detail) => detail.message).join(" ")
    );
  }

  const reviews = await userReviewService.getProductReviews(
    paramsValue.productUuid,
    queryValue
  );

  return ResponseHelper.success(
    res,
    "Product reviews fetched successfully.",
    reviews
  );
});

// GET PRODUCT REVIEW STATISTICS
const getProductReviewStats = asyncHandler(async (req, res) => {
  const { error, value } = productUuidSchema.validate(req.params, {
    abortEarly: false,
    stripUnknown: false,
  });

  if (error) {
    throw new ApiError(
      400,
      error.details.map((detail) => detail.message).join(" ")
    );
  }

  const stats = await userReviewService.getProductReviewStats(
    value.productUuid
  );

  return ResponseHelper.success(
    res,
    "Product review statistics fetched successfully.",
    stats
  );
});

module.exports = {
  createReview,
  getUserReviews,
  getUserReview,
  getProductReviews,
  getProductReviewStats,
};
