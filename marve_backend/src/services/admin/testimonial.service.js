
"use strict";

const { sequelize } = require("../../database/models");

const { adminTestimonialRepository } = require("../../repositories");

const {
  uploadToCloudinary,
  deleteCloudinaryFile,
} = require("../../helpers/cloudinary.helper");

const ApiError = require("../../utils/ApiError");
const logger = require("../../utils/winston.util");

/* =========================================================
   HELPERS
========================================================= */

const isDuplicateError = (error) =>
  error.name === "SequelizeUniqueConstraintError";

const normalizeBoolean = (value) =>
  value === true ||
  value === "true" ||
  value === 1 ||
  value === "1";

const cleanupUploadedFiles = async (files) => {
  for (const file of files) {
    try {
      await deleteCloudinaryFile(file.url, "image");
    } catch (error) {
      logger.error(error);
    }
  }
};

const deleteOldFiles = async (files) => {
  for (const file of files) {
    try {
      await deleteCloudinaryFile(file.url, "image");
    } catch (error) {
      logger.error(error);
    }
  }
};

// Resolve one customer image from supported upload fields.
const getCustomerImageFile = (files) => {
  if (!files) return null;

  const possibleFields = [
    files.customer_image,
    files.customerImage,
    files.image,
  ];

  for (const field of possibleFields) {
    if (Array.isArray(field) && field.length > 0) {
      return field[0];
    }

    if (field && !Array.isArray(field)) {
      return field;
    }
  }

  return null;
};

const validateTestimonialFields = (
  payload,
  { isUpdate = false } = {}
) => {
  // Customer name
  if (!isUpdate || payload.customer_name !== undefined) {
    if (
      typeof payload.customer_name !== "string" ||
      !payload.customer_name.trim()
    ) {
      throw new ApiError(400, "Customer name is required.");
    }

    payload.customer_name = payload.customer_name.trim();

    if (payload.customer_name.length > 150) {
      throw new ApiError(
        400,
        "Customer name cannot exceed 150 characters."
      );
    }
  }

  // Customer role
  if (payload.customer_role !== undefined) {
    if (payload.customer_role !== null &&
        typeof payload.customer_role !== "string") {
      throw new ApiError(400, "Invalid customer role.");
    }

    payload.customer_role =
      payload.customer_role === null
        ? null
        : payload.customer_role.trim() || null;

    if (
      payload.customer_role &&
      payload.customer_role.length > 150
    ) {
      throw new ApiError(
        400,
        "Customer role cannot exceed 150 characters."
      );
    }
  }

  // Customer company
  if (payload.customer_company !== undefined) {
    if (
      payload.customer_company !== null &&
      typeof payload.customer_company !== "string"
    ) {
      throw new ApiError(400, "Invalid customer company.");
    }

    payload.customer_company =
      payload.customer_company === null
        ? null
        : payload.customer_company.trim() || null;

    if (
      payload.customer_company &&
      payload.customer_company.length > 150
    ) {
      throw new ApiError(
        400,
        "Customer company cannot exceed 150 characters."
      );
    }
  }

  // Testimonial message
  if (!isUpdate || payload.message !== undefined) {
    if (
      typeof payload.message !== "string" ||
      !payload.message.trim()
    ) {
      throw new ApiError(400, "Testimonial message is required.");
    }

    payload.message = payload.message.trim();
  }

  // Rating
  if (payload.rating !== undefined) {
    const rating = Number(payload.rating);

    if (
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      throw new ApiError(
        400,
        "Testimonial rating must be an integer between 1 and 5."
      );
    }

    payload.rating = rating;
  }

  // Status
  if (payload.status !== undefined) {
    if (!["ACTIVE", "INACTIVE"].includes(payload.status)) {
      throw new ApiError(400, "Invalid testimonial status.");
    }
  }

  // Featured
  if (payload.is_featured !== undefined) {
    payload.is_featured = normalizeBoolean(
      payload.is_featured
    );
  }

  // Sort order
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

  // Image removal flag
  if (payload.remove_customer_image !== undefined) {
    payload.remove_customer_image = normalizeBoolean(
      payload.remove_customer_image
    );
  }
};

/* =========================================================
   CREATE TESTIMONIAL
========================================================= */

const createTestimonial = async (payload, files, userId) => {
  const transaction = await sequelize.transaction();
  const uploadedFiles = [];

  try {
    const data = { ...payload };

    validateTestimonialFields(data);

    const imageFile = getCustomerImageFile(files);

    // Upload customer image
    if (imageFile) {
      const result = await uploadToCloudinary(imageFile, {
        folder: "marve/testimonials",
        resourceType: "image",
      });

      uploadedFiles.push({
        url: result.secure_url,
      });

      data.customer_image = result.secure_url;
      data.customer_image_public_id = result.public_id || null;
    } else {
      data.customer_image = null;
      data.customer_image_public_id = null;
    }

    // Default values
    if (data.rating === undefined) {
      data.rating = 5;
    }

    if (data.status === undefined) {
      data.status = "ACTIVE";
    }

    if (data.is_featured === undefined) {
      data.is_featured = false;
    }

    if (data.sort_order === undefined) {
      data.sort_order = 0;
    }

    delete data.remove_customer_image;

    data.created_by = userId;
    data.updated_by = userId;

    const testimonial =
      await adminTestimonialRepository.createTestimonial(
        data,
        transaction
      );

    await transaction.commit();

    return testimonial.toJSON();
  } catch (error) {
    if (!transaction.finished) {
      await transaction.rollback();
    }

    await cleanupUploadedFiles(uploadedFiles);

    logger.error(error);

    if (isDuplicateError(error)) {
      throw new ApiError(
        409,
        "A testimonial with the same unique field already exists."
      );
    }

    throw error;
  }
};

/* =========================================================
   UPDATE TESTIMONIAL
========================================================= */

const updateTestimonial = async (
  uuid,
  payload,
  files,
  userId
) => {
  const transaction = await sequelize.transaction();
  const uploadedFiles = [];
  const oldFilesToDelete = [];

  try {
    const testimonial =
      await adminTestimonialRepository.findByUuid(uuid);

    if (!testimonial) {
      throw new ApiError(404, "Testimonial not found.");
    }

    const data = { ...payload };

    validateTestimonialFields(data, {
      isUpdate: true,
    });

    const imageFile = getCustomerImageFile(files);

    // Remove existing customer image
    if (
      data.remove_customer_image !== undefined &&
      normalizeBoolean(data.remove_customer_image)
    ) {
      if (testimonial.customer_image) {
        oldFilesToDelete.push({
          url: testimonial.customer_image,
        });
      }

      data.customer_image = null;
      data.customer_image_public_id = null;
    }

    delete data.remove_customer_image;

    // Upload new customer image
    if (imageFile) {
      const result = await uploadToCloudinary(imageFile, {
        folder: "marve/testimonials",
        resourceType: "image",
      });

      uploadedFiles.push({
        url: result.secure_url,
      });

      if (testimonial.customer_image) {
        oldFilesToDelete.push({
          url: testimonial.customer_image,
        });
      }

      data.customer_image = result.secure_url;
      data.customer_image_public_id = result.public_id || null;
    }

    data.updated_by = userId;

    await adminTestimonialRepository.updateTestimonial(
      testimonial,
      data,
      transaction
    );

    await transaction.commit();

    // Delete old image only after successful database update.
    await deleteOldFiles(oldFilesToDelete);

    const updatedTestimonial =
      await adminTestimonialRepository.findByUuid(uuid);

    return updatedTestimonial
      ? updatedTestimonial.toJSON()
      : testimonial.toJSON();
  } catch (error) {
    if (!transaction.finished) {
      await transaction.rollback();
    }

    await cleanupUploadedFiles(uploadedFiles);

    logger.error(error);

    if (isDuplicateError(error)) {
      throw new ApiError(
        409,
        "A testimonial with the same unique field already exists."
      );
    }

    throw error;
  }
};

/* =========================================================
   UPDATE TESTIMONIAL STATUS
========================================================= */

const updateTestimonialStatus = async (
  uuid,
  status,
  userId
) => {
  const transaction = await sequelize.transaction();

  try {
    if (!["ACTIVE", "INACTIVE"].includes(status)) {
      throw new ApiError(400, "Invalid testimonial status.");
    }

    const testimonial =
      await adminTestimonialRepository.findByUuid(uuid);

    if (!testimonial) {
      throw new ApiError(404, "Testimonial not found.");
    }

    await adminTestimonialRepository.updateTestimonial(
      testimonial,
      {
        status,
        updated_by: userId,
      },
      transaction
    );

    await transaction.commit();

    return testimonial.toJSON();
  } catch (error) {
    if (!transaction.finished) {
      await transaction.rollback();
    }

    logger.error(error);
    throw error;
  }
};

/* =========================================================
   UPDATE TESTIMONIAL FEATURED STATUS
========================================================= */

const updateTestimonialFeatured = async (
  uuid,
  isFeatured,
  userId
) => {
  const transaction = await sequelize.transaction();

  try {
    const testimonial =
      await adminTestimonialRepository.findByUuid(uuid);

    if (!testimonial) {
      throw new ApiError(404, "Testimonial not found.");
    }

    const featuredValue = normalizeBoolean(isFeatured);

    await adminTestimonialRepository.updateTestimonial(
      testimonial,
      {
        is_featured: featuredValue,
        updated_by: userId,
      },
      transaction
    );

    await transaction.commit();

    return testimonial.toJSON();
  } catch (error) {
    if (!transaction.finished) {
      await transaction.rollback();
    }

    logger.error(error);
    throw error;
  }
};

/* =========================================================
   GET SINGLE TESTIMONIAL
========================================================= */

const getTestimonial = async (uuid) => {
  const testimonial =
    await adminTestimonialRepository.findByUuid(uuid);

  if (!testimonial) {
    throw new ApiError(404, "Testimonial not found.");
  }

  return testimonial.toJSON();
};

/* =========================================================
   GET TESTIMONIAL LIST
========================================================= */

const getTestimonials = async (query) => {
  const result =
    await adminTestimonialRepository.getTestimonials(query);

  return {
    ...result,
    rows: result.rows.map((testimonial) =>
      testimonial.toJSON()
    ),
  };
};

/* =========================================================
   DELETE TESTIMONIAL
========================================================= */

const deleteTestimonial = async (uuid) => {
  const transaction = await sequelize.transaction();

  try {
    const testimonial =
      await adminTestimonialRepository.findByUuid(uuid);

    if (!testimonial) {
      throw new ApiError(404, "Testimonial not found.");
    }

    const oldImage = testimonial.customer_image;

    await adminTestimonialRepository.deleteTestimonial(
      testimonial,
      transaction
    );

    await transaction.commit();

    // Delete Cloudinary image after successful database deletion.
    if (oldImage) {
      await deleteOldFiles([
        {
          url: oldImage,
        },
      ]);
    }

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
  createTestimonial,
  updateTestimonial,
  updateTestimonialStatus,
  updateTestimonialFeatured,
  getTestimonial,
  getTestimonials,
  deleteTestimonial,
};
