
"use strict";

const { sequelize } = require("../../database/models");

const {
  adminReelRepository,
  adminProductRepository,
} = require("../../repositories");

const {
  uploadToCloudinary,
  deleteCloudinaryFile,
} = require("../../helpers/cloudinary.helper");

const ApiError = require("../../utils/ApiError");
const logger = require("../../utils/winston.util");

/* =========================================================
   COMMON HELPERS
========================================================= */

const isDuplicateError = (error) =>
  error.name === "SequelizeUniqueConstraintError";

const cleanupUploadedFiles = async (files) => {
  for (const file of files) {
    try {
      await deleteCloudinaryFile(file.url, file.resourceType);
    } catch (error) {
      logger.error(error);
    }
  }
};

const deleteOldFiles = async (files) => {
  await cleanupUploadedFiles(files);
};

const getFile = (files, fieldName) => {
  if (!files || !files[fieldName]) {
    return null;
  }

  if (Array.isArray(files[fieldName])) {
    return files[fieldName][0] || null;
  }

  return files[fieldName];
};

const normalizeBoolean = (value) =>
  value === true ||
  value === "true" ||
  value === 1 ||
  value === "1";

/* =========================================================
   VALIDATE INSTAGRAM URL
========================================================= */


/* =========================================================
   VALIDATE INSTAGRAM URL
========================================================= */

const validateInstagramUrl = (value) => {
  if (typeof value !== "string" || !value.trim()) {
    throw new ApiError(400, "Instagram Reel URL is required.");
  }

  const instagramUrl = value.trim();

  let parsedUrl;

  try {
    parsedUrl = new URL(instagramUrl);
  } catch {
    throw new ApiError(
      400,
      "Please provide a valid Instagram Reel URL."
    );
  }

  const hostname = parsedUrl.hostname.toLowerCase();

  const allowedHosts = [
    "instagram.com",
    "www.instagram.com",
    "m.instagram.com",
  ];

  const validPath =
    /^\/(?:reel|reels|p)\/[A-Za-z0-9_-]+\/?$/i;

  if (
    parsedUrl.protocol !== "https:" ||
    !allowedHosts.includes(hostname) ||
    !validPath.test(parsedUrl.pathname)
  ) {
    throw new ApiError(
      400,
      "Please provide a valid Instagram Reel URL."
    );
  }

  return instagramUrl;
};


/* =========================================================
   VALIDATE REEL FIELDS
========================================================= */

const validateReelFields = (payload, { isUpdate = false } = {}) => {
  if (!isUpdate || payload.title !== undefined) {
    if (typeof payload.title !== "string" || !payload.title.trim()) {
      throw new ApiError(400, "Reel title is required.");
    }

    payload.title = payload.title.trim();

    if (payload.title.length > 150) {
      throw new ApiError(400, "Reel title cannot exceed 150 characters.");
    }
  }

  if (payload.subtitle !== undefined) {
    if (payload.subtitle === null || payload.subtitle === "") {
      payload.subtitle = null;
    } else {
      if (typeof payload.subtitle !== "string") {
        throw new ApiError(400, "Invalid reel subtitle.");
      }

      payload.subtitle = payload.subtitle.trim() || null;

      if (payload.subtitle && payload.subtitle.length > 255) {
        throw new ApiError(
          400,
          "Reel subtitle cannot exceed 255 characters."
        );
      }
    }
  }

  if (!isUpdate || payload.instagram_url !== undefined) {
    payload.instagram_url = validateInstagramUrl(
      payload.instagram_url
    );
  }

  if (payload.status !== undefined) {
    if (!["ACTIVE", "INACTIVE"].includes(payload.status)) {
      throw new ApiError(400, "Invalid reel status.");
    }
  }

  if (payload.sort_order !== undefined) {
    const sortOrder = Number(payload.sort_order);

    if (!Number.isInteger(sortOrder) || sortOrder < 0) {
      throw new ApiError(
        400,
        "Sort order must be a non-negative integer."
      );
    }

    payload.sort_order = sortOrder;
  }

  if (payload.product_id !== undefined) {
    const productId = Number(payload.product_id);

    if (!Number.isInteger(productId) || productId <= 0) {
      throw new ApiError(400, "Please select a valid product.");
    }

    payload.product_id = productId;
  }
};

/* =========================================================
   VALIDATE RELATED PRODUCT
========================================================= */

const validateProduct = async (productId) => {
  if (!productId) {
    throw new ApiError(400, "Reel product is required.");
  }

  const product = await adminProductRepository.findById(productId);

  if (!product) {
    throw new ApiError(404, "Selected product not found.");
  }

  if (product.status !== "ACTIVE") {
    throw new ApiError(
      400,
      "An inactive product cannot be linked to a reel."
    );
  }

  return product;
};

/* =========================================================
   CHECK DUPLICATE INSTAGRAM URL
========================================================= */

const validateUniqueInstagramUrl = async (
  instagramUrl,
  currentReelId = null
) => {
  const existingReel =
    await adminReelRepository.findByInstagramUrl(instagramUrl);

  if (
    existingReel &&
    (
      currentReelId === null ||
      String(existingReel.id) !== String(currentReelId)
    )
  ) {
    throw new ApiError(
      409,
      "This Instagram Reel URL is already in use."
    );
  }
};

/* =========================================================
   CREATE REEL
========================================================= */

const createReel = async (payload, files, userId) => {
  const transaction = await sequelize.transaction();
  const uploadedFiles = [];

  try {
    const data = { ...payload };

    validateReelFields(data);

    await validateProduct(data.product_id);

    await validateUniqueInstagramUrl(data.instagram_url);

    const videoFile = getFile(files, "video");
    const thumbnailFile = getFile(files, "thumbnail");

    if (!videoFile) {
      throw new ApiError(400, "Reel video is required.");
    }

    // Upload Reel video to Cloudinary
    const videoResult = await uploadToCloudinary(videoFile, {
      folder: "marve/reels/videos",
      resourceType: "video",
    });

    uploadedFiles.push({
      url: videoResult.secure_url,
      resourceType: "video",
    });

    data.video_url = videoResult.secure_url;
    data.video_public_id = videoResult.public_id || null;

    // Upload optional thumbnail
    if (thumbnailFile) {
      const thumbnailResult = await uploadToCloudinary(
        thumbnailFile,
        {
          folder: "marve/reels/thumbnails",
          resourceType: "image",
        }
      );

      uploadedFiles.push({
        url: thumbnailResult.secure_url,
        resourceType: "image",
      });

      data.thumbnail_url = thumbnailResult.secure_url;
      data.thumbnail_public_id = thumbnailResult.public_id || null;
    }

    // Do not accept media URLs directly from request payload
    delete data.video;
    delete data.thumbnail;

    data.created_by = userId;
    data.updated_by = userId;

    const reel = await adminReelRepository.createReel(
      data,
      transaction
    );

    await transaction.commit();

    const savedReel = await adminReelRepository.findByUuid(
      reel.uuid
    );

    return savedReel ? savedReel.toJSON() : reel.toJSON();
  } catch (error) {
    if (!transaction.finished) {
      await transaction.rollback();
    }

    await cleanupUploadedFiles(uploadedFiles);

    logger.error(error);

    if (isDuplicateError(error)) {
      throw new ApiError(
        409,
        "A reel with the same unique field already exists."
      );
    }

    throw error;
  }
};

/* =========================================================
   UPDATE REEL
========================================================= */

const updateReel = async (uuid, payload, files, userId) => {
  const transaction = await sequelize.transaction();

  const uploadedFiles = [];
  const oldFilesToDelete = [];

  try {
    const reel = await adminReelRepository.findByUuid(uuid);

    if (!reel) {
      throw new ApiError(404, "Reel not found.");
    }

    const data = { ...payload };

    validateReelFields(data, { isUpdate: true });

    const productId =
      data.product_id !== undefined
        ? data.product_id
        : reel.product_id;

    if (data.product_id !== undefined) {
      await validateProduct(productId);
    }

    if (data.instagram_url !== undefined) {
      await validateUniqueInstagramUrl(
        data.instagram_url,
        reel.id
      );
    }

    const videoFile = getFile(files, "video");
    const thumbnailFile = getFile(files, "thumbnail");

    // Replace existing video if a new video is uploaded
    if (videoFile) {
      const videoResult = await uploadToCloudinary(videoFile, {
        folder: "marve/reels/videos",
        resourceType: "video",
      });

      uploadedFiles.push({
        url: videoResult.secure_url,
        resourceType: "video",
      });

      if (reel.video_url) {
        oldFilesToDelete.push({
          url: reel.video_url,
          resourceType: "video",
        });
      }

      data.video_url = videoResult.secure_url;
      data.video_public_id = videoResult.public_id || null;
    }

    // Replace existing thumbnail if a new thumbnail is uploaded
    if (thumbnailFile) {
      const thumbnailResult = await uploadToCloudinary(
        thumbnailFile,
        {
          folder: "marve/reels/thumbnails",
          resourceType: "image",
        }
      );

      uploadedFiles.push({
        url: thumbnailResult.secure_url,
        resourceType: "image",
      });

      if (reel.thumbnail_url) {
        oldFilesToDelete.push({
          url: reel.thumbnail_url,
          resourceType: "image",
        });
      }

      data.thumbnail_url = thumbnailResult.secure_url;
      data.thumbnail_public_id =
        thumbnailResult.public_id || null;
    }

    delete data.video;
    delete data.thumbnail;

    data.updated_by = userId;

    await adminReelRepository.updateReel(
      reel,
      data,
      transaction
    );

    await transaction.commit();

    // Delete old media only after successful database update
    await deleteOldFiles(oldFilesToDelete);

    const updatedReel = await adminReelRepository.findByUuid(uuid);

    return updatedReel
      ? updatedReel.toJSON()
      : reel.toJSON();
  } catch (error) {
    if (!transaction.finished) {
      await transaction.rollback();
    }

    await cleanupUploadedFiles(uploadedFiles);

    logger.error(error);

    if (isDuplicateError(error)) {
      throw new ApiError(
        409,
        "A reel with the same unique field already exists."
      );
    }

    throw error;
  }
};

/* =========================================================
   UPDATE REEL STATUS
========================================================= */

const updateReelStatus = async (uuid, status, userId) => {
  const transaction = await sequelize.transaction();

  try {
    const reel = await adminReelRepository.findByUuid(uuid);

    if (!reel) {
      throw new ApiError(404, "Reel not found.");
    }

    if (!["ACTIVE", "INACTIVE"].includes(status)) {
      throw new ApiError(400, "Invalid reel status.");
    }

    await adminReelRepository.updateReel(
      reel,
      {
        status,
        updated_by: userId,
      },
      transaction
    );

    await transaction.commit();

    const updatedReel = await adminReelRepository.findByUuid(uuid);

    return updatedReel
      ? updatedReel.toJSON()
      : reel.toJSON();
  } catch (error) {
    if (!transaction.finished) {
      await transaction.rollback();
    }

    logger.error(error);
    throw error;
  }
};

/* =========================================================
   GET SINGLE REEL
========================================================= */

const getReel = async (uuid) => {
  const reel = await adminReelRepository.findByUuid(uuid);

  if (!reel) {
    throw new ApiError(404, "Reel not found.");
  }

  return reel.toJSON();
};

/* =========================================================
   GET REEL LIST
========================================================= */

const getReels = async (query) => {
  const result = await adminReelRepository.getReels(query);

  return {
    ...result,
    rows: result.rows.map((reel) => reel.toJSON()),
  };
};

/* =========================================================
   DELETE REEL
========================================================= */

const deleteReel = async (uuid) => {
  const transaction = await sequelize.transaction();

  try {
    const reel = await adminReelRepository.findByUuid(uuid);

    if (!reel) {
      throw new ApiError(404, "Reel not found.");
    }

    const mediaToDelete = [];

    if (reel.video_url) {
      mediaToDelete.push({
        url: reel.video_url,
        resourceType: "video",
      });
    }

    if (reel.thumbnail_url) {
      mediaToDelete.push({
        url: reel.thumbnail_url,
        resourceType: "image",
      });
    }

    await adminReelRepository.deleteReel(
      reel,
      transaction
    );

    await transaction.commit();

    await deleteOldFiles(mediaToDelete);

    return true;
  } catch (error) {
    if (!transaction.finished) {
      await transaction.rollback();
    }

    logger.error(error);
    throw error;
  }
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  createReel,
  updateReel,
  updateReelStatus,
  getReel,
  getReels,
  deleteReel,
};
