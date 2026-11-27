
"use strict";

const express = require("express");
const router = express.Router();

const { adminReelController } = require("../../../../controllers/index");

const authenticateAdmin = require("../../../../middleware/authenticateAdmin");
const authorize = require("../../../../middleware/authorize");
const uploadFolder = require("../../../../middleware/uploadFolder");

// Reel-specific upload middleware
const uploadReelMedia = require("../../../../middleware/uploadReelMedia.middleware");

/* =========================================================
   CREATE REEL
========================================================= */

router.post(
  "/create",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  uploadFolder("reels"),
  uploadReelMedia,
  adminReelController.createReel
);

/* =========================================================
   GET REEL LIST
========================================================= */

router.get(
  "/list",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminReelController.getReels
);

/* =========================================================
   GET REEL DETAILS
========================================================= */

router.get(
  "/list/:uuid",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminReelController.getReel
);

/* =========================================================
   UPDATE REEL
========================================================= */

router.patch(
  "/update/:uuid",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  uploadFolder("reels"),
  uploadReelMedia,
  adminReelController.updateReel
);

/* =========================================================
   UPDATE REEL STATUS
========================================================= */

router.patch(
  "/status/:uuid",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminReelController.updateReelStatus
);

/* =========================================================
   DELETE REEL
========================================================= */

router.delete(
  "/:uuid",
  authenticateAdmin,
  authorize("SUPER_ADMIN", "ADMIN"),
  adminReelController.deleteReel
);

module.exports = router;
