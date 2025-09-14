const mongoose = require('mongoose');

const parcelSchema = new mongoose.Schema({
  trackingNumber: {
    type: String,
    required: [true, 'Tracking number is required'],
    unique: true,
    trim: true
  },
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Recipient is required']
  },
  senderName: {
    type: String,
    required: [true, 'Sender name is required'],
    trim: true
  },
  senderAddress: {
    type: String,
    required: [true, 'Sender address is required']
  },
  courierService: {
    type: String,
    required: [true, 'Courier service is required'],
    enum: ['bluedart', 'fedex', 'dhl', 'amazon', 'flipkart', 'dtdc', 'other']
  },
  parcelType: {
    type: String,
    required: [true, 'Parcel type is required'],
    enum: ['document', 'package', 'food', 'medicine', 'electronics', 'clothing', 'other']
  },
  weight: {
    type: Number,
    min: 0
  },
  dimensions: {
    length: Number,
    width: Number,
    height: Number
  },
  description: {
    type: String,
    maxlength: [200, 'Description cannot exceed 200 characters']
  },
  arrivalDate: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['arrived', 'notified', 'collected', 'returned'],
    default: 'arrived'
  },
  notificationSent: {
    type: Boolean,
    default: false
  },
  notificationSentAt: Date,
  collectedAt: Date,
  collectedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  collectorSignature: String,
  storageLocation: {
    type: String,
    required: [true, 'Storage location is required']
  },
  specialInstructions: String,
  isFragile: {
    type: Boolean,
    default: false
  },
  requiresSignature: {
    type: Boolean,
    default: true
  },
  images: [String],
  loggedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Logged by is required']
  },
  returnDate: Date,
  returnReason: String
}, {
  timestamps: true
});

// Index for better query performance
parcelSchema.index({ trackingNumber: 1 });
parcelSchema.index({ recipient: 1 });
parcelSchema.index({ status: 1 });
parcelSchema.index({ arrivalDate: 1 });

// Virtual for days since arrival
parcelSchema.virtual('daysSinceArrival').get(function() {
  const now = new Date();
  const arrival = new Date(this.arrivalDate);
  return Math.floor((now - arrival) / (1000 * 60 * 60 * 24));
});

// Method to check if parcel is overdue for collection
parcelSchema.methods.isOverdue = function() {
  return this.daysSinceArrival > 7 && this.status !== 'collected';
};

// Pre-save middleware to generate tracking number if not provided
parcelSchema.pre('save', function(next) {
  if (!this.trackingNumber) {
    const timestamp = Date.now().toString();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    this.trackingNumber = `HMS${timestamp.slice(-6)}${random}`;
  }
  next();
});

module.exports = mongoose.model('Parcel', parcelSchema);
