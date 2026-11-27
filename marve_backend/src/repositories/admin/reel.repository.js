
"use strict";

const { Op } = require("sequelize");

const {
  Reel,
  Product,
  Admin,
} = require("../../database/models");

/* =========================================================
   CREATE REEL
========================================================= */

const createReel = async (payload, transaction) => {
  return await Reel.create(payload, {
    transaction,
  });
};

/* =========================================================
   FIND REEL BY ID
========================================================= */

const findById = async (id) => {
  return await Reel.findByPk(id, {
    include: [
      {
        model: Product,
        as: "product",
        attributes: [
          "id",
          "uuid",
          "name",
          "slug",
          "price",
          "status",
        ],
      },
      {
        model: Admin,
        as: "createdBy",
        attributes: ["id", "name", "email"],
        required: false,
      },
      {
        model: Admin,
        as: "updatedBy",
         attributes: ["id", "name", "email"],
        required: false,
      },
    ],
  });
};

/* =========================================================
   FIND REEL BY UUID
========================================================= */

const findByUuid = async (uuid) => {
  return await Reel.findOne({
    where: { uuid },
    include: [
      {
        model: Product,
        as: "product",
        attributes: [
          "id",
          "uuid",
          "name",
          "slug",
          "price",
          "status",
        ],
      },
      {
        model: Admin,
        as: "createdBy",
         attributes: ["id", "name", "email"],
        required: false,
      },
      {
        model: Admin,
        as: "updatedBy",
         attributes: ["id", "name", "email"],
        required: false,
      },
    ],
  });
};

/* =========================================================
   FIND REEL BY INSTAGRAM URL
========================================================= */

const findByInstagramUrl = async (instagramUrl) => {
  return await Reel.findOne({
    where: {
      instagram_url: instagramUrl,
    },
  });
};

/* =========================================================
   UPDATE REEL
========================================================= */

const updateReel = async (reel, payload, transaction) => {
  return await reel.update(payload, {
    transaction,
  });
};

/* =========================================================
   UPDATE REEL STATUS
========================================================= */

const updateReelStatus = async (uuid, status, userId) => {
  const reel = await Reel.findOne({
    where: { uuid },
  });

  if (!reel) {
    return null;
  }

  return await reel.update({
    status,
    updated_by: userId,
  });
};

/* =========================================================
   DELETE REEL
========================================================= */

const deleteReel = async (reel, transaction) => {
  return await reel.destroy({
    transaction,
  });
};

/* =========================================================
   GET REELS
========================================================= */

const getReels = async ({
  page = 1,
  limit = 10,
  search = "",
  status,
  productId,
  sortBy = "sort_order",
  sortOrder = "ASC",
}) => {
  page = Math.max(1, Number(page) || 1);
  limit = Math.max(1, Number(limit) || 10);

  const offset = (page - 1) * limit;
  const where = {};

  /* -------------------------
     Search
  ------------------------- */

  const searchTerm = String(search || "").trim();

  if (searchTerm) {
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
      {
        instagram_url: {
          [Op.like]: `%${searchTerm}%`,
        },
      },
      {
        uuid: {
          [Op.like]: `%${searchTerm}%`,
        },
      },
    ];
  }

  /* -------------------------
     Filter by Status
  ------------------------- */

  if (status) {
    where.status = status;
  }

  /* -------------------------
     Filter by Product
  ------------------------- */

  if (
    productId !== undefined &&
    productId !== null &&
    productId !== ""
  ) {
    where.product_id = productId;
  }

  /* -------------------------
     Sorting
  ------------------------- */

  const allowedSortFields = [
    "title",
    "status",
    "sort_order",
    "createdAt",
    "updatedAt",
  ];

  if (!allowedSortFields.includes(sortBy)) {
    sortBy = "sort_order";
  }

  sortOrder =
    String(sortOrder).toUpperCase() === "DESC"
      ? "DESC"
      : "ASC";

  /* -------------------------
     Fetch Reels
  ------------------------- */

  const result = await Reel.findAndCountAll({
    where,

    include: [
      {
        model: Product,
        as: "product",
        attributes: [
          "id",
          "uuid",
          "name",
          "slug",
          "price",
          "status",
        ],
        required: false,
      },
      {
        model: Admin,
        as: "createdBy",
        attributes: ["id", "name", "email"],
        required: false,
      },
      {
        model: Admin,
        as: "updatedBy",
         attributes: ["id", "name", "email"],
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

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  createReel,
  findById,
  findByUuid,
  findByInstagramUrl,
  updateReel,
  updateReelStatus,
  deleteReel,
  getReels,
};
