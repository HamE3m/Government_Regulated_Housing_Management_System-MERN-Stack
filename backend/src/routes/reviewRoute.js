import express from "express";

import {
  createReview,
  getBuildingReviews,
  getTenantReview,
  updateReview,
} from "../controllers/reviewController.js";

const router = express.Router();

// =========================================================
// CREATE REVIEW
// =========================================================

router.post("/", createReview);

// =========================================================
// GET ALL PUBLIC REVIEWS FOR A BUILDING
// =========================================================

router.get(
  "/building/:buildingId",
  getBuildingReviews
);

// =========================================================
// GET ONE TENANT'S REVIEW FOR A BUILDING
// =========================================================

router.get(
  "/tenant/:tenantId/building/:buildingId",
  getTenantReview
);

// =========================================================
// UPDATE REVIEW
// =========================================================

router.put(
  "/:reviewId",
  updateReview
);

export default router;