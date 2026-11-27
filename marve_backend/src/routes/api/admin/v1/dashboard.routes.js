
"use strict";

const express = require("express");
const router = express.Router();

const { adminDashboardController } = require("../../../../controllers");

const authenticateAdmin = require("../../../../middleware/authenticateAdmin");
const authorize = require("../../../../middleware/authorize");


/* =========================================================
   GET COMPLETE DASHBOARD
========================================================= */

router.get(
  "/",
    authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminDashboardController.getDashboard
);

/* =========================================================
   REFRESH DASHBOARD
========================================================= */

router.get(
  "/refresh",
    authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminDashboardController.refreshDashboard
);

/* =========================================================
   GET DASHBOARD STATS
========================================================= */

router.get(
  "/stats",
    authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminDashboardController.getDashboardStats
);

/* =========================================================
   GET SALES OVERVIEW
========================================================= */

router.get(
  "/sales-overview",
    authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminDashboardController.getSalesOverview
);

/* =========================================================
   GET RECENT ORDERS
========================================================= */

router.get(
  "/recent-orders",
    authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminDashboardController.getRecentOrders
);

/* =========================================================
   GET TOP PRODUCTS
========================================================= */

router.get(
  "/top-products",
    authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminDashboardController.getTopProducts
);

/* =========================================================
   GET RECENT REVIEWS
========================================================= */

router.get(
  "/recent-reviews",
    authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminDashboardController.getRecentReviews
);

/* =========================================================
   EXPORTS
========================================================= */

module.exports = router;
