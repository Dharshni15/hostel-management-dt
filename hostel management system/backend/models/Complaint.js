const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  complaintId: {
    type: String,
    unique: true,
    required: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Student is required']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['maintenance', 'cleanliness', 'food', 'security', 'noise', 'electricity', 'water', 'internet', 'other']
  },
  subcategory: {
    type: String,
    required: [true, 'Subcategory is required']
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['pending', 'acknowledged', 'in_progress', 'resolved', 'closed', 'rejected'],
    default: 'pending'
  },
  location: {
    type: String,
    required: [true, 'Location is required']
  },
  roomNumber: String,
  images: [String],
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedAt: Date,
  acknowledgedAt: Date,
  resolvedAt: Date,
  closedAt: Date,
  resolution: String,
  feedback: {
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    submittedAt: Date
  },
  chatHistory: [{
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    message: {
      type: String,
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    isBot: {
      type: Boolean,
      default: false
    }
  }],
  escalated: {
    type: Boolean,
    default: false
  },
  escalatedAt: Date,
  escalatedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  estimatedResolutionTime: Date,
  actualResolutionTime: Date
}, {
  timestamps: true
});

// Index for better query performance
complaintSchema.index({ complaintId: 1 });
complaintSchema.index({ student: 1 });
complaintSchema.index({ status: 1 });
complaintSchema.index({ category: 1 });
complaintSchema.index({ priority: 1 });

// Virtual for resolution time in hours
complaintSchema.virtual('resolutionTimeHours').get(function() {
  if (this.resolvedAt && this.createdAt) {
    return Math.floor((this.resolvedAt - this.createdAt) / (1000 * 60 * 60));
  }
  return null;
});

// Method to check if complaint is overdue
complaintSchema.methods.isOverdue = function() {
  if (this.status === 'resolved' || this.status === 'closed') return false;
  
  const now = new Date();
  const hoursElapsed = (now - this.createdAt) / (1000 * 60 * 60);
  
  switch (this.priority) {
    case 'urgent': return hoursElapsed > 2;
    case 'high': return hoursElapsed > 24;
    case 'medium': return hoursElapsed > 72;
    case 'low': return hoursElapsed > 168; // 1 week
    default: return false;
  }
};

// Pre-save middleware to generate complaint ID
complaintSchema.pre('save', function(next) {
  if (!this.complaintId) {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    this.complaintId = `CMP${year}${month}${day}${random}`;
  }
  next();
});

module.exports = mongoose.model('Complaint', complaintSchema);
