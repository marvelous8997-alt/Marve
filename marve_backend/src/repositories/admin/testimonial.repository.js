
"use strict";

const { Op } = require("sequelize");

const { Testimonial } = require("../../database/models");

// Create Testimonial
const createTestimonial = async (payload, transaction) => {
  return await Testimonial.create(payload, {
    transaction,
  });
};

// Find Testimonial By ID
const findById = async (id, transaction) => {
  return await Testimonial.findByPk(id, {
    transaction,
  });
};

// Find Testimonial By UUID
const findByUuid = async (uuid, transaction) => {
  return await Testimonial.findOne({
    where: { uuid },
    transaction,
  });
};

// Update Testimonial
const updateTestimonial = async (
  testimonial,
  payload,
  transaction
) => {
  return await testimonial.update(payload, {
    transaction,
  });
};

// Update Testimonial Status
const updateTestimonialStatus = async (
  uuid,
  status,
  userId,
  transaction
) => {
  const testimonial = await Testimonial.findOne({
    where: { uuid },
    transaction,
  });

  if (!testimonial) {
    return null;
  }

  return await testimonial.update(
    {
      status,
      updated_by: userId,
    },
    { transaction }
  );
};

// Update Testimonial Featured Status
const updateTestimonialFeatured = async (
  uuid,
  isFeatured,
  userId,
  transaction
) => {
  const testimonial = await Testimonial.findOne({
    where: { uuid },
    transaction,
  });

  if (!testimonial) {
    return null;
  }

  return await testimonial.update(
    {
      is_featured: isFeatured,
      updated_by: userId,
    },
    { transaction }
  );
};

// Delete Testimonial
const deleteTestimonial = async (testimonial, transaction) => {
  return await testimonial.destroy({
    transaction,
  });
};

// Get Testimonials
const getTestimonials = async ({
  page = 1,
  limit = 10,
  search = "",
  status,
  rating,
  featured,
  sortBy = "sort_order",
  sortOrder = "ASC",
}) => {
  page = Math.max(1, Number(page) || 1);
  limit = Math.max(1, Number(limit) || 10);

  const offset = (page - 1) * limit;
  const where = {};

  // Search by customer name, role, company, message, or UUID
  const searchTerm = String(search || "").trim();

  if (searchTerm) {
    where[Op.or] = [
      {
        customer_name: {
          [Op.like]: `%${searchTerm}%`,
        },
      },
      {
        customer_role: {
          [Op.like]: `%${searchTerm}%`,
        },
      },
      {
        customer_company: {
          [Op.like]: `%${searchTerm}%`,
        },
      },
      {
        message: {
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

  // Filter by status
  if (status) {
    where.status = status;
  }

  // Filter by rating
  if (
    rating !== undefined &&
    rating !== null &&
    rating !== ""
  ) {
    where.rating = Number(rating);
  }

  // Filter by featured status
  if (
    featured !== undefined &&
    featured !== null &&
    featured !== ""
  ) {
    where.is_featured =
      featured === true ||
      featured === "true" ||
      featured === 1 ||
      featured === "1";
  }

  // Allow only approved sorting fields
  const allowedSortFields = [
    "customer_name",
    "customer_role",
    "customer_company",
    "rating",
    "status",
    "is_featured",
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

  const result = await Testimonial.findAndCountAll({
    where,
    offset,
    limit,
    distinct: true,
    col: "id",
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
  createTestimonial,
  findById,
  findByUuid,
  updateTestimonial,
  updateTestimonialStatus,
  updateTestimonialFeatured,
  deleteTestimonial,
  getTestimonials,
};
