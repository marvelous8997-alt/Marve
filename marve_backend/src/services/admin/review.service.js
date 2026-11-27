
"use strict";

const { sequelize } = require("../../database/models");

const {adminReviewRepository} = require("../../repositories");

const ApiError = require("../../utils/ApiError");
const logger = require("../../utils/winston.util");

/* =========================================================
   CONSTANTS
========================================================= */

const REVIEW_STATUSES = [
  "PENDING",
  "APPROVED",
  "HIDDEN",
];

const REVIEW_RATINGS = [1, 2, 3, 4, 5];

/* =========================================================
   HELPERS
========================================================= */

// Normalize review identifier.
const normalizeIdentifier = (value) => {
  if (
    value === undefined ||
    value === null ||
    String(value).trim() === ""
  ) {
    throw new ApiError(400, "Review identifier is required.");
  }

  return String(value).trim();
};

// Get customer full name.
const getCustomerName = (user) => {
  if (!user) {
    return "Customer";
  }

  const firstName = String(user.firstName || "").trim();
  const lastName = String(user.lastName || "").trim();

  return [firstName, lastName]
    .filter(Boolean)
    .join(" ") || "Customer";
};

// Serialize review response for admin frontend.
const serializeReview = (review) => {
  if (!review) {
    return null;
  }

  const data =
    typeof review.toJSON === "function"
      ? review.toJSON()
      : review;

  const user = data.user || {};
  const product = data.product || {};
  const order = data.order || {};

  const media = Array.isArray(data.media)
    ? data.media
    : [];

  return {
    ...data,

    // Review identifiers.
    id: data.id,
    uuid: data.uuid,

    // Customer details.
    customerId: data.user_id ?? user.id ?? null,
    customerName: getCustomerName(user),
    customerEmail: user.email || null,
    customerPhone: user.phone || null,

    // Product details.
    productId: data.product_id ?? product.id ?? null,
    productName: product.name || "Product",
    productSlug: product.slug || null,
    productImage: null,
    productSku: product.sku || null,
    productPrice: Number(product.price || 0),

    // Order details.
    orderId: data.order_id ?? order.id ?? null,
    orderNumber: order.orderNumber || null,

    // Review information.
    rating: Number(data.rating || 0),
    title: data.title || "",
    comment: data.comment || "",
    status: data.status,

    // Review media.
    media: media.map((item) => {
      const mediaData =
        typeof item.toJSON === "function"
          ? item.toJSON()
          : item;

      return {
        ...mediaData,
        id: mediaData.id,
        uuid: mediaData.uuid,
        mediaType: mediaData.media_type,
        mediaUrl: mediaData.media_url,
        mediaPublicId: mediaData.media_public_id || null,
        sortOrder: Number(mediaData.sort_order || 0),
        createdAt: mediaData.createdAt || null,
      };
    }),

    createdAt: data.createdAt || null,
    updatedAt: data.updatedAt || null,
  };
};

// Validate list query.
const validateListQuery = (query = {}) => {
  const normalized = { ...query };

  if (
    normalized.status &&
    normalized.status !== "ALL" &&
    !REVIEW_STATUSES.includes(normalized.status)
  ) {
    throw new ApiError(400, "Invalid review status filter.");
  }

  if (
    normalized.rating !== undefined &&
    normalized.rating !== null &&
    normalized.rating !== "" &&
    normalized.rating !== "ALL"
  ) {
    const rating = Number(normalized.rating);

    if (
      !Number.isInteger(rating) ||
      !REVIEW_RATINGS.includes(rating)
    ) {
      throw new ApiError(400, "Invalid review rating filter.");
    }

    normalized.rating = rating;
  }

  const allowedSortFields = [
    "rating",
    "status",
    "createdAt",
    "updatedAt",
  ];

  if (
    normalized.sortBy &&
    !allowedSortFields.includes(normalized.sortBy)
  ) {
    throw new ApiError(400, "Invalid review sorting field.");
  }

  if (
    normalized.sortOrder &&
    !["ASC", "DESC"].includes(
      String(normalized.sortOrder).toUpperCase()
    )
  ) {
    throw new ApiError(400, "Invalid review sorting order.");
  }

  return normalized;
};

// Fetch review using numeric ID or UUID.
const findReviewByIdentifier = async (
  identifier,
  transaction = null
) => {
  const value = normalizeIdentifier(identifier);

  return /^\d+$/.test(value)
    ? await adminReviewRepository.findById(
        Number(value),
        transaction
      )
    : await adminReviewRepository.findByUuid(
        value,
        transaction
      );
};

/* =========================================================
   GET REVIEW LIST
========================================================= */

const getReviews = async (query = {}) => {
  try {
    const filters = validateListQuery(query);

    const result = await adminReviewRepository.getReviews(
      filters
    );

    return {
      count: result.count,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
      rows: result.rows.map(serializeReview),
    };
  } catch (error) {
    logger.error("Admin get reviews failed:", error);
    throw error;
  }
};

/* =========================================================
   GET REVIEW DETAILS
========================================================= */

const getReview = async (identifier) => {
  try {
    const review = await findReviewByIdentifier(identifier);

    if (!review) {
      throw new ApiError(404, "Review not found.");
    }

    return serializeReview(review);
  } catch (error) {
    logger.error("Admin get review details failed:", error);
    throw error;
  }
};

/* =========================================================
   UPDATE REVIEW STATUS
========================================================= */

const updateReviewStatus = async (identifier, status) => {
  const transaction = await sequelize.transaction();

  try {
    const value = normalizeIdentifier(identifier);

    if (!REVIEW_STATUSES.includes(status)) {
      throw new ApiError(400, "Invalid review status.");
    }

    const review = await findReviewByIdentifier(
      value,
      transaction
    );

    if (!review) {
      throw new ApiError(404, "Review not found.");
    }

    if (review.status === status) {
      await transaction.commit();

      return serializeReview(review);
    }

    await adminReviewRepository.updateReview(
      review,
      { status },
      transaction
    );

    await transaction.commit();

    const updatedReview = await findReviewByIdentifier(value);

    if (!updatedReview) {
      throw new ApiError(
        404,
        "Updated review could not be fetched."
      );
    }

    logger.info(
      `Admin updated review status successfully. Review ID: ${review.id}, UUID: ${review.uuid}, Status: ${status}`
    );

    return serializeReview(updatedReview);
  } catch (error) {
    if (!transaction.finished) {
      await transaction.rollback();
    }

    logger.error("Admin update review status failed:", error);
    throw error;
  }
};

/* =========================================================
   APPROVE REVIEW
========================================================= */

const approveReview = async (identifier) => {
  try {
    const review = await findReviewByIdentifier(identifier);

    if (!review) {
      throw new ApiError(404, "Review not found.");
    }

    if (review.status === "APPROVED") {
      throw new ApiError(409, "This review is already approved.");
    }

    if (review.status !== "PENDING") {
      throw new ApiError(
        409,
        "Only pending reviews can be approved."
      );
    }

    return await updateReviewStatus(
      identifier,
      "APPROVED"
    );
  } catch (error) {
    logger.error("Admin approve review failed:", error);
    throw error;
  }
};

/* =========================================================
   HIDE REVIEW
========================================================= */

const hideReview = async (identifier) => {
  try {
    const review = await findReviewByIdentifier(identifier);

    if (!review) {
      throw new ApiError(404, "Review not found.");
    }

    if (review.status === "HIDDEN") {
      throw new ApiError(409, "This review is already hidden.");
    }

    return await updateReviewStatus(
      identifier,
      "HIDDEN"
    );
  } catch (error) {
    logger.error("Admin hide review failed:", error);
    throw error;
  }
};

/* =========================================================
   DELETE REVIEW
========================================================= */

const deleteReview = async (identifier) => {
  const transaction = await sequelize.transaction();

  try {
    const value = normalizeIdentifier(identifier);

    const review = await findReviewByIdentifier(
      value,
      transaction
    );

    if (!review) {
      throw new ApiError(404, "Review not found.");
    }

    await adminReviewRepository.deleteReview(
      review,
      transaction
    );

    await transaction.commit();

    logger.info(
      `Admin deleted review successfully. Review ID: ${review.id}, UUID: ${review.uuid}`
    );

    return {
      id: review.id,
      uuid: review.uuid,
      message: "Review deleted successfully.",
    };
  } catch (error) {
    if (!transaction.finished) {
      await transaction.rollback();
    }

    logger.error("Admin delete review failed:", error);
    throw error;
  }
};

/* =========================================================
   GET REVIEW STATUS COUNTS
========================================================= */

const getReviewStatusCounts = async () => {
  try {
    return await adminReviewRepository.getReviewStatusCounts();
  } catch (error) {
    logger.error(
      "Admin get review status counts failed:",
      error
    );

    throw error;
  }
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  getReviews,
  getReview,
  approveReview,
  hideReview,
  deleteReview,
  getReviewStatusCounts,
};
