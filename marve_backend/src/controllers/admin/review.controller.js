
"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");

const { adminReviewService } = require("../../services");

const {
  getReviewsSchema,
  getReviewSchema,
  approveReviewSchema,
  hideReviewSchema,
  deleteReviewSchema,
} = require("../../validations/admin/review.validation");

/* =========================================================
   VALIDATION HELPER
========================================================= */

const validateRequest = (res, schema, data) => {
  const { error, value } = schema.validate(data, {
    abortEarly: false,
    stripUnknown: true,
    convert: true,
  });

  if (error) {
    ResponseHelper.validationError(
      res,
      error.details.map((item) => item.message)
    );

    return null;
  }

  return value;
};

/* =========================================================
   GET REVIEW LIST
========================================================= */

const getReviews = asyncHandler(async (req, res) => {
  const query = validateRequest(
    res,
    getReviewsSchema,
    req.query
  );

  if (!query) return;

  const result = await adminReviewService.getReviews({
    page: query.page,
    limit: query.limit,
    search: query.search,
    status: query.status,
    rating: query.rating,
    sortBy: query.sortBy,
    sortOrder: query.sortOrder,
  });

  return ResponseHelper.success(
    res,
    "Reviews fetched successfully.",
    result
  );
});

/* =========================================================
   GET REVIEW DETAILS
========================================================= */

const getReview = asyncHandler(async (req, res) => {
  const params = validateRequest(
    res,
    getReviewSchema,
    {
      identifier:
        req.params.uuid || req.params.identifier,
    }
  );

  if (!params) return;

  const review = await adminReviewService.getReview(
    params.identifier
  );

  return ResponseHelper.success(
    res,
    "Review details fetched successfully.",
    review
  );
});

/* =========================================================
   APPROVE REVIEW
========================================================= */

const approveReview = asyncHandler(async (req, res) => {
  const params = validateRequest(
    res,
    approveReviewSchema,
    {
      identifier:
        req.params.uuid || req.params.identifier,
    }
  );

  if (!params) return;

  const review = await adminReviewService.approveReview(
    params.identifier
  );

  return ResponseHelper.success(
    res,
    "Review approved successfully.",
    review
  );
});

/* =========================================================
   HIDE REVIEW
========================================================= */

const hideReview = asyncHandler(async (req, res) => {
  const params = validateRequest(
    res,
    hideReviewSchema,
    {
      identifier:
        req.params.uuid || req.params.identifier,
    }
  );

  if (!params) return;

  const review = await adminReviewService.hideReview(
    params.identifier
  );

  return ResponseHelper.success(
    res,
    "Review hidden successfully.",
    review
  );
});

/* =========================================================
   DELETE REVIEW
========================================================= */

const deleteReview = asyncHandler(async (req, res) => {
  const params = validateRequest(
    res,
    deleteReviewSchema,
    {
      identifier:
        req.params.uuid || req.params.identifier,
    }
  );

  if (!params) return;

  const result = await adminReviewService.deleteReview(
    params.identifier
  );

  return ResponseHelper.success(
    res,
    "Review deleted successfully.",
    result
  );
});

/* =========================================================
   GET REVIEW STATUS COUNTS
========================================================= */

const getReviewStatusCounts = asyncHandler(
  async (req, res) => {
    const result =
      await adminReviewService.getReviewStatusCounts();

    return ResponseHelper.success(
      res,
      "Review status counts fetched successfully.",
      result
    );
  }
);

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  getReviews,
  getReview,
  approveReview,
  hideReview,
  deleteReview,
  getReviewStatusCounts,
};
