
"use strict";

const { Op } = require("sequelize");

const {
  ReviewMedia,
  Review,
} = require("../../database/models");

// Create Review Media
const createReviewMedia = async (payload, transaction) => {
  return await ReviewMedia.create(payload, {
    transaction,
  });
};

// Create Multiple Review Media
const createReviewMediaBulk = async (media, transaction) => {
  if (!Array.isArray(media) || media.length === 0) {
    return [];
  }

  return await ReviewMedia.bulkCreate(media, {
    transaction,
    validate: true,
  });
};

// Find Media By ID
const findById = async (id, transaction) => {
  return await ReviewMedia.findByPk(id, {
    transaction,
    include: [
      {
        model: Review,
        as: "review",
        attributes: [
          "id",
          "uuid",
          "user_id",
          "product_id",
          "order_id",
          "order_item_id",
          "rating",
          "status",
        ],
      },
    ],
  });
};

// Find Media By UUID
const findByUuid = async (uuid, transaction) => {
  return await ReviewMedia.findOne({
    where: { uuid },
    transaction,
    include: [
      {
        model: Review,
        as: "review",
        attributes: [
          "id",
          "uuid",
          "user_id",
          "product_id",
          "order_id",
          "order_item_id",
          "status",
        ],
      },
    ],
  });
};

// Get Media By Review ID
const getMediaByReviewId = async (reviewId, transaction) => {
  return await ReviewMedia.findAll({
    where: {
      review_id: reviewId,
    },
    transaction,
    order: [
      ["sort_order", "ASC"],
      ["id", "ASC"],
    ],
  });
};

// Get Media By Review UUID
const getMediaByReviewUuid = async (reviewUuid, transaction) => {
  return await ReviewMedia.findAll({
    include: [
      {
        model: Review,
        as: "review",
        attributes: [],
        where: {
          uuid: reviewUuid,
        },
        required: true,
      },
    ],
    transaction,
    order: [
      ["sort_order", "ASC"],
      ["id", "ASC"],
    ],
  });
};

// Get Media By Review And Type
const getMediaByReviewAndType = async (
  reviewId,
  mediaType,
  transaction
) => {
  return await ReviewMedia.findAll({
    where: {
      review_id: reviewId,
      media_type: mediaType,
    },
    transaction,
    order: [
      ["sort_order", "ASC"],
      ["id", "ASC"],
    ],
  });
};

// Find Media By Review And UUID
const findByReviewAndUuid = async (
  reviewId,
  uuid,
  transaction
) => {
  return await ReviewMedia.findOne({
    where: {
      review_id: reviewId,
      uuid,
    },
    transaction,
  });
};

// Update Review Media
const updateReviewMedia = async (media, payload, transaction) => {
  return await media.update(payload, {
    transaction,
  });
};

// Delete Review Media
const deleteReviewMedia = async (media, transaction) => {
  return await media.destroy({
    transaction,
  });
};

// Delete Media By UUID
const deleteReviewMediaByUuid = async (uuid, transaction) => {
  const media = await ReviewMedia.findOne({
    where: { uuid },
    transaction,
  });

  if (!media) {
    return null;
  }

  await media.destroy({
    transaction,
  });

  return media;
};

// Delete All Media Of A Review
const deleteMediaByReviewId = async (reviewId, transaction) => {
  return await ReviewMedia.destroy({
    where: {
      review_id: reviewId,
    },
    transaction,
  });
};

// Get Paginated Review Media
const getReviewMedia = async ({
  page = 1,
  limit = 10,
  reviewId,
  mediaType,
  search = "",
  sortBy = "sort_order",
  sortOrder = "ASC",
}) => {
  page = Math.max(1, Number(page) || 1);
  limit = Math.max(1, Number(limit) || 10);

  const offset = (page - 1) * limit;
  const where = {};

  // Filter by review
  if (
    reviewId !== undefined &&
    reviewId !== null &&
    reviewId !== ""
  ) {
    where.review_id = reviewId;
  }

  // Filter by media type
  if (mediaType) {
    where.media_type = mediaType;
  }

  // Search by media URL or public ID
  const searchTerm = String(search || "").trim();

  if (searchTerm) {
    where[Op.or] = [
      {
        media_url: {
          [Op.like]: `%${searchTerm}%`,
        },
      },
      {
        media_public_id: {
          [Op.like]: `%${searchTerm}%`,
        },
      },
    ];
  }

  const allowedSortFields = [
    "media_type",
    "media_url",
    "sort_order",
    "createdAt",
    "updatedAt",
  ];

  if (!allowedSortFields.includes(sortBy)) {
    sortBy = "sort_order";
  }

  sortOrder =
    String(sortOrder).toUpperCase() === "DESC" ? "DESC" : "ASC";

  const result = await ReviewMedia.findAndCountAll({
    where,
    include: [
      {
        model: Review,
        as: "review",
        attributes: [
          "id",
          "uuid",
          "user_id",
          "product_id",
          "rating",
          "status",
        ],
        required: false,
      },
    ],
    distinct: true,
    col: "id",
    offset,
    limit,
    order: [
      [sortBy, sortOrder],
      ["id", "DESC"],
    ],
  });

  return {
    count: result.count,
    rows: result.rows,
    page,
    limit,
    totalPages: Math.ceil(result.count / limit),
  };
};

module.exports = {
  createReviewMedia,
  createReviewMediaBulk,
  findById,
  findByUuid,
  getMediaByReviewId,
  getMediaByReviewUuid,
  getMediaByReviewAndType,
  findByReviewAndUuid,
  updateReviewMedia,
  deleteReviewMedia,
  deleteReviewMediaByUuid,
  deleteMediaByReviewId,
  getReviewMedia,
};
