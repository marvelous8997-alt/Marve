
"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");

const { adminReelService } = require("../../services");

const {
  createReelSchema,
  updateReelSchema,
  updateReelStatusSchema,
} = require("../../validations/admin/reel.validation");

/* =========================================================
   CREATE REEL
========================================================= */

const createReel = asyncHandler(async (req, res) => {
  const { error, value } = createReelSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    return ResponseHelper.validationError(
      res,
      error.details.map((item) => item.message)
    );
  }

  const reel = await adminReelService.createReel(
    value,
    req.files || {},
    req.user.id
  );

  return ResponseHelper.success(
    res,
    "Reel created successfully.",
    reel,
    201
  );
});

/* =========================================================
   GET REEL LIST
========================================================= */

const getReels = asyncHandler(async (req, res) => {
  const result = await adminReelService.getReels({
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 10,
    search: req.query.search || "",
    status: req.query.status,
    productId: req.query.product_id ?? req.query.productId,
    sortBy: req.query.sortBy || "sort_order",
    sortOrder: req.query.sortOrder || "ASC",
  });

  return ResponseHelper.success(
    res,
    "Reels fetched successfully.",
    result
  );
});

/* =========================================================
   GET REEL DETAILS
========================================================= */

const getReel = asyncHandler(async (req, res) => {
  const reel = await adminReelService.getReel(req.params.uuid);

  return ResponseHelper.success(
    res,
    "Reel fetched successfully.",
    reel
  );
});

/* =========================================================
   UPDATE REEL
========================================================= */

const updateReel = asyncHandler(async (req, res) => {
  const { error, value } = updateReelSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    return ResponseHelper.validationError(
      res,
      error.details.map((item) => item.message)
    );
  }

  const reel = await adminReelService.updateReel(
    req.params.uuid,
    value,
    req.files || {},
    req.user.id
  );

  return ResponseHelper.success(
    res,
    "Reel updated successfully.",
    reel
  );
});

/* =========================================================
   UPDATE REEL STATUS
========================================================= */

const updateReelStatus = asyncHandler(async (req, res) => {
  const { error, value } = updateReelStatusSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    return ResponseHelper.validationError(
      res,
      error.details.map((item) => item.message)
    );
  }

  const reel = await adminReelService.updateReelStatus(
    req.params.uuid,
    value.status,
    req.user.id
  );

  return ResponseHelper.success(
    res,
    "Reel status updated successfully.",
    reel
  );
});

/* =========================================================
   DELETE REEL
========================================================= */

const deleteReel = asyncHandler(async (req, res) => {
  await adminReelService.deleteReel(req.params.uuid);

  return ResponseHelper.success(
    res,
    "Reel deleted successfully."
  );
});

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  createReel,
  getReels,
  getReel,
  updateReel,
  updateReelStatus,
  deleteReel,
};
