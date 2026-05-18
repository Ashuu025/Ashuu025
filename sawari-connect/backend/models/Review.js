const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
  driver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Driver',
    required: true
  },
  passenger: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  rating: {
    type: Number,
    required: [true, 'Please provide a rating'],
    min: 1,
    max: 5
  },
  review: {
    type: String,
    maxlength: [500, 'Review cannot exceed 500 characters'],
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Prevent passenger from submitting more than one review per driver
ReviewSchema.index({ driver: 1, passenger: 1 }, { unique: true });

// Static method to calculate average rating for a driver
ReviewSchema.statics.calculateAverageRating = async function(driverId) {
  const result = await this.aggregate([
    { $match: { driver: driverId } },
    {
      $group: {
        _id: '$driver',
        averageRating: { $avg: '$rating' },
        totalRatings: { $sum: 1 }
      }
    }
  ]);

  try {
    if (result.length > 0) {
      await mongoose.model('Driver').findByIdAndUpdate(driverId, {
        averageRating: Math.round(result[0].averageRating * 10) / 10,
        totalRatings: result[0].totalRatings
      });
    } else {
      await mongoose.model('Driver').findByIdAndUpdate(driverId, {
        averageRating: 0,
        totalRatings: 0
      });
    }
  } catch (err) {
    console.error('Error calculating average rating:', err);
  }
};

// Recalculate after save
ReviewSchema.post('save', function() {
  this.constructor.calculateAverageRating(this.driver);
});

// Recalculate after remove
ReviewSchema.post('remove', function() {
  this.constructor.calculateAverageRating(this.driver);
});

module.exports = mongoose.model('Review', ReviewSchema);
