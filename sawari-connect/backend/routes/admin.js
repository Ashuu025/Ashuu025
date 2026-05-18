const express = require('express');
const router = express.Router();
const Driver = require('../models/Driver');
const User = require('../models/User');
const Review = require('../models/Review');
const { protect, authorize } = require('../middleware/auth');

// All admin routes require authentication and admin role
router.use(protect);
router.use(authorize('admin'));

// @route   GET /api/admin/stats
// @desc    Get platform statistics
// @access  Private (Admin)
router.get('/stats', async (req, res) => {
  try {
    const totalDrivers = await Driver.countDocuments();
    const approvedDrivers = await Driver.countDocuments({ isApproved: true });
    const pendingDrivers = await Driver.countDocuments({ isApproved: false });
    const bannedDrivers = await Driver.countDocuments({ isBanned: true });
    const onlineDrivers = await Driver.countDocuments({ isAvailable: true, isApproved: true });
    const totalPassengers = await User.countDocuments({ role: 'passenger' });
    const bannedPassengers = await User.countDocuments({ isBanned: true, role: 'passenger' });
    const totalReviews = await Review.countDocuments();

    res.status(200).json({
      success: true,
      stats: {
        totalDrivers,
        approvedDrivers,
        pendingDrivers,
        bannedDrivers,
        onlineDrivers,
        totalPassengers,
        bannedPassengers,
        totalReviews
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching stats',
      error: error.message
    });
  }
});

// @route   GET /api/admin/drivers
// @desc    Get all drivers (including unapproved)
// @access  Private (Admin)
router.get('/drivers', async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    let query = {};
    if (status === 'pending') query.isApproved = false;
    if (status === 'approved') query.isApproved = true;
    if (status === 'banned') query.isBanned = true;

    const drivers = await Driver.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Driver.countDocuments(query);

    res.status(200).json({
      success: true,
      count: drivers.length,
      total,
      totalPages: Math.ceil(total / limit),
      drivers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching drivers',
      error: error.message
    });
  }
});

// @route   PUT /api/admin/drivers/:id/approve
// @desc    Approve a driver
// @access  Private (Admin)
router.put('/drivers/:id/approve', async (req, res) => {
  try {
    const driver = await Driver.findByIdAndUpdate(
      req.params.id,
      { isApproved: true },
      { new: true }
    ).select('-password');

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'Driver not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Driver approved successfully',
      driver
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error approving driver',
      error: error.message
    });
  }
});

// @route   PUT /api/admin/drivers/:id/ban
// @desc    Ban a driver
// @access  Private (Admin)
router.put('/drivers/:id/ban', async (req, res) => {
  try {
    const driver = await Driver.findByIdAndUpdate(
      req.params.id,
      { isBanned: true, isAvailable: false },
      { new: true }
    ).select('-password');

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'Driver not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Driver banned successfully',
      driver
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error banning driver',
      error: error.message
    });
  }
});

// @route   PUT /api/admin/drivers/:id/unban
// @desc    Unban a driver
// @access  Private (Admin)
router.put('/drivers/:id/unban', async (req, res) => {
  try {
    const driver = await Driver.findByIdAndUpdate(
      req.params.id,
      { isBanned: false },
      { new: true }
    ).select('-password');

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'Driver not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Driver unbanned successfully',
      driver
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error unbanning driver',
      error: error.message
    });
  }
});

// @route   DELETE /api/admin/drivers/:id
// @desc    Delete a driver
// @access  Private (Admin)
router.delete('/drivers/:id', async (req, res) => {
  try {
    const driver = await Driver.findByIdAndDelete(req.params.id);

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'Driver not found'
      });
    }

    // Delete all reviews for this driver
    await Review.deleteMany({ driver: req.params.id });

    res.status(200).json({
      success: true,
      message: 'Driver and associated reviews deleted'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting driver',
      error: error.message
    });
  }
});

// @route   PUT /api/admin/users/:id/ban
// @desc    Ban a passenger
// @access  Private (Admin)
router.put('/users/:id/ban', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBanned: true },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'User banned successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error banning user',
      error: error.message
    });
  }
});

// @route   GET /api/admin/reviews
// @desc    Get all reviews (for moderation)
// @access  Private (Admin)
router.get('/reviews', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const reviews = await Review.find()
      .populate('passenger', 'name phone')
      .populate('driver', 'name phone route')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Review.countDocuments();

    res.status(200).json({
      success: true,
      count: reviews.length,
      total,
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

// @route   DELETE /api/admin/reviews/:id
// @desc    Delete a review
// @access  Private (Admin)
router.delete('/reviews/:id', async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    const driverId = review.driver;
    await review.deleteOne();

    // Recalculate rating
    await Review.calculateAverageRating(driverId);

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
