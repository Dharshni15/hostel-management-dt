const mongoose = require('mongoose');

const messFeedbackSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Student is required']
  },
  date: {
    type: Date,
    required: [true, 'Date is required'],
    default: Date.now
  },
  mealType: {
    type: String,
    required: [true, 'Meal type is required'],
    enum: ['breakfast', 'lunch', 'snacks', 'dinner']
  },
  menuItems: [{
    name: {
      type: String,
      required: true
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    }
  }],
  overallRating: {
    type: Number,
    required: [true, 'Overall rating is required'],
    min: 1,
    max: 5
  },
  aspects: {
    taste: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    quality: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    quantity: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    hygiene: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    service: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    }
  },
  comments: {
    type: String,
    maxlength: [300, 'Comments cannot exceed 300 characters']
  },
  suggestions: {
    type: String,
    maxlength: [200, 'Suggestions cannot exceed 200 characters']
  },
  emoji: {
    type: String,
    enum: ['😍', '😊', '😐', '😞', '😡'],
    required: true
  },
  isAnonymous: {
    type: Boolean,
    default: false
  },
  images: [String]
}, {
  timestamps: true
});

// Compound index to ensure one feedback per student per meal per day
messFeedbackSchema.index({ student: 1, date: 1, mealType: 1 }, { unique: true });

// Index for analytics queries
messFeedbackSchema.index({ date: 1, mealType: 1 });
messFeedbackSchema.index({ overallRating: 1 });

// Virtual for formatted date
messFeedbackSchema.virtual('formattedDate').get(function() {
  return this.date.toISOString().split('T')[0];
});

// Method to calculate average aspect rating
messFeedbackSchema.methods.getAverageAspectRating = function() {
  const aspects = this.aspects;
  const total = aspects.taste + aspects.quality + aspects.quantity + aspects.hygiene + aspects.service;
  return Math.round((total / 5) * 10) / 10;
};

module.exports = mongoose.model('MessFeedback', messFeedbackSchema);
