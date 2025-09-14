const express = require('express');
const { body, validationResult } = require('express-validator');
const Emergency = require('../models/Emergency');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Create emergency alert
// @route   POST /api/emergency
// @access  Private (Student only)
router.post('/', protect, authorize('student'), [
  body('type').isIn(['sos', 'medical', 'fire', 'security', 'other']).withMessage('Invalid emergency type'),
  body('location').notEmpty().withMessage('Location is required'),
  body('description').optional().isLength({ max: 300 }).withMessage('Description cannot exceed 300 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { type, description, location, coordinates } = req.body;

    const emergency = await Emergency.create({
      student: req.user._id,
      type,
      description,
      location,
      coordinates,
      priority: type === 'sos' ? 'critical' : 'high'
    });

    await emergency.populate('student', 'name studentId roomNumber phone');

    // TODO: Send immediate notifications to wardens/security
    console.log(`EMERGENCY ALERT: ${type.toUpperCase()} from ${emergency.student.name} at ${location}`);

    res.status(201).json({
      success: true,
      message: 'Emergency alert created successfully',
      emergency
    });

  } catch (error) {
    console.error('Emergency creation error:', error);
    res.status(500).json({ 
      message: 'Server error creating emergency alert',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Get emergencies
// @route   GET /api/emergency
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { status, type, student, page = 1, limit = 10 } = req.query;
    
    let query = {};
    
    // Students can only see their own emergencies
    if (req.user.role === 'student') {
      query.student = req.user._id;
    } else if (student) {
      query.student = student;
    }
    
    if (status) {
      query.status = status;
    }
    
    if (type) {
      query.type = type;
    }
    
    const emergencies = await Emergency.find(query)
      .populate('student', 'name studentId roomNumber phone')
      .populate('acknowledgedBy', 'name')
      .populate('resolvedBy', 'name')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
    
    const total = await Emergency.countDocuments(query);
    
    res.json({
      success: true,
      emergencies,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get emergencies error:', error);
    res.status(500).json({ 
      message: 'Server error getting emergencies',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Acknowledge emergency
// @route   PUT /api/emergency/:id/acknowledge
// @access  Private (Admin/Warden)
router.put('/:id/acknowledge', protect, authorize('admin', 'warden'), async (req, res) => {
  try {
    const emergency = await Emergency.findById(req.params.id);
    
    if (!emergency) {
      return res.status(404).json({ message: 'Emergency not found' });
    }

    if (emergency.status !== 'active') {
      return res.status(400).json({ message: 'Emergency is not active' });
    }

    emergency.status = 'acknowledged';
    emergency.acknowledgedBy = req.user._id;
    emergency.acknowledgedAt = new Date();
    emergency.responseTime = Math.floor((new Date() - emergency.createdAt) / (1000 * 60));

    await emergency.save();

    res.json({
      success: true,
      message: 'Emergency acknowledged successfully',
      emergency
    });

  } catch (error) {
    console.error('Acknowledge emergency error:', error);
    res.status(500).json({ 
      message: 'Server error acknowledging emergency',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Resolve emergency
// @route   PUT /api/emergency/:id/resolve
// @access  Private (Admin/Warden)
router.put('/:id/resolve', protect, authorize('admin', 'warden'), [
  body('notes').optional().isLength({ max: 500 }).withMessage('Notes cannot exceed 500 characters')
], async (req, res) => {
  try {
    const { notes } = req.body;

    const emergency = await Emergency.findById(req.params.id);
    
    if (!emergency) {
      return res.status(404).json({ message: 'Emergency not found' });
    }

    emergency.status = 'resolved';
    emergency.resolvedBy = req.user._id;
    emergency.resolvedAt = new Date();
    if (notes) {
      emergency.notes = notes;
    }

    await emergency.save();

    res.json({
      success: true,
      message: 'Emergency resolved successfully',
      emergency
    });

  } catch (error) {
    console.error('Resolve emergency error:', error);
    res.status(500).json({ 
      message: 'Server error resolving emergency',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

module.exports = router;
