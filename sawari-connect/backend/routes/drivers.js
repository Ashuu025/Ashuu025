const express = require('express');
const router = express.Router();
const Driver = require('../models/Driver');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/drivers
// @desc    Get all approved and available drivers
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, vehicleType, area } = req.query;

    const query = { isApproved: true, isBanned: false };

    if (vehicleType) query.vehicleType = vehicleType;
    if (area) {
      query.$or = [
        { currentArea: { $regex: area, $options: 'i' } },
        { 'route.from': { $regex: area, $options: 'i' } },
        { 'route.to': { $regex: area, $options: 'i' } }
      ];
    }

    const drivers = await Driver.find(query)
      .select('-password')
      .sort({ isAvailable: -1, averageRating: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Driver.countDocuments(query);

    res.status(200).json({
      success: true,
      count: drivers.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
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

// @route   GET /api/drivers/:id
// @desc    Get single driver details
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id).select('-password');

    if (!driver) {
      return res.status(404).json({
        success: false,
        message: 'Driver not found'
      });
    }

    res.status(200).json({
      success: true,
      driver
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching driver',
      error: error.message
    });
  }
});

// @route   PUT /api/drivers/profile
// @desc    Update driver profile
// @access  Private (Driver)
router.put('/profile', protect, authorize('driver'), async (req, res) => {
  try {
    const allowedUpdates = ['name', 'vehicleType', 'vehicleNumber', 'currentArea', 'profilePhoto'];
    const updates = {};

    allowedUpdates.forEach(field => {
      if (req.body[field]) updates[field] = req.body[field];
    });

    // Handle route update
    if (req.body.routeFrom || req.body.routeTo) {
      updates.route = {
        from: req.body.routeFrom || req.user.route.from,
        to: req.body.routeTo || req.user.route.to
      };
    }

    const driver = await Driver.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    res.status(200).json({
      success: true,
      driver
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating profile',
      error: error.message
    });
  }
});

// @route   PUT /api/drivers/availability
// @desc    Toggle driver availability
// @access  Private (Driver)
router.put('/availability', protect, authorize('driver'), async (req, res) => {
  try {
    const driver = await Driver.findByIdAndUpdate(
      req.user._id,
      { isAvailable: req.body.isAvailable },
      { new: true }
    ).select('-password');

    res.status(200).json({
      success: true,
      isAvailable: driver.isAvailable,
      message: driver.isAvailable ? 'You are now online' : 'You are now offline'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating availability',
      error: error.message
    });
  }
});

module.exports = router;
