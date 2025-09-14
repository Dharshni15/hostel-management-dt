const mongoose = require('mongoose');

const visitorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Visitor name is required'],
    trim: true,
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit phone number']
  },
  email: {
    type: String,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  idProof: {
    type: String,
    required: [true, 'ID proof is required']
  },
  idNumber: {
    type: String,
    required: [true, 'ID number is required']
  },
  studentVisiting: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Student being visited is required']
  },
  purpose: {
    type: String,
    required: [true, 'Purpose of visit is required'],
    maxlength: [200, 'Purpose cannot exceed 200 characters']
  },
  relationship: {
    type: String,
    required: [true, 'Relationship with student is required'],
    enum: ['parent', 'sibling', 'friend', 'relative', 'other']
  },
  checkInTime: {
    type: Date,
    default: Date.now
  },
  checkOutTime: {
    type: Date
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'checked_in', 'checked_out', 'rejected'],
    default: 'pending'
  },
  otp: {
    code: String,
    expiresAt: Date,
    verified: {
      type: Boolean,
      default: false
    }
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: Date,
  rejectionReason: String,
  photo: String,
  faceData: String, // For face recognition (mock implementation)
  visitDuration: Number, // in minutes
  emergencyContact: {
    name: String,
    phone: String
  }
}, {
  timestamps: true
});

// Index for better query performance
visitorSchema.index({ phone: 1 });
visitorSchema.index({ studentVisiting: 1 });
visitorSchema.index({ status: 1 });
visitorSchema.index({ checkInTime: 1 });

// Virtual for visit duration
visitorSchema.virtual('actualDuration').get(function() {
  if (this.checkInTime && this.checkOutTime) {
    return Math.floor((this.checkOutTime - this.checkInTime) / (1000 * 60)); // in minutes
  }
  return null;
});

// Method to generate OTP
visitorSchema.methods.generateOTP = function() {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  this.otp = {
    code: otp,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
    verified: false
  };
  return otp;
};

// Method to verify OTP
visitorSchema.methods.verifyOTP = function(inputOTP) {
  if (!this.otp || !this.otp.code) return false;
  if (this.otp.expiresAt < new Date()) return false;
  return this.otp.code === inputOTP;
};

module.exports = mongoose.model('Visitor', visitorSchema);
