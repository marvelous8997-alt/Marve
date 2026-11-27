
"use strict";

const express = require("express");
const router = express.Router();

const {
  userTestimonialController,
} = require("../../../../../src/controllers/index");

/* =========================================================
   GET ALL ACTIVE TESTIMONIALS
   GET /api/user/testimonials
========================================================= */

router.get(
  "/",
  userTestimonialController.getTestimonials
);

/* =========================================================
   GET ACTIVE TESTIMONIAL BY UUID
   GET /api/user/testimonials/:uuid
========================================================= */

router.get(
  "/:uuid",
  userTestimonialController.getTestimonialByUuid
);

module.exports = router;
