
"use strict";

const { Op, fn, col, literal } = require("sequelize");

const {
  Review,
  ReviewMedia,
  User,
  Product,
  ProductImage,
  Order,
  OrderItem,
} = require("../../database/models");

// Create Review
const createReview = async (payload, transaction) => {
  return await Review.create(payload, {
    transaction,
  });
};

// Find Review By ID
const findById = async (id, transaction) => {
  return await Review.findByPk(id, {
    transaction,
    include: [
      {
        model: User,
        as: "user",
        attributes: ["id"],
      },
      {
        model: Product,
        as: "product",
        attributes: ["id", "uuid", "name", "slug", "sku", "price"],
        include: [
          {
            model: ProductImage,
            as: "images",
            attributes: [
              "id",
              "uuid",
              "image_url",
              "alt_text",
              "is_primary",
              "sort_order",
            ],
            separate: true,
            order: [
              ["sort_order", "ASC"],
              ["id", "ASC"],
            ],
          },
        ],
      },
      {
        model: Order,
        as: "order",
        attributes: ["id", "uuid"],
      },
      {
        model: OrderItem,
        as: "orderItem",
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
        order: [
          ["sort_order", "ASC"],
          ["id", "ASC"],
        ],
      },
    ],
  });
};

// Find Review By UUID
const findByUuid = async (uuid, transaction) => {
  return await Review.findOne({
    where: { uuid },
    transaction,
    include: [
      {
        model: User,
        as: "user",
        attributes: ["id"],
      },
      {
        model: Product,
        as: "product",
        attributes: ["id", "uuid", "name", "slug", "sku", "price"],
        include: [
          {
            model: ProductImage,
            as: "images",
            attributes: [
              "id",
              "uuid",
              "image_url",
              "alt_text",
              "is_primary",
              "sort_order",
            ],
            separate: true,
            order: [
              ["sort_order", "ASC"],
              ["id", "ASC"],
            ],
          },
        ],
      },
      {
        model: Order,
        as: "order",
        attributes: ["id", "uuid"],
      },
      {
        model: OrderItem,
        as: "orderItem",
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
        order: [
          ["sort_order", "ASC"],
          ["id", "ASC"],
        ],
      },
    ],
  });
};

// Find Review By Order Item ID
const findByOrderItemId = async (orderItemId, transaction) => {
  return await Review.findOne({
    where: {
      order_item_id: orderItemId,
    },
    transaction,
  });
};

// Find Review By User And Order Item
const findByUserAndOrderItem = async (
  userId,
  orderItemId,
  transaction
) => {
  return await Review.findOne({
    where: {
      user_id: userId,
      order_item_id: orderItemId,
    },
    transaction,
  });
};

// Find Review By UUID And User ID
const findByUuidAndUser = async (
  uuid,
  userId,
  transaction
) => {
  return await Review.findOne({
    where: {
      uuid,
      user_id: userId,
    },
    transaction,
    include: [
      {
        model: Product,
        as: "product",
        attributes: ["id", "uuid", "name", "slug", "sku"],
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
        ],
        separate: true,
        order: [
          ["sort_order", "ASC"],
          ["id", "ASC"],
        ],
      },
    ],
  });
};

// Update Review
const updateReview = async (review, payload, transaction) => {
  return await review.update(payload, {
    transaction,
  });
};

// Delete Review
const deleteReview = async (review, transaction) => {
  return await review.destroy({
    transaction,
  });
};

// Get User Reviews
const getUserReviews = async ({
  userId,
  page = 1,
  limit = 10,
  status,
  search = "",
  sortBy = "createdAt",
  sortOrder = "DESC",
}) => {
  page = Math.max(1, Number(page) || 1);
  limit = Math.max(1, Number(limit) || 10);

  const offset = (page - 1) * limit;
  const where = {
    user_id: userId,
  };

  // Filter by review status
  if (status) {
    where.status = status;
  }

  // Search by review title or comment
  const searchTerm = String(search || "").trim();

  if (searchTerm) {
    where[Op.or] = [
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
    String(sortOrder).toUpperCase() === "ASC" ? "ASC" : "DESC";

  const result = await Review.findAndCountAll({
    where,
    include: [
      {
        model: Product,
        as: "product",
        attributes: ["id", "uuid", "name", "slug", "sku", "price"],
        include: [
          {
            model: ProductImage,
            as: "images",
            attributes: [
              "id",
              "uuid",
              "image_url",
              "alt_text",
              "is_primary",
              "sort_order",
            ],
            separate: true,
            order: [
              ["sort_order", "ASC"],
              ["id", "ASC"],
            ],
          },
        ],
      },
      {
        model: Order,
        as: "order",
        attributes: ["id", "uuid"],
      },
      {
        model: OrderItem,
        as: "orderItem",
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

// Get Approved Reviews By Product ID
const getApprovedReviewsByProductId = async ({
  productId,
  page = 1,
  limit = 10,
  sortBy = "createdAt",
  sortOrder = "DESC",
}) => {
  page = Math.max(1, Number(page) || 1);
  limit = Math.max(1, Number(limit) || 10);

  const offset = (page - 1) * limit;

  const allowedSortFields = [
    "rating",
    "createdAt",
  ];

  if (!allowedSortFields.includes(sortBy)) {
    sortBy = "createdAt";
  }

  const sortConfig = {
  newest: ["createdAt", "DESC"],
  oldest: ["createdAt", "ASC"],
  highest: ["rating", "DESC"],
  lowest: ["rating", "ASC"],
};

const [sortField, sortDirection] =
  sortConfig[sortBy] || sortConfig.newest;

  const result = await Review.findAndCountAll({
    where: {
      product_id: productId,
      status: "APPROVED",
    },
    attributes: [
      "id",
      "uuid",
      "user_id",
      "product_id",
      "rating",
      "title",
      "comment",
      "createdAt",
    ],
    include: [
{
  model: User,
  as: "user",
  attributes: ["id", "firstName", "lastName"],
},
      {
        model: ReviewMedia,
        as: "media",
        attributes: [
          "id",
          "uuid",
          "media_type",
          "media_url",
          "sort_order",
        ],
        separate: true,
        order: [
  [sortField, sortDirection],
  ["id", "DESC"],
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

// Get Product Review Statistics

// Get Product Review Statistics
const getProductReviewStats = async (productId) => {
  const result = await Review.findOne({
    where: {
      product_id: productId,
      status: {
        [Op.in]: ["PENDING", "APPROVED"],
      },
    },
    attributes: [
      [fn("COUNT", col("id")), "totalReviews"],
      [fn("AVG", col("rating")), "averageRating"],
      [
        fn(
          "SUM",
          literal("CASE WHEN rating = 5 THEN 1 ELSE 0 END")
        ),
        "fiveStar",
      ],
      [
        fn(
          "SUM",
          literal("CASE WHEN rating = 4 THEN 1 ELSE 0 END")
        ),
        "fourStar",
      ],
      [
        fn(
          "SUM",
          literal("CASE WHEN rating = 3 THEN 1 ELSE 0 END")
        ),
        "threeStar",
      ],
      [
        fn(
          "SUM",
          literal("CASE WHEN rating = 2 THEN 1 ELSE 0 END")
        ),
        "twoStar",
      ],
      [
        fn(
          "SUM",
          literal("CASE WHEN rating = 1 THEN 1 ELSE 0 END")
        ),
        "oneStar",
      ],
    ],
    raw: true,
  });

  return {
    totalReviews: Number(result?.totalReviews || 0),
    averageRating: Number(
      Number(result?.averageRating || 0).toFixed(1)
    ),
    ratingCounts: {
      5: Number(result?.fiveStar || 0),
      4: Number(result?.fourStar || 0),
      3: Number(result?.threeStar || 0),
      2: Number(result?.twoStar || 0),
      1: Number(result?.oneStar || 0),
    },
  };
};


module.exports = {
  createReview,
  findById,
  findByUuid,
  findByOrderItemId,
  findByUserAndOrderItem,
  findByUuidAndUser,
  updateReview,
  deleteReview,
  getUserReviews,
  getApprovedReviewsByProductId,
  getProductReviewStats,
};
