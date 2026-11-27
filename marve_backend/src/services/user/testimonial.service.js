
"use strict";

const { userTestimonialRepository } = require("../../repositories");
const ApiError = require("../../utils/ApiError");
const logger = require("../../utils/winston.util");

/* =========================================================
   GET ALL ACTIVE TESTIMONIALS
========================================================= */

const getTestimonials = async () => {
  try {
    const testimonials =
      await userTestimonialRepository.getActiveTestimonials();

    return testimonials.map((testimonial) =>
      testimonial.toJSON()
    );
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

/* =========================================================
   GET ACTIVE TESTIMONIAL BY UUID
========================================================= */

const getTestimonialByUuid = async (uuid) => {
  try {
    const testimonial =
      await userTestimonialRepository.getActiveTestimonialByUuid(
        uuid
      );

    if (!testimonial) {
      throw new ApiError(404, "Testimonial not found.");
    }

    return testimonial.toJSON();
  } catch (error) {
    logger.error(error);
    throw error;
  }
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  getTestimonials,
  getTestimonialByUuid,
};
