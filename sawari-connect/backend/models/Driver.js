const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const DriverSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide your full name'],
    trim: true,
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  phone: {
    type: String,
    required: [true, 'Please provide a phone number'],
    unique: true,
    match: [/^[6-9]\d{9}$/, 'Please provide a valid Indian phone number']
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  vehicleType: {
    type: String,
    required: [true, 'Please specify vehicle type'],
    enum: ['Sumo', 'Auto', 'Taxi', 'Bus', 'Tempo', 'Car', 'Van', 'Other']
  },
  vehicleNumber: {
    type: String,
    required: [true, 'Please provide vehicle number'],
    trim: true,
    uppercase: true
  },
  route: {
    from: {
      type: String,
      required: [true, 'Please specify starting point']
    },
    to: {
      type: String,
      required: [true, 'Please specify destination']
    }
  },
  currentArea: {
    type: String,
    required: [true, 'Please specify your current area']
  },
  profilePhoto: {
    type: String,
    default: '/uploads/default-driver.png'
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  isApproved: {
    type: Boolean,
    default: false
  },
  isBanned: {
    type: Boolean,
    default: false
  },
  totalRatings: {
    type: Number,
    default: 0
  },
  averageRating: {
    type: Number,
    default: 0
  },
  totalTrips: {
    type: Number,
    default: 0
  },
  role: {
    type: String,
    default: 'driver'
  }
}, { timestamps: true });

// Hash password before saving
DriverSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Match entered password to hashed password
DriverSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Generate JWT token
DriverSchema.methods.getSignedJwtToken = function() {
  return jwt.sign(
    { id: this._id, role: 'driver' },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE }
  );
};

module.exports = mongoose.model('Driver', DriverSchema);
