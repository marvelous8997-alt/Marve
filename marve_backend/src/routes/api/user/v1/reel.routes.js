
"use strict";

const express = require("express");
const router = express.Router();

const {
  userReelController,
} = require("../../../../../src/controllers/index");

/* =========================================================
   REEL LISTING
========================================================= */

// GET ALL ACTIVE REELS WITH PAGINATION
// Examples:
// /?page=1&limit=10
// /?search=kitchen
// /?productId=1

router.get(
  "/",
  userReelController.getReels
);

/* =========================================================
   GET ALL ACTIVE REELS WITHOUT PAGINATION
========================================================= */

// GET ALL ACTIVE REELS
router.get(
  "/all",
  userReelController.getAllReels
);

/* =========================================================
   REEL DETAILS
========================================================= */

// GET ACTIVE REEL BY UUID
// Keep this route before any generic parameter route.

router.get(
  "/uuid/:uuid",
  userReelController.getReelByUuid
);

/* =========================================================
   EXPORTS
========================================================= */

module.exports = router;
