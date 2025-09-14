const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomNumber: {
    type: String,
    required: [true, 'Room number is required'],
    unique: true,
    trim: true
  },
  floor: {
    type: Number,
    required: [true, 'Floor is required'],
    min: 1
  },
  block: {
    type: String,
    required: [true, 'Block is required'],
    enum: ['A', 'B', 'C', 'D']
  },
  type: {
    type: String,
    required: [true, 'Room type is required'],
    enum: ['single', 'double', 'triple']
  },
  capacity: {
    type: Number,
    required: [true, 'Capacity is required'],
    min: 1,
    max: 3
  },
  occupants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  amenities: [{
    type: String,
    enum: ['wifi', 'ac', 'balcony', 'attached_bathroom', 'study_table', 'wardrobe']
  }],
  rent: {
    type: Number,
    required: [true, 'Rent is required'],
    min: 0
  },
  status: {
    type: String,
    enum: ['available', 'occupied', 'maintenance', 'reserved'],
    default: 'available'
  },
  cleanlinessScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  lastCleaned: {
    type: Date,
    default: Date.now
  },
  maintenanceRequests: [{
    issue: String,
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reportedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'resolved'],
      default: 'pending'
    }
  }],
  images: [String]
}, {
  timestamps: true
});

// Index for better query performance
roomSchema.index({ roomNumber: 1 });
roomSchema.index({ status: 1 });
roomSchema.index({ type: 1 });

// Virtual for available spots
roomSchema.virtual('availableSpots').get(function() {
  return this.capacity - this.occupants.length;
});

// Method to check if room is available
roomSchema.methods.isAvailable = function() {
  return this.status === 'available' && this.occupants.length < this.capacity;
};

module.exports = mongoose.model('Room', roomSchema);
