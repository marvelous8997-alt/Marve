
"use strict";

const { Reel, Product } = require("../../database/models");

/* =========================================================
   ATTRIBUTES
========================================================= */

/* -------------------------
   Reel Attributes
------------------------- */

const REEL_ATTRIBUTES = [
  "id",
  "uuid",
  "title",
  "subtitle",
  "instagram_url",
  "video_url",
  "thumbnail_url",
  "product_id",
  "status",
  "sort_order",
  "createdAt",
  "updatedAt",
];

/* -------------------------
   Product Attributes
------------------------- */

const PRODUCT_ATTRIBUTES = [
  "id",
  "uuid",
  "name",
  "slug",
  "price",
  "compare_at_price",
  "status",
  "featured",
  "is_new_arrival",
  "is_bestseller",
  "is_sale",
];

/* =========================================================
   INCLUDES
========================================================= */

const REEL_INCLUDES = [
  {
    model: Product,
    as: "product",
    attributes: PRODUCT_ATTRIBUTES,
    required: true,
    where: {
      status: "ACTIVE",
    },
  },
];

/* =========================================================
   HELPERS
========================================================= */

/* -------------------------
   Build Reel Where
------------------------- */

const buildReelWhere = (filters = {}) => {
  const where = {
    status: "ACTIVE",
  };

  // Optional search by title or subtitle
  if (filters.search && String(filters.search).trim()) {
    const { Op } = require("sequelize");

    const searchTerm = String(filters.search).trim();

    where[Op.or] = [
      {
        title: {
          [Op.like]: `%${searchTerm}%`,
        },
      },
      {
        subtitle: {
          [Op.like]: `%${searchTerm}%`,
        },
      },
    ];
  }

  // Optional product filter
  if (
    filters.productId !== undefined &&
    filters.productId !== null &&
    filters.productId !== ""
  ) {
    where.product_id = filters.productId;
  }

  return where;
};

/* =========================================================
   GET ACTIVE REELS
========================================================= */

// Get active reels with product details and pagination
const getActiveReels = async (filters = {}) => {
  const where = buildReelWhere(filters);

  const page = Math.max(
    1,
    Number.parseInt(filters.page, 10) || 1
  );

  const limit = Math.min(
    100,
    Math.max(
      1,
      Number.parseInt(filters.limit, 10) || 10
    )
  );

  const offset = (page - 1) * limit;

  const result = await Reel.findAndCountAll({
    where,

    attributes: REEL_ATTRIBUTES,

    include: REEL_INCLUDES,

    distinct: true,
    col: "id",

    limit,
    offset,

    order: [
      ["sort_order", "ASC"],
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

/* =========================================================
   GET ALL ACTIVE REELS
========================================================= */

// Get all active reels without pagination
const getAllActiveReels = async (filters = {}) => {
  const where = buildReelWhere(filters);

  return await Reel.findAll({
    where,

    attributes: REEL_ATTRIBUTES,

    include: REEL_INCLUDES,

    order: [
      ["sort_order", "ASC"],
      ["id", "DESC"],
    ],
  });
};

/* =========================================================
   GET ACTIVE REEL BY UUID
========================================================= */

// Get a single active reel by UUID
const getActiveReelByUuid = async (uuid) => {
  return await Reel.findOne({
    where: {
      uuid,
      status: "ACTIVE",
    },

    attributes: REEL_ATTRIBUTES,

    include: REEL_INCLUDES,
  });
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  getActiveReels,
  getAllActiveReels,
  getActiveReelByUuid,
};
