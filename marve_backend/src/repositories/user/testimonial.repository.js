
"use strict";

const { Testimonial } = require("../../database/models");

/* =========================================================
   TESTIMONIAL ATTRIBUTES
========================================================= */

const TESTIMONIAL_ATTRIBUTES = [
  "id",
  "uuid",
  "customer_name",
  "customer_role",
  "customer_company",
  "customer_image",
  "message",
  "rating",
  "is_featured",
  "sort_order",
  "createdAt",
  "updatedAt",
];

/* =========================================================
   GET ALL ACTIVE TESTIMONIALS
========================================================= */

const getActiveTestimonials = async () => {
  return await Testimonial.findAll({
    where: {
      status: "ACTIVE",
    },
    attributes: TESTIMONIAL_ATTRIBUTES,
    order: [
      ["sort_order", "ASC"],
      ["id", "ASC"],
    ],
  });
};

/* =========================================================
   GET ACTIVE TESTIMONIAL BY UUID
========================================================= */

const getActiveTestimonialByUuid = async (uuid) => {
  return await Testimonial.findOne({
    where: {
      uuid,
      status: "ACTIVE",
    },
    attributes: TESTIMONIAL_ATTRIBUTES,
  });
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  getActiveTestimonials,
  getActiveTestimonialByUuid,
};
