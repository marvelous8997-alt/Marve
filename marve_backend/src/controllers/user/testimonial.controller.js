
"use strict";

const asyncHandler = require("../../middleware/asyncHandler");
const ResponseHelper = require("../../helpers/response.helper");
const { userTestimonialService } = require("../../services");

/* =========================================================
   GET ALL ACTIVE TESTIMONIALS
========================================================= */

const getTestimonials = asyncHandler(async (req, res) => {
  const testimonials =
    await userTestimonialService.getTestimonials();

  return ResponseHelper.success(
    res,
    "Testimonials fetched successfully.",
    testimonials
  );
});

/* =========================================================
   GET ACTIVE TESTIMONIAL DETAILS BY UUID
========================================================= */

const getTestimonialByUuid = asyncHandler(async (req, res) => {
  const testimonial =
    await userTestimonialService.getTestimonialByUuid(
      req.params.uuid
    );

  return ResponseHelper.success(
    res,
    "Testimonial fetched successfully.",
    testimonial
  );
});

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  getTestimonials,
  getTestimonialByUuid,
};
