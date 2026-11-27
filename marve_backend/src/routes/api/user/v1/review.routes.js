
"use strict";

const express = require("express");
const router = express.Router();

const {
  userReviewController,
} = require("../../../../../src/controllers");

const authenticate = require("../../../../../src/middleware/authenticate");

const uploadReviewMedia = require("../../../../../src/middleware/uploadReviewMedia.middleware");

/* ========================= PUBLIC PRODUCT REVIEWS ========================= */

// GET APPROVED REVIEWS BY PRODUCT UUID
// Example: /product/:productUuid?page=1&limit=10&rating=5&sortBy=newest
router.get(
  "/product/:productUuid",
  userReviewController.getProductReviews
);

// GET PRODUCT REVIEW STATISTICS
// Example: /product/:productUuid/stats
router.get(
  "/product/:productUuid/stats",
  userReviewController.getProductReviewStats
);

/* ========================= USER REVIEWS ========================= */

// CREATE REVIEW
// POST /create
// Multipart fields:
// images (maximum 5 files)
// video (maximum 1 file)
router.post(
  "/create",
  authenticate,
  uploadReviewMedia,
  userReviewController.createReview
);

// GET ALL REVIEWS FOR LOGGED-IN USER
// Example: /my-reviews?page=1&limit=10&status=PENDING
router.get(
  "/my-reviews",
  authenticate,
  userReviewController.getUserReviews
);

// GET LOGGED-IN USER REVIEW BY UUID
// Example: /:uuid
router.get(
  "/:uuid",
  authenticate,
  userReviewController.getUserReview
);

module.exports = router;
