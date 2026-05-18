const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Driver = require('../models/Driver');
const generateOTP = require('../utils/generateOTP');
const { protect } = require('../middleware/auth');

// ==========================================
// PASSENGER AUTH ROUTES
// ==========================================

// @route   POST /api/auth/passenger/send-otp
// @desc    Send OTP to passenger phone
// @access  Public
router.post('/passenger/send-otp', async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a phone number'
      });
    }

    // Generate OTP
    const otpCode = generateOTP();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Find or create user
    let user = await User.findOne({ phone });

    if (user) {
      if (user.isBanned) {
        return res.status(403).json({
          success: false,
          message: 'Your account has been banned. Contact support.'
        });
      }
      user.otp = { code: otpCode, expiresAt: otpExpiry };
      await user.save();
    } else {
      user = await User.create({
        name: 'Passenger',
        phone,
        otp: { code: otpCode, expiresAt: otpExpiry }
      });
    }

    // In production, send OTP via SMS service
    // For development, we'll return it in response
    console.log(`OTP for ${phone}: ${otpCode}`);

    res.status(200).json({
      success: true,
      message: 'OTP sent successfully',
      // Remove this in production - only for development
      otp: process.env.NODE_ENV === 'development' ? otpCode : undefined
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error sending OTP',
      error: error.message
    });
  }
});

// @route   POST /api/auth/passenger/verify-otp
// @desc    Verify OTP and login passenger
// @access  Public
router.post('/passenger/verify-otp', async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Please provide phone number and OTP'
      });
    }

    const user = await User.findOne({ phone });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check OTP validity
    if (!user.otp || !user.otp.code) {
      return res.status(400).json({
        success: false,
        message: 'No OTP found. Please request a new one.'
      });
    }

    if (user.otp.expiresAt < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'OTP has expired. Please request a new one.'
      });
    }

    if (user.otp.code !== otp) {
      return res.status(400).json({
        success: false,
        message: 'Invalid OTP'
      });
    }

    // Mark as verified and clear OTP
    user.isVerified = true;
    user.otp = undefined;
    await user.save();

    // Generate token
    const token = user.getSignedJwtToken();

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error verifying OTP',
      error: error.message
    });
  }
});

// @route   PUT /api/auth/passenger/update-profile
// @desc    Update passenger profile
// @access  Private (Passenger)
router.put('/passenger/update-profile', protect, async (req, res) => {
  try {
    const { name } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating profile',
      error: error.message
    });
  }
});

// ==========================================
// DRIVER AUTH ROUTES
// ==========================================

// @route   POST /api/auth/driver/register
// @desc    Register a new driver
// @access  Public
router.post('/driver/register', async (req, res) => {
  try {
    const { name, phone, password, vehicleType, vehicleNumber, routeFrom, routeTo, currentArea } = req.body;

    // Check if driver already exists
    const existingDriver = await Driver.findOne({ phone });
    if (existingDriver) {
      return res.status(400).json({
        success: false,
        message: 'A driver with this phone number already exists'
      });
    }

    // Create driver
    const driver = await Driver.create({
      name,
      phone,
      password,
      vehicleType,
      vehicleNumber,
      route: { from: routeFrom, to: routeTo },
      currentArea
    });

    const token = driver.getSignedJwtToken();

    res.status(201).json({
      success: true,
      message: 'Registration successful. Awaiting admin approval.',
      token,
      driver: {
        id: driver._id,
        name: driver.name,
        phone: driver.phone,
        vehicleType: driver.vehicleType,
        route: driver.route,
        isApproved: driver.isApproved,
        role: 'driver'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error registering driver',
      error: error.message
    });
  }
});

// @route   POST /api/auth/driver/login
// @desc    Login driver with phone and password
// @access  Public
router.post('/driver/login', async (req, res) => {
  try {
    const { phone, password } = req.body;

    if (!phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide phone number and password'
      });
    }

    const driver = await Driver.findOne({ phone }).select('+password');

    if (!driver) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    if (driver.isBanned) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been banned. Contact support.'
      });
    }

    const isMatch = await driver.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    const token = driver.getSignedJwtToken();

    res.status(200).json({
      success: true,
      token,
      driver: {
        id: driver._id,
        name: driver.name,
        phone: driver.phone,
        vehicleType: driver.vehicleType,
        vehicleNumber: driver.vehicleNumber,
        route: driver.route,
        currentArea: driver.currentArea,
        isAvailable: driver.isAvailable,
        isApproved: driver.isApproved,
        averageRating: driver.averageRating,
        totalRatings: driver.totalRatings,
        profilePhoto: driver.profilePhoto,
        role: 'driver'
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error logging in',
      error: error.message
    });
  }
});

// @route   GET /api/auth/me
// @desc    Get current logged in user
// @access  Private
router.get('/me', protect, async (req, res) => {
  try {
    let userData;

    if (req.user.role === 'driver') {
      userData = await Driver.findById(req.user._id);
      userData = {
        id: userData._id,
        name: userData.name,
        phone: userData.phone,
        vehicleType: userData.vehicleType,
        vehicleNumber: userData.vehicleNumber,
        route: userData.route,
        currentArea: userData.currentArea,
        isAvailable: userData.isAvailable,
        isApproved: userData.isApproved,
        averageRating: userData.averageRating,
        totalRatings: userData.totalRatings,
        profilePhoto: userData.profilePhoto,
        role: 'driver'
      };
    } else {
      userData = await User.findById(req.user._id);
      userData = {
        id: userData._id,
        name: userData.name,
        phone: userData.phone,
        role: userData.role
      };
    }

    res.status(200).json({
      success: true,
      user: userData
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching user data'
    });
  }
});

// ==========================================
// ADMIN AUTH
// ==========================================

// @route   POST /api/auth/admin/login
// @desc    Admin login (hardcoded for now)
// @access  Public
router.post('/admin/login', async (req, res) => {
  try {
    const { phone, password } = req.body;

    // Find admin user
    const admin = await User.findOne({ phone, role: 'admin' });

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid admin credentials'
      });
    }

    // For admin, we use a simple password check (in production, use bcrypt)
    if (password !== process.env.ADMIN_PASSWORD && password !== 'admin123') {
      return res.status(401).json({
        success: false,
        message: 'Invalid admin credentials'
      });
    }

    const token = admin.getSignedJwtToken();

    res.status(200).json({
      success: true,
      token,
      user: {
        id: admin._id,
        name: admin.name,
        role: admin.role
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error logging in',
      error: error.message
    });
  }
});

module.exports = router;
