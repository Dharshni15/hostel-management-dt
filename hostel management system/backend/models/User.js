const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit phone number']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  role: {
    type: String,
    enum: ['admin', 'warden', 'student', 'visitor'],
    default: 'student'
  },
  studentId: {
    type: String,
    unique: true,
    sparse: true,
    required: function() { return this.role === 'student'; }
  },
  roomNumber: {
    type: String,
    required: false
  },
  course: {
    type: String,
    required: function() { return this.role === 'student'; }
  },
  year: {
    type: Number,
    required: function() { return this.role === 'student'; },
    min: 1,
    max: 4
  },
  guardianName: {
    type: String,
    required: function() { return this.role === 'student'; }
  },
  guardianPhone: {
    type: String,
    required: function() { return this.role === 'student'; },
    match: [/^[0-9]{10}$/, 'Please enter a valid 10-digit phone number']
  },
  emergencyContact: {
    name: String,
    phone: String,
    relation: String
  },
  profileImage: {
    type: String,
    default: ''
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date
  },
  preferences: {
    roomType: {
      type: String,
      enum: ['single', 'double', 'triple'],
      default: 'double'
    },
    roommatePreference: String,
    studyHabits: {
      type: String,
      enum: ['early_bird', 'night_owl', 'flexible'],
      default: 'flexible'
    },
    cleanliness: {
      type: Number,
      min: 1,
      max: 5,
      default: 3
    },
    socialLevel: {
      type: String,
      enum: ['introvert', 'extrovert', 'ambivert'],
      default: 'ambivert'
    }
  },
  rewardPoints: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index for better query performance
userSchema.index({ email: 1 });
userSchema.index({ studentId: 1 });
userSchema.index({ role: 1 });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Generate student ID
userSchema.pre('save', function(next) {
  if (this.role === 'student' && !this.studentId) {
    const year = new Date().getFullYear().toString().slice(-2);
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    this.studentId = `HMS${year}${random}`;
  }
  next();
});

module.exports = mongoose.model('User', userSchema);
