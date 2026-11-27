
"use strict";

const { Op } = require("sequelize");

const {
  Review,
  ReviewMedia,
  User,
  Product,
  Order,
  OrderItem,
} = require("../../database/models");

/* =========================================================
   FIND REVIEW BY ID
========================================================= */

const findById = async (id, transaction = null) => {
  return await Review.findByPk(id, {
    transaction,
    include: [
      {
        model: User,
        as: "user",
        attributes: [
          "id",
          "firstName",
          "lastName",
          "email",
          "phone",
        ],
        required: false,
      },
      {
        model: Product,
        as: "product",
        attributes: [
          "id",
          "uuid",
          "name",
          "slug",
          "sku",
          "price",
        ],
        required: false,
      },
      {
        model: Order,
        as: "order",
        attributes: [
          "id",
          "uuid",
          "orderNumber",
        ],
        required: false,
      },
      {
        model: OrderItem,
        as: "orderItem",
        required: false,
      },
      {
        model: ReviewMedia,
        as: "media",
        attributes: [
          "id",
          "uuid",
          "review_id",
          "media_type",
          "media_url",
          "media_public_id",
          "sort_order",
          "createdAt",
        ],
        separate: true,
        required: false,
        order: [
          ["sort_order", "ASC"],
          ["id", "ASC"],
        ],
      },
    ],
  });
};

/* =========================================================
   FIND REVIEW BY UUID
========================================================= */

const findByUuid = async (uuid, transaction = null) => {
  return await Review.findOne({
    where: { uuid },
    transaction,
    include: [
      {
        model: User,
        as: "user",
        attributes: [
          "id",
          "firstName",
          "lastName",
          "email",
          "phone",
        ],
        required: false,
      },
      {
        model: Product,
        as: "product",
        attributes: [
          "id",
          "uuid",
          "name",
          "slug",
          "sku",
          "price",
        ],
        required: false,
      },
      {
        model: Order,
        as: "order",
        attributes: [
          "id",
          "uuid",
          "orderNumber",
        ],
        required: false,
      },
      {
        model: OrderItem,
        as: "orderItem",
        required: false,
      },
      {
        model: ReviewMedia,
        as: "media",
        attributes: [
          "id",
          "uuid",
          "review_id",
          "media_type",
          "media_url",
          "media_public_id",
          "sort_order",
          "createdAt",
        ],
        separate: true,
        required: false,
        order: [
          ["sort_order", "ASC"],
          ["id", "ASC"],
        ],
      },
    ],
  });
};

/* =========================================================
   GET REVIEWS WITH SEARCH, FILTERS & PAGINATION
========================================================= */

const getReviews = async ({
  page = 1,
  limit = 10,
  search = "",
  status,
  rating,
  sortBy = "createdAt",
  sortOrder = "DESC",
} = {}) => {
  page = Math.max(1, Number(page) || 1);
  limit = Math.min(100, Math.max(1, Number(limit) || 10));

  const offset = (page - 1) * limit;
  const where = {};
  const andConditions = [];

  const searchTerm = String(search || "").trim();

  // Status filter
  if (status && status !== "ALL") {
    where.status = status;
  }

  // Rating filter
  if (
    rating !== undefined &&
    rating !== null &&
    rating !== "" &&
    rating !== "ALL"
  ) {
    const ratingValue = Number(rating);

    if (
      Number.isInteger(ratingValue) &&
      ratingValue >= 1 &&
      ratingValue <= 5
    ) {
      where.rating = ratingValue;
    }
  }

  // General search
  if (searchTerm) {
    const searchConditions = [
      {
        title: {
          [Op.like]: `%${searchTerm}%`,
        },
      },
      {
        comment: {
          [Op.like]: `%${searchTerm}%`,
        },
      },
    ];

    const numericSearch = Number(searchTerm);

    if (
      Number.isSafeInteger(numericSearch) &&
      numericSearch > 0
    ) {
      searchConditions.push(
        { id: numericSearch },
        { user_id: numericSearch },
        { product_id: numericSearch },
        { order_id: numericSearch }
      );
    }

    andConditions.push({
      [Op.or]: searchConditions,
    });

    andConditions.push({
      [Op.or]: [
        {
          "$user.firstName$": {
            [Op.like]: `%${searchTerm}%`,
          },
        },
        {
          "$user.lastName$": {
            [Op.like]: `%${searchTerm}%`,
          },
        },
        {
          "$user.email$": {
            [Op.like]: `%${searchTerm}%`,
          },
        },
        {
          "$user.phone$": {
            [Op.like]: `%${searchTerm}%`,
          },
        },
        {
          "$product.name$": {
            [Op.like]: `%${searchTerm}%`,
          },
        },
        {
          "$product.sku$": {
            [Op.like]: `%${searchTerm}%`,
          },
        },
        {
          "$order.orderNumber$": {
            [Op.like]: `%${searchTerm}%`,
          },
        },
      ],
    });
  }

  if (andConditions.length) {
    where[Op.and] = andConditions;
  }

  // Allowed sorting fields
  const allowedSortFields = [
    "rating",
    "status",
    "createdAt",
    "updatedAt",
  ];

  if (!allowedSortFields.includes(sortBy)) {
    sortBy = "createdAt";
  }

  sortOrder =
    String(sortOrder).toUpperCase() === "ASC"
      ? "ASC"
      : "DESC";

  const result = await Review.findAndCountAll({
    where,
    include: [
      {
        model: User,
        as: "user",
        attributes: [
          "id",
          "firstName",
          "lastName",
          "email",
          "phone",
        ],
        required: false,
      },
      {
        model: Product,
        as: "product",
        attributes: [
          "id",
          "uuid",
          "name",
          "slug",
          "sku",
          "price",
        ],
        required: false,
      },
      {
        model: Order,
        as: "order",
        attributes: [
          "id",
          "uuid",
          "orderNumber",
        ],
        required: false,
      },
      {
        model: OrderItem,
        as: "orderItem",
        required: false,
      },
      {
        model: ReviewMedia,
        as: "media",
        attributes: [
          "id",
          "uuid",
          "media_type",
          "media_url",
          "media_public_id",
          "sort_order",
          "createdAt",
        ],
        separate: true,
        required: false,
        order: [
          ["sort_order", "ASC"],
          ["id", "ASC"],
        ],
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
   UPDATE REVIEW
========================================================= */

const updateReview = async (
  review,
  payload,
  transaction = null
) => {
  return await review.update(payload, {
    transaction,
  });
};

/* =========================================================
   DELETE REVIEW
========================================================= */

const deleteReview = async (
  review,
  transaction = null
) => {
  return await review.destroy({
    transaction,
  });
};

/* =========================================================
   REVIEW STATUS COUNTS
========================================================= */

const getReviewStatusCounts = async () => {
  const statuses = [
    "PENDING",
    "APPROVED",
    "HIDDEN",
  ];

  const counts = await Promise.all(
    statuses.map(async (status) => {
      const count = await Review.count({
        where: { status },
      });

      return [status, count];
    })
  );

  const result = Object.fromEntries(counts);

  result.ALL = Object.values(result).reduce(
    (total, count) => total + count,
    0
  );

  return result;
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  findById,
  findByUuid,
  getReviews,
  updateReview,
  deleteReview,
  getReviewStatusCounts,
};
