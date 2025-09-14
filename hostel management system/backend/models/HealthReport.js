const mongoose = require('mongoose');

const healthReportSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Student is required']
  },
  reportType: {
    type: String,
    required: [true, 'Report type is required'],
    enum: ['medical_checkup', 'vaccination', 'illness', 'injury', 'mental_health', 'other']
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  symptoms: [String],
  diagnosis: String,
  treatment: String,
  medications: [{
    name: String,
    dosage: String,
    frequency: String,
    duration: String
  }],
  doctorName: String,
  hospitalName: String,
  reportDate: {
    type: Date,
    required: [true, 'Report date is required']
  },
  followUpDate: Date,
  documents: [String], // URLs to uploaded documents
  isContagious: {
    type: Boolean,
    default: false
  },
  quarantineRequired: {
    type: Boolean,
    default: false
  },
  quarantinePeriod: Number, // in days
  emergencyContact: {
    name: String,
    phone: String,
    relation: String
  },
  status: {
    type: String,
    enum: ['active', 'recovered', 'ongoing', 'follow_up_required'],
    default: 'active'
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Index for better query performance
healthReportSchema.index({ student: 1 });
healthReportSchema.index({ reportType: 1 });
healthReportSchema.index({ reportDate: -1 });
healthReportSchema.index({ status: 1 });

module.exports = mongoose.model('HealthReport', healthReportSchema);
