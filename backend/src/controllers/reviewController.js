import Review from "../models/review.js";
import Tenant from "../models/tenant.js";
import Building from "../models/building.js";

// =========================================================
// UPDATE BUILDING RATING
// =========================================================

async function updateBuildingRating(buildingId) {
  const result = await Review.aggregate([
    {
      $match: {
        building: buildingId,
      },
    },
    {
      $group: {
        _id: "$building",
        averageRating: {
          $avg: "$rating",
        },
        totalReviews: {
          $sum: 1,
        },
      },
    },
  ]);

  const building = await Building.findById(buildingId);

  if (!building) {
    return;
  }

  if (result.length === 0) {
    building.rating = 0;
    building.reviews = [];

    await building.save();

    return;
  }

  const averageRating = Number(
    result[0].averageRating.toFixed(1)
  );

  building.rating = averageRating;

  // Keep the existing Building.reviews field updated
  // with review texts for compatibility with the existing model.
  const reviews = await Review.find({
    building: buildingId,
  }).select("review");

  building.reviews = reviews.map(
    (item) => item.review
  );

  await building.save();
}


// =========================================================
// CREATE REVIEW
// =========================================================

export async function createReview(req, res) {
  try {
    const {
      tenantId,
      buildingId,
      rating,
      review,
    } = req.body;

    // -------------------------------------------------------
    // Validate required fields
    // -------------------------------------------------------

    if (
      !tenantId ||
      !buildingId ||
      rating === undefined ||
      !review
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Tenant ID, building ID, rating and review are required",
      });
    }

    // -------------------------------------------------------
    // Validate rating
    // -------------------------------------------------------

    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be an integer between 1 and 5",
      });
    }

    // -------------------------------------------------------
    // Find tenant
    // -------------------------------------------------------

    const tenant = await Tenant.findById(tenantId);

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found",
      });
    }

    // -------------------------------------------------------
    // Find building
    // -------------------------------------------------------

    const building = await Building.findById(buildingId);

    if (!building) {
      return res.status(404).json({
        success: false,
        message: "Building not found",
      });
    }

    // -------------------------------------------------------
    // Check tenant currently lives in this building
    // -------------------------------------------------------

    if (
      !tenant.building ||
      tenant.building.toString() !== buildingId
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Only a tenant currently living in this building can review it",
      });
    }

    // -------------------------------------------------------
    // Check if tenant already reviewed this building
    // -------------------------------------------------------

    const existingReview = await Review.findOne({
      tenant: tenantId,
      building: buildingId,
    });

    if (existingReview) {
      return res.status(409).json({
        success: false,
        message:
          "You have already reviewed this building. You can edit your existing review.",
        reviewId: existingReview._id,
      });
    }

    // -------------------------------------------------------
    // Create review
    // -------------------------------------------------------

    const newReview = new Review({
      tenant: tenantId,
      building: buildingId,
      rating: numericRating,
      review: review.trim(),
    });

    await newReview.save();

    // -------------------------------------------------------
    // Update building's overall rating
    // -------------------------------------------------------

    await updateBuildingRating(buildingId);

    // -------------------------------------------------------
    // Return review WITHOUT tenant identity
    // -------------------------------------------------------

    res.status(201).json({
      success: true,
      message: "Review submitted successfully",

      review: {
        _id: newReview._id,
        building: newReview.building,
        rating: newReview.rating,
        review: newReview.review,
        createdAt: newReview.createdAt,
        updatedAt: newReview.updatedAt,
        reviewer: "Tenant",
      },
    });

  } catch (error) {
    console.error("Error creating review:", error);

    // Handle duplicate tenant/building review
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "You have already reviewed this building. You can edit your existing review.",
      });
    }

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}


// =========================================================
// GET BUILDING REVIEWS
// =========================================================

export async function getBuildingReviews(req, res) {
  try {
    const { buildingId } = req.params;

    // -------------------------------------------------------
    // Check building
    // -------------------------------------------------------

    const building = await Building.findById(buildingId);

    if (!building) {
      return res.status(404).json({
        success: false,
        message: "Building not found",
      });
    }

    // -------------------------------------------------------
    // Get reviews
    // -------------------------------------------------------

    const reviews = await Review.find({
      building: buildingId,
    })
      .select("-tenant")
      .sort({
        createdAt: -1,
      });

    // -------------------------------------------------------
    // Hide tenant identity
    // -------------------------------------------------------

    const publicReviews = reviews.map((item) => ({
      _id: item._id,
      building: item.building,
      rating: item.rating,
      review: item.review,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      reviewer: "Tenant",
    }));

    // -------------------------------------------------------
    // Calculate average
    // -------------------------------------------------------

    const result = await Review.aggregate([
      {
        $match: {
          building: building._id,
        },
      },
      {
        $group: {
          _id: "$building",
          averageRating: {
            $avg: "$rating",
          },
          totalReviews: {
            $sum: 1,
          },
        },
      },
    ]);

    let averageRating = 0;
    let totalReviews = 0;

    if (result.length > 0) {
      averageRating = Number(
        result[0].averageRating.toFixed(1)
      );

      totalReviews = result[0].totalReviews;
    }

    res.status(200).json({
      success: true,

      buildingId,

      rating: averageRating,

      totalReviews,

      reviews: publicReviews,
    });

  } catch (error) {
    console.error("Error fetching building reviews:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}


// =========================================================
// GET TENANT'S REVIEW FOR A BUILDING
// =========================================================

export async function getTenantReview(req, res) {
  try {
    const {
      tenantId,
      buildingId,
    } = req.params;

    // -------------------------------------------------------
    // Find tenant
    // -------------------------------------------------------

    const tenant = await Tenant.findById(tenantId);

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found",
      });
    }

    // -------------------------------------------------------
    // Check tenant lives in building
    // -------------------------------------------------------

    if (
      !tenant.building ||
      tenant.building.toString() !== buildingId
    ) {
      return res.status(403).json({
        success: false,
        message:
          "This tenant does not currently live in this building",
      });
    }

    // -------------------------------------------------------
    // Find review
    // -------------------------------------------------------

    const review = await Review.findOne({
      tenant: tenantId,
      building: buildingId,
    }).select("-tenant");

    // No review yet
    if (!review) {
      return res.status(200).json({
        success: true,
        hasReview: false,
        review: null,
      });
    }

    res.status(200).json({
      success: true,

      hasReview: true,

      review: {
        _id: review._id,
        building: review.building,
        rating: review.rating,
        review: review.review,
        createdAt: review.createdAt,
        updatedAt: review.updatedAt,
      },
    });

  } catch (error) {
    console.error("Error fetching tenant review:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}


// =========================================================
// UPDATE REVIEW
// =========================================================

export async function updateReview(req, res) {
  try {
    const { reviewId } = req.params;

    const {
      tenantId,
      rating,
      review,
    } = req.body;

    // -------------------------------------------------------
    // Validate fields
    // -------------------------------------------------------

    if (
      !tenantId ||
      rating === undefined ||
      !review
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Tenant ID, rating and review are required",
      });
    }

    // -------------------------------------------------------
    // Validate rating
    // -------------------------------------------------------

    const numericRating = Number(rating);

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be an integer between 1 and 5",
      });
    }

    // -------------------------------------------------------
    // Find review
    // -------------------------------------------------------

    const existingReview = await Review.findById(
      reviewId
    );

    if (!existingReview) {
      return res.status(404).json({
        success: false,
        message: "Review not found",
      });
    }

    // -------------------------------------------------------
    // Make sure this tenant owns this review
    // -------------------------------------------------------

    if (
      existingReview.tenant.toString() !== tenantId
    ) {
      return res.status(403).json({
        success: false,
        message:
          "You are not allowed to edit this review",
      });
    }

    // -------------------------------------------------------
    // Check tenant
    // -------------------------------------------------------

    const tenant = await Tenant.findById(tenantId);

    if (!tenant) {
      return res.status(404).json({
        success: false,
        message: "Tenant not found",
      });
    }

    // -------------------------------------------------------
    // Check tenant still lives in this building
    // -------------------------------------------------------

    if (
      !tenant.building ||
      tenant.building.toString() !==
        existingReview.building.toString()
    ) {
      return res.status(403).json({
        success: false,
        message:
          "Only a tenant currently living in this building can edit this review",
      });
    }

    // -------------------------------------------------------
    // Update
    // -------------------------------------------------------

    existingReview.rating = numericRating;
    existingReview.review = review.trim();

    await existingReview.save();

    // -------------------------------------------------------
    // Recalculate building rating
    // -------------------------------------------------------

    await updateBuildingRating(
      existingReview.building
    );

    // -------------------------------------------------------
    // Return without tenant identity
    // -------------------------------------------------------

    res.status(200).json({
      success: true,
      message: "Review updated successfully",

      review: {
        _id: existingReview._id,
        building: existingReview.building,
        rating: existingReview.rating,
        review: existingReview.review,
        createdAt: existingReview.createdAt,
        updatedAt: existingReview.updatedAt,
        reviewer: "Tenant",
      },
    });

  } catch (error) {
    console.error("Error updating review:", error);

    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
}