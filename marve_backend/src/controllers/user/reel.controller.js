
"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");
const { userReelService } = require("../../services");

/* =========================================================
   GET ACTIVE REELS
========================================================= */

const getReels = asyncHandler(async (req, res) => {
  const filters = {};

  const allowedQueryParams = [
    "page",
    "limit",
    "search",
    "productId",
  ];

  allowedQueryParams.forEach((key) => {
    if (req.query[key] !== undefined) {
      filters[key] = req.query[key];
    }
  });

  const result = await userReelService.getReels(filters);

  return ResponseHelper.success(
    res,
    "Reels fetched successfully.",
    {
      reels: result.reels,
      pagination: result.pagination,
    }
  );
});

/* =========================================================
   GET ALL ACTIVE REELS
========================================================= */

const getAllReels = asyncHandler(async (req, res) => {
  const result = await userReelService.getAllReels(req.query);

  return ResponseHelper.success(
    res,
    "Reels fetched successfully.",
    {
      reels: result,
    }
  );
});

/* =========================================================
   GET ACTIVE REEL BY UUID
========================================================= */

const getReelByUuid = asyncHandler(async (req, res) => {
  const reel = await userReelService.getReelByUuid(
    req.params.uuid
  );

  return ResponseHelper.success(
    res,
    "Reel fetched successfully.",
    reel
  );
});

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  getReels,
  getAllReels,
  getReelByUuid,
};
