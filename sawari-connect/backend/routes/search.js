const express = require('express');
const router = express.Router();
const Driver = require('../models/Driver');

// @route   GET /api/search
// @desc    Search drivers by route, area, or destination
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { q, from, to, vehicleType, available } = req.query;

    let query = { isApproved: true, isBanned: false };

    // If available filter is set
    if (available === 'true') {
      query.isAvailable = true;
    }

    // If vehicle type filter
    if (vehicleType) {
      query.vehicleType = vehicleType;
    }

    // Smart search - search across multiple fields
    if (q) {
      const searchRegex = new RegExp(q, 'i');
      query.$or = [
        { 'route.from': searchRegex },
        { 'route.to': searchRegex },
        { currentArea: searchRegex },
        { name: searchRegex },
        { vehicleType: searchRegex }
      ];
    }

    // Specific from-to search
    if (from && to) {
      query['route.from'] = { $regex: from, $options: 'i' };
      query['route.to'] = { $regex: to, $options: 'i' };
    } else if (from) {
      query['route.from'] = { $regex: from, $options: 'i' };
    } else if (to) {
      query['route.to'] = { $regex: to, $options: 'i' };
    }

    const drivers = await Driver.find(query)
      .select('-password')
      .sort({ isAvailable: -1, averageRating: -1 })
      .limit(20);

    res.status(200).json({
      success: true,
      count: drivers.length,
      drivers
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error searching drivers',
      error: error.message
    });
  }
});

// @route   GET /api/search/suggestions
// @desc    Get route suggestions for autocomplete
// @access  Public
router.get('/suggestions', async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.length < 2) {
      return res.status(200).json({
        success: true,
        suggestions: []
      });
    }

    const searchRegex = new RegExp(q, 'i');

    // Get unique areas from drivers
    const fromRoutes = await Driver.distinct('route.from', {
      'route.from': searchRegex,
      isApproved: true
    });

    const toRoutes = await Driver.distinct('route.to', {
      'route.to': searchRegex,
      isApproved: true
    });

    const areas = await Driver.distinct('currentArea', {
      currentArea: searchRegex,
      isApproved: true
    });

    const suggestions = [...new Set([...fromRoutes, ...toRoutes, ...areas])].slice(0, 10);

    res.status(200).json({
      success: true,
      suggestions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching suggestions',
      error: error.message
    });
  }
});

module.exports = router;
