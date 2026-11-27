
"use strict";

const { userReelRepository } = require("../../repositories");
const ApiError = require("../../utils/ApiError");
const logger = require("../../utils/winston.util");

/* =========================================================
   HELPERS
========================================================= */

// Validate positive integer query parameters
const parsePositiveInteger = (
  value,
  fieldName,
  defaultValue
) => {
  if (value === undefined || value === null || value === "") {
    return defaultValue;
  }

  const parsedValue = Number(value);

  if (
    !Number.isSafeInteger(parsedValue) ||
    parsedValue < 1
  ) {
    throw new ApiError(
      400,
      `${fieldName} must be a positive integer.`
    );
  }

  return parsedValue;
};

// Normalize storefront Reel filters
const normalizeReelFilters = (filters = {}) => {
  const normalized = {
    page: parsePositiveInteger(filters.page, "page", 1),

    limit: parsePositiveInteger(filters.limit, "limit", 10),

    productId: parsePositiveInteger(
      filters.productId,
      "productId",
      undefined
    ),

    search:
      typeof filters.search === "string"
        ? filters.search.trim()
        : undefined,
  };

  // Keep pagination within the repository's maximum limit.
  normalized.limit = Math.min(normalized.limit, 100);

  return normalized;
};

/* =========================================================
   GET ACTIVE REELS
========================================================= */

const getReels = async (filters = {}) => {
  try {
    const normalizedFilters = normalizeReelFilters(filters);

    const result = await userReelRepository.getActiveReels(
      normalizedFilters
    );

    const reels = result.rows.map((reel) => reel.toJSON());

    return {
      reels,
      pagination: {
        total: result.count,
        page: normalizedFilters.page,
        limit: normalizedFilters.limit,
        totalPages: Math.ceil(
          result.count / normalizedFilters.limit
        ),
      },
    };
  } catch (error) {
    logger.error(`Get reels service error: ${error.message}`);
    throw error;
  }
};

/* =========================================================
   GET ALL ACTIVE REELS
========================================================= */

const getAllReels = async (filters = {}) => {
  try {
    const normalizedFilters = normalizeReelFilters({
      ...filters,
      page: 1,
      limit: 100,
    });

    const reels = await userReelRepository.getAllActiveReels(
      normalizedFilters
    );

    return reels.map((reel) => reel.toJSON());
  } catch (error) {
    logger.error(`Get all reels service error: ${error.message}`);
    throw error;
  }
};

/* =========================================================
   GET ACTIVE REEL BY UUID
========================================================= */

const getReelByUuid = async (uuid) => {
  try {
    if (typeof uuid !== "string" || !uuid.trim()) {
      throw new ApiError(400, "Reel UUID is required.");
    }

    const reel = await userReelRepository.getActiveReelByUuid(
      uuid.trim()
    );

    if (!reel) {
      throw new ApiError(404, "Reel not found.");
    }

    return reel.toJSON();
  } catch (error) {
    logger.error(`Get reel by UUID service error: ${error.message}`);
    throw error;
  }
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  getReels,
  getAllReels,
  getReelByUuid,
};
