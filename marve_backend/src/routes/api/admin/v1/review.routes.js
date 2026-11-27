
"use strict";

const express = require("express");
const router = express.Router();

const { adminReviewController } = require("../../../../controllers");

const authenticateAdmin = require("../../../../middleware/authenticateAdmin");
const authorize = require("../../../../middleware/authorize");

/* =========================================================
   GET REVIEW LIST
========================================================= */

router.get(
  "/list",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminReviewController.getReviews
);

/* =========================================================
   GET REVIEW STATUS COUNTS
========================================================= */

router.get(
  "/status-counts",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminReviewController.getReviewStatusCounts
);

/* =========================================================
   GET REVIEW DETAILS
========================================================= */

router.get(
  "/list/:uuid",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminReviewController.getReview
);

/* =========================================================
   APPROVE REVIEW
========================================================= */

router.patch(
  "/approve/:uuid",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminReviewController.approveReview
);

/* =========================================================
   HIDE REVIEW
========================================================= */

router.patch(
  "/hide/:uuid",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminReviewController.hideReview
);

/* =========================================================
   DELETE REVIEW
========================================================= */

router.delete(
  "/delete/:uuid",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminReviewController.deleteReview
);

module.exports = router;
