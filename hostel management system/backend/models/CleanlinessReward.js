const mongoose = require('mongoose');

const cleanlinessRewardSchema = new mongoose.Schema({
  room: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Room',
    required: [true, 'Room is required']
  },
  students: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  inspectionDate: {
    type: Date,
    required: [true, 'Inspection date is required'],
    default: Date.now
  },
  inspectedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Inspector is required']
  },
  score: {
    type: Number,
    required: [true, 'Score is required'],
    min: 0,
    max: 100
  },
  criteria: {
    bedMaking: {
      type: Number,
      min: 0,
      max: 20,
      required: true
    },
    floorCleanliness: {
      type: Number,
      min: 0,
      max: 20,
      required: true
    },
    bathroomCleanliness: {
      type: Number,
      min: 0,
      max: 20,
      required: true
    },
    organization: {
      type: Number,
      min: 0,
      max: 20,
      required: true
    },
    overallHygiene: {
      type: Number,
      min: 0,
      max: 20,
      required: true
    }
  },
  images: [{
    url: String,
    description: String,
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  rewardPoints: {
    type: Number,
    default: 0
  },
  badge: {
    type: String,
    enum: ['bronze', 'silver', 'gold', 'platinum'],
    default: null
  },
  comments: String,
  improvements: [String],
  month: {
    type: Number,
    required: true,
    min: 1,
    max: 12
  },
  year: {
    type: Number,
    required: true
  }
}, {
  timestamps: true
});

// Compound index for monthly rankings
cleanlinessRewardSchema.index({ month: 1, year: 1, score: -1 });
cleanlinessRewardSchema.index({ room: 1, inspectionDate: -1 });

// Pre-save middleware to calculate reward points and badge
cleanlinessRewardSchema.pre('save', function(next) {
  // Calculate reward points based on score
  if (this.score >= 90) {
    this.rewardPoints = 100;
    this.badge = 'platinum';
  } else if (this.score >= 80) {
    this.rewardPoints = 75;
    this.badge = 'gold';
  } else if (this.score >= 70) {
    this.rewardPoints = 50;
    this.badge = 'silver';
  } else if (this.score >= 60) {
    this.rewardPoints = 25;
    this.badge = 'bronze';
  } else {
    this.rewardPoints = 0;
    this.badge = null;
  }

  // Set month and year from inspection date
  const date = new Date(this.inspectionDate);
  this.month = date.getMonth() + 1;
  this.year = date.getFullYear();

  next();
});

module.exports = mongoose.model('CleanlinessReward', cleanlinessRewardSchema);
