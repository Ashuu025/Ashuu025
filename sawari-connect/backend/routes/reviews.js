const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Driver = require('../models/Driver');
const { protect, authorize } = require('../middleware/auth');

// @route   POST /api/reviews/:driverId
// @desc    Add a review for a driver
// @access  Private (Passenger only)
router.post('/:driverId', protect, authorize('passenger'), async (req, res) => {
  try {
    const { rating, review } = req.body;
    const driverId = req.params.driverId;

    // Check if driver exists
    const driver = await Driver.findById(driverId);
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'Driver not found'
      });
    }

    // Check if passenger already reviewed this driver
    const existingReview = await Review.findOne({
      driver: driverId,
      passenger: req.user._id
    });

    if (existingReview) {
      // Update existing review
      existingReview.rating = rating;
      existingReview.review = review || existingReview.review;
      await existingReview.save();

      return res.status(200).json({
        success: true,
        message: 'Review updated successfully',
        review: existingReview
      });
    }

    // Create new review
    const newReview = await Review.create({
      driver: driverId,
      passenger: req.user._id,
      rating,
      review: review || ''
    });

    res.status(201).json({
      success: true,
      message: 'Review added successfully',
      review: newReview
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this driver'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Error adding review',
      error: error.message
    });
  }
});

// @route   GET /api/reviews/:driverId
// @desc    Get all reviews for a driver
// @access  Public
router.get('/:driverId', async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const reviews = await Review.find({ driver: req.params.driverId })
      .populate('passenger', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Review.countDocuments({ driver: req.params.driverId });

    res.status(200).json({
      success: true,
      count: reviews.length,
      total,
      totalPages: Math.ceil(total / limit),
      reviews
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching reviews',
      error: error.message
    });
  }
});

// @route   DELETE /api/reviews/:reviewId
// @desc    Delete a review
// @access  Private (Admin or review owner)
router.delete('/:reviewId', protect, async (req, res) => {
  try {
    const review = await Review.findById(req.params.reviewId);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    // Only admin or the review owner can delete
    if (req.user.role !== 'admin' && review.passenger.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this review'
      });
    }

    await review.deleteOne();

    // Recalculate rating
    await Review.calculateAverageRating(review.driver);

    res.status(200).json({
      success: true,
      message: 'Review deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting review',
      error: error.message
    });
  }
});

module.exports = router;
