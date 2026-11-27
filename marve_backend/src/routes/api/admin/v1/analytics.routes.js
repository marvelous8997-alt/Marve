
"use strict";

const express = require("express");
const router = express.Router();

const { adminAnalyticsController } = require("../../../../controllers");

const authenticateAdmin = require("../../../../middleware/authenticateAdmin");
const authorize = require("../../../../middleware/authorize");

/* =========================================================
   GET COMPLETE ANALYTICS
========================================================= */

router.get(
  "/",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminAnalyticsController.getAnalytics
);

/* =========================================================
   REFRESH ANALYTICS
========================================================= */

router.get(
  "/refresh",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminAnalyticsController.refreshAnalytics
);

/* =========================================================
   GET ANALYTICS OVERVIEW
========================================================= */

router.get(
  "/overview",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminAnalyticsController.getAnalyticsOverview
);

/* =========================================================
   GET SALES ANALYTICS
========================================================= */

router.get(
  "/sales-overview",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminAnalyticsController.getAnalyticsSales
);

/* =========================================================
   GET ORDERS ANALYTICS
========================================================= */

router.get(
  "/orders-overview",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminAnalyticsController.getAnalyticsOrders
);

/* =========================================================
   GET CUSTOMER INSIGHTS
========================================================= */

router.get(
  "/customer-insights",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminAnalyticsController.getAnalyticsCustomers
);

/* =========================================================
   GET PRODUCT PERFORMANCE
========================================================= */

router.get(
  "/product-performance",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminAnalyticsController.getAnalyticsProducts
);

/* =========================================================
   GET CATEGORY PERFORMANCE
========================================================= */

router.get(
  "/category-performance",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminAnalyticsController.getAnalyticsCategories
);

/* =========================================================
   GET FULFILLMENT ANALYTICS
========================================================= */

router.get(
  "/fulfillment",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminAnalyticsController.getAnalyticsFulfillment
);

/* =========================================================
   EXPORT ANALYTICS REPORT
========================================================= */

router.get(
  "/export",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminAnalyticsController.exportAnalytics
);

/* =========================================================
   EXPORTS
========================================================= */

module.exports = router;
