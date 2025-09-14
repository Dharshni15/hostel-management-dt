const express = require('express');
const { body, validationResult } = require('express-validator');
const Visitor = require('../models/Visitor');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Register visitor
// @route   POST /api/visitors/register
// @access  Public
router.post('/register', [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('phone').matches(/^[0-9]{10}$/).withMessage('Please enter a valid 10-digit phone number'),
  body('idProof').notEmpty().withMessage('ID proof type is required'),
  body('idNumber').notEmpty().withMessage('ID number is required'),
  body('studentVisiting').isMongoId().withMessage('Valid student ID is required'),
  body('purpose').trim().isLength({ min: 5 }).withMessage('Purpose must be at least 5 characters'),
  body('relationship').isIn(['parent', 'sibling', 'friend', 'relative', 'other']).withMessage('Invalid relationship')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { name, phone, email, idProof, idNumber, studentVisiting, purpose, relationship } = req.body;

    // Check if student exists
    const student = await User.findById(studentVisiting);
    if (!student || student.role !== 'student') {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Create visitor
    const visitor = await Visitor.create({
      name,
      phone,
      email,
      idProof,
      idNumber,
      studentVisiting,
      purpose,
      relationship
    });

    // Generate OTP
    const otp = visitor.generateOTP();
    await visitor.save();

    // TODO: Send OTP via SMS/Email (mock implementation)
    console.log(`OTP for visitor ${name}: ${otp}`);

    res.status(201).json({
      success: true,
      message: 'Visitor registered successfully. OTP sent to your phone.',
      visitorId: visitor._id,
      otp: process.env.NODE_ENV === 'development' ? otp : undefined // Only show in development
    });

  } catch (error) {
    console.error('Visitor registration error:', error);
    res.status(500).json({ 
      message: 'Server error during visitor registration',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Verify OTP
// @route   POST /api/visitors/verify-otp
// @access  Public
router.post('/verify-otp', [
  body('visitorId').isMongoId().withMessage('Valid visitor ID is required'),
  body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { visitorId, otp } = req.body;

    const visitor = await Visitor.findById(visitorId).populate('studentVisiting', 'name roomNumber');
    
    if (!visitor) {
      return res.status(404).json({ message: 'Visitor not found' });
    }

    if (visitor.verifyOTP(otp)) {
      visitor.otp.verified = true;
      visitor.status = 'approved';
      await visitor.save();

      res.json({
        success: true,
        message: 'OTP verified successfully. You can now check in.',
        visitor: {
          id: visitor._id,
          name: visitor.name,
          studentVisiting: visitor.studentVisiting,
          status: visitor.status
        }
      });
    } else {
      res.status(400).json({ message: 'Invalid or expired OTP' });
    }

  } catch (error) {
    console.error('OTP verification error:', error);
    res.status(500).json({ 
      message: 'Server error during OTP verification',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Check in visitor
// @route   POST /api/visitors/:id/checkin
// @access  Private (Warden/Admin)
router.post('/:id/checkin', protect, authorize('admin', 'warden'), async (req, res) => {
  try {
    const visitor = await Visitor.findById(req.params.id).populate('studentVisiting', 'name roomNumber');
    
    if (!visitor) {
      return res.status(404).json({ message: 'Visitor not found' });
    }

    if (visitor.status !== 'approved') {
      return res.status(400).json({ message: 'Visitor not approved for check-in' });
    }

    if (!visitor.otp.verified) {
      return res.status(400).json({ message: 'OTP not verified' });
    }

    visitor.status = 'checked_in';
    visitor.checkInTime = new Date();
    visitor.approvedBy = req.user._id;
    visitor.approvedAt = new Date();
    
    await visitor.save();

    res.json({
      success: true,
      message: 'Visitor checked in successfully',
      visitor
    });

  } catch (error) {
    console.error('Check-in error:', error);
    res.status(500).json({ 
      message: 'Server error during check-in',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Check out visitor
// @route   POST /api/visitors/:id/checkout
// @access  Private (Warden/Admin)
router.post('/:id/checkout', protect, authorize('admin', 'warden'), async (req, res) => {
  try {
    const visitor = await Visitor.findById(req.params.id);
    
    if (!visitor) {
      return res.status(404).json({ message: 'Visitor not found' });
    }

    if (visitor.status !== 'checked_in') {
      return res.status(400).json({ message: 'Visitor not checked in' });
    }

    visitor.status = 'checked_out';
    visitor.checkOutTime = new Date();
    
    await visitor.save();

    res.json({
      success: true,
      message: 'Visitor checked out successfully',
      visitor,
      visitDuration: visitor.actualDuration
    });

  } catch (error) {
    console.error('Check-out error:', error);
    res.status(500).json({ 
      message: 'Server error during check-out',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Get all visitors
// @route   GET /api/visitors
// @access  Private (Admin/Warden)
router.get('/', protect, authorize('admin', 'warden'), async (req, res) => {
  try {
    const { status, date, page = 1, limit = 10 } = req.query;
    
    let query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (date) {
      const startDate = new Date(date);
      const endDate = new Date(date);
      endDate.setDate(endDate.getDate() + 1);
      
      query.checkInTime = {
        $gte: startDate,
        $lt: endDate
      };
    }
    
    const visitors = await Visitor.find(query)
      .populate('studentVisiting', 'name roomNumber studentId')
      .populate('approvedBy', 'name')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
    
    const total = await Visitor.countDocuments(query);
    
    res.json({
      success: true,
      visitors,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get visitors error:', error);
    res.status(500).json({ 
      message: 'Server error getting visitors',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Get visitor by ID
// @route   GET /api/visitors/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const visitor = await Visitor.findById(req.params.id)
      .populate('studentVisiting', 'name roomNumber studentId')
      .populate('approvedBy', 'name');
    
    if (!visitor) {
      return res.status(404).json({ message: 'Visitor not found' });
    }
    
    res.json({
      success: true,
      visitor
    });
  } catch (error) {
    console.error('Get visitor error:', error);
    res.status(500).json({ 
      message: 'Server error getting visitor',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

module.exports = router;
