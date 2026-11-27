
"use strict";

const { sequelize, Order, OrderItem, Product } = require("../../database/models");

const {userReviewRepository, userReviewImageRepository} = require("../../repositories");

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

// Get Review Images
const getImageFiles = (files) => {
  if (!files) return [];

  if (Array.isArray(files.images)) {
    return files.images;
  }

  if (files.images) {
    return [files.images];
  }

  return [];
};

// Get Review Video
const getVideoFile = (files) => {
  if (!files) return null;

  if (Array.isArray(files.video)) {
    return files.video[0] || null;
  }

  return files.video || null;
};

// Validate Review Fields
const validateReviewFields = (payload) => {
  const rating = Number(payload.rating);

  if (
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    throw new ApiError(
      400,
      "Review rating must be between 1 and 5."
    );
  }

  if (
    typeof payload.comment !== "string" ||
    !payload.comment.trim()
  ) {
    throw new ApiError(400, "Review comment is required.");
  }

  if (
    payload.title !== undefined &&
    payload.title !== null &&
    typeof payload.title !== "string"
  ) {
    throw new ApiError(400, "Invalid review title.");
  }

  const title = String(payload.title || "").trim();

  if (title.length > 255) {
    throw new ApiError(
      400,
      "Review title cannot exceed 255 characters."
    );
  }

  return {
    rating,
    title: title || null,
    comment: payload.comment.trim(),
  };
};

// Validate Review Media
const validateReviewMedia = (imageFiles, videoFile) => {
  if (imageFiles.length > 5) {
    throw new ApiError(
      400,
      "You can upload a maximum of 5 review images."
    );
  }

  if (videoFile && !videoFile.mimetype?.startsWith("video/")) {
    throw new ApiError(
      400,
      "Invalid review video file."
    );
  }

  for (const file of imageFiles) {
    if (!file.mimetype?.startsWith("image/")) {
      throw new ApiError(
        400,
        "Only image files are allowed in review images."
      );
    }
  }
};

/* =========================================================
   PURCHASE ELIGIBILITY
========================================================= */

const findEligibleOrderItem = async (
  orderItemUuid,
  userId,
  transaction
) => {
  if (!orderItemUuid) {
    throw new ApiError(
      400,
      "Purchased order item is required."
    );
  }

  // Find the customer's delivered order containing this item.
  const order = await Order.findOne({
    where: {
      userId,
      orderStatus: "DELIVERED",
    },
    include: [
      {
        model: OrderItem,
        as: "items",
        where: {
          uuid: orderItemUuid,
        },
        required: true,
      },
    ],
    transaction,
  });

  if (!order || !order.items || order.items.length === 0) {
    throw new ApiError(
      403,
      "You can review only products from your delivered orders."
    );
  }

  return {
    order,
    orderItem: order.items[0],
  };
};

/* =========================================================
   CREATE REVIEW
========================================================= */

const createReview = async (payload, files, userId) => {
  const transaction = await sequelize.transaction();

  const uploadedFiles = [];
let transactionCommitted = false;

  try {
    const data = validateReviewFields(payload);

    const orderItemUuid =
      payload.orderItemUuid || payload.order_item_uuid;

    // Verify customer ownership and delivered order eligibility.
    const { order, orderItem } = await findEligibleOrderItem(
      orderItemUuid,
      userId,
      transaction
    );

    // Prevent duplicate review for the same order item.
    const existingReview =
      await userReviewRepository.findByOrderItemId(
        orderItem.id,
        transaction
      );

    if (existingReview) {
      throw new ApiError(
        409,
        "You have already submitted a review for this purchased item."
      );
    }

    const imageFiles = getImageFiles(files);
    const videoFile = getVideoFile(files);

    validateReviewMedia(imageFiles, videoFile);

    // Prepare review data.
    const reviewPayload = {
      user_id: userId,
      product_id: orderItem.productId,
      order_id: order.id,
      order_item_id: orderItem.id,
      rating: data.rating,
      title: data.title,
      comment: data.comment,
      status: "PENDING",
    };

    const review = await userReviewRepository.createReview(
      reviewPayload,
      transaction
    );

    // Upload review images.
    const mediaPayloads = [];

    for (let index = 0; index < imageFiles.length; index += 1) {
      const file = imageFiles[index];

      const result = await uploadToCloudinary(file, {
        folder: "marve/reviews/images",
        resourceType: "image",
      });

      uploadedFiles.push({
        url: result.secure_url,
        resourceType: "image",
      });

      mediaPayloads.push({
        review_id: review.id,
        media_type: "IMAGE",
        media_url: result.secure_url,
        media_public_id: result.public_id || null,
        sort_order: index,
      });
    }

    // Upload optional review video.
    if (videoFile) {
      const result = await uploadToCloudinary(videoFile, {
        folder: "marve/reviews/videos",
        resourceType: "video",
      });

      uploadedFiles.push({
        url: result.secure_url,
        resourceType: "video",
      });

      mediaPayloads.push({
        review_id: review.id,
        media_type: "VIDEO",
        media_url: result.secure_url,
        media_public_id: result.public_id || null,
        sort_order: mediaPayloads.length,
      });
    }

    // Save review media records.
    if (mediaPayloads.length > 0) {
      await userReviewImageRepository.createReviewMediaBulk(
        mediaPayloads,
        transaction
      );
    }

  await transaction.commit();
transactionCommitted = true;

    // Return saved review with its associations.
    const savedReview = await userReviewRepository.findByUuid(
      review.uuid
    );

    return savedReview
      ? savedReview.toJSON()
      : review.toJSON();
  } catch (error) {
    if (!transaction.finished) {
      await transaction.rollback();
    }

    if (!transactionCommitted) {
      await cleanupUploadedFiles(uploadedFiles);
    }

    logger.error(error);

    if (isDuplicateError(error)) {
      throw new ApiError(
        409,
        "You have already submitted a review for this purchased item."
      );
    }

    throw error;
  }
};

/* =========================================================
   GET SINGLE USER REVIEW
========================================================= */

const getUserReview = async (uuid, userId) => {
  const review = await userReviewRepository.findByUuidAndUser(
    uuid,
    userId
  );

  if (!review) {
    throw new ApiError(404, "Review not found.");
  }

  return review.toJSON();
};

/* =========================================================
   GET USER REVIEWS
========================================================= */

const getUserReviews = async (query, userId) => {
  const result = await userReviewRepository.getUserReviews({
    ...query,
    userId,
  });

  const page = Number(query.page) || 1;
  const limit = Number(query.limit) || 10;

  return {
    reviews: result.rows.map((review) => review.toJSON()),

    pagination: {
      total: result.count,
      page,
      limit,
      totalPages: Math.ceil(result.count / limit),
    },
  };
};

/* =========================================================
   GET APPROVED PRODUCT REVIEWS
========================================================= */

/* =========================================================
   GET APPROVED PRODUCT REVIEWS
========================================================= */

const getProductReviews = async (productUuid, query = {}) => {
  const product = await Product.findOne({
    where: {
      uuid: productUuid,
      status: "ACTIVE",
    },
    attributes: ["id", "uuid", "name", "slug"],
  });

  if (!product) {
    throw new ApiError(404, "Product not found.");
  }

const result =
  await userReviewRepository.getApprovedReviewsByProductId({
    ...query,
    productId: product.id,
  });

return {
  product: product.toJSON(),

  reviews: result.rows.map((review) => review.toJSON()),

  pagination: {
    total: result.count,
    page: result.page,
    limit: result.limit,
    totalPages: result.totalPages,
  },
};
};

/* =========================================================
   GET PRODUCT REVIEW STATISTICS
========================================================= */

const getProductReviewStats = async (productUuid) => {
  const product = await Product.findOne({
    where: {
      uuid: productUuid,
      status: "ACTIVE",
    },
    attributes: ["id", "uuid", "name", "slug"],
  });

  if (!product) {
    throw new ApiError(404, "Product not found.");
  }

  const stats =
    await userReviewRepository.getProductReviewStats(product.id);

  return {
    product: product.toJSON(),
    ...stats,
  };
};


/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  createReview,
  getUserReview,
  getUserReviews,
  getProductReviews,
  getProductReviewStats,
};
