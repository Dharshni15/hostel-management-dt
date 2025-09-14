const mongoose = require('mongoose');

const gatePassSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Student is required']
  },
  requestDate: {
    type: Date,
    default: Date.now
  },
  outDate: {
    type: Date,
    required: [true, 'Out date is required']
  },
  outTime: {
    type: String,
    required: [true, 'Out time is required']
  },
  expectedReturnDate: {
    type: Date,
    required: [true, 'Expected return date is required']
  },
  expectedReturnTime: {
    type: String,
    required: [true, 'Expected return time is required']
  },
  actualReturnDate: Date,
  actualReturnTime: String,
  purpose: {
    type: String,
    required: [true, 'Purpose is required'],
    maxlength: [200, 'Purpose cannot exceed 200 characters']
  },
  destination: {
    type: String,
    required: [true, 'Destination is required'],
    maxlength: [100, 'Destination cannot exceed 100 characters']
  },
  emergencyContact: {
    name: {
      type: String,
      required: [true, 'Emergency contact name is required']
    },
    phone: {
      type: String,
      required: [true, 'Emergency contact phone is required'],
      match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit phone number']
    },
    relation: {
      type: String,
      required: [true, 'Relation is required']
    }
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'used', 'expired'],
    default: 'pending'
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  approvedAt: Date,
  rejectedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  rejectedAt: Date,
  rejectionReason: String,
  qrCode: String,
  usedAt: Date,
  remarks: String,
  isOvernight: {
    type: Boolean,
    default: false
  },
  parentApproval: {
    required: {
      type: Boolean,
      default: false
    },
    obtained: {
      type: Boolean,
      default: false
    },
    contact: String
  }
}, {
  timestamps: true
});

// Index for better query performance
gatePassSchema.index({ student: 1 });
gatePassSchema.index({ status: 1 });
gatePassSchema.index({ outDate: 1 });

// Virtual for checking if pass is expired
gatePassSchema.virtual('isExpired').get(function() {
  if (this.status === 'approved') {
    const now = new Date();
    const expectedReturn = new Date(`${this.expectedReturnDate.toDateString()} ${this.expectedReturnTime}`);
    return now > expectedReturn;
  }
  return false;
});

// Method to check if pass is valid for use
gatePassSchema.methods.isValidForUse = function() {
  return this.status === 'approved' && !this.isExpired && !this.usedAt;
};

// Pre-save middleware to set overnight flag
gatePassSchema.pre('save', function(next) {
  const outDate = new Date(this.outDate);
  const returnDate = new Date(this.expectedReturnDate);
  
  // Check if return date is different from out date
  this.isOvernight = outDate.toDateString() !== returnDate.toDateString();
  
  // Set parent approval requirement for overnight passes
  if (this.isOvernight) {
    this.parentApproval.required = true;
  }
  
  next();
});

module.exports = mongoose.model('GatePass', gatePassSchema);
