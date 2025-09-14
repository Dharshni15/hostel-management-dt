const mongoose = require('mongoose');

const emergencySchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Student is required']
  },
  type: {
    type: String,
    required: [true, 'Emergency type is required'],
    enum: ['sos', 'medical', 'fire', 'security', 'other']
  },
  description: {
    type: String,
    maxlength: [300, 'Description cannot exceed 300 characters']
  },
  location: {
    type: String,
    required: [true, 'Location is required']
  },
  coordinates: {
    latitude: Number,
    longitude: Number
  },
  status: {
    type: String,
    enum: ['active', 'acknowledged', 'resolved', 'false_alarm'],
    default: 'active'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'high'
  },
  acknowledgedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  acknowledgedAt: Date,
  resolvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  resolvedAt: Date,
  responseTime: Number, // in minutes
  notes: String,
  contactedAuthorities: [{
    authority: {
      type: String,
      enum: ['police', 'ambulance', 'fire_department', 'security', 'warden']
    },
    contactedAt: Date,
    contactNumber: String
  }]
}, {
  timestamps: true
});

// Index for better query performance
emergencySchema.index({ student: 1 });
emergencySchema.index({ status: 1 });
emergencySchema.index({ type: 1 });
emergencySchema.index({ createdAt: -1 });

// Virtual for response time calculation
emergencySchema.virtual('calculatedResponseTime').get(function() {
  if (this.acknowledgedAt) {
    return Math.floor((this.acknowledgedAt - this.createdAt) / (1000 * 60));
  }
  return null;
});

module.exports = mongoose.model('Emergency', emergencySchema);
