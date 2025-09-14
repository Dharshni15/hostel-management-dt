const express = require('express');
const { body, validationResult } = require('express-validator');
const Room = require('../models/Room');
const User = require('../models/User');
const CleanlinessReward = require('../models/CleanlinessReward');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get all rooms
// @route   GET /api/rooms
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { status, type, block, page = 1, limit = 10 } = req.query;
    
    let query = {};
    
    if (status) {
      query.status = status;
    }
    
    if (type) {
      query.type = type;
    }
    
    if (block) {
      query.block = block;
    }
    
    const rooms = await Room.find(query)
      .populate('occupants', 'name studentId')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ roomNumber: 1 });
    
    const total = await Room.countDocuments(query);
    
    res.json({
      success: true,
      rooms,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get rooms error:', error);
    res.status(500).json({ 
      message: 'Server error getting rooms',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Get room by ID
// @route   GET /api/rooms/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const room = await Room.findById(req.params.id)
      .populate('occupants', 'name studentId phone email');
    
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }
    
    res.json({
      success: true,
      room
    });
  } catch (error) {
    console.error('Get room error:', error);
    res.status(500).json({ 
      message: 'Server error getting room',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Create room
// @route   POST /api/rooms
// @access  Private (Admin only)
router.post('/', protect, authorize('admin'), [
  body('roomNumber').notEmpty().withMessage('Room number is required'),
  body('floor').isInt({ min: 1 }).withMessage('Floor must be a positive integer'),
  body('block').isIn(['A', 'B', 'C', 'D']).withMessage('Block must be A, B, C, or D'),
  body('type').isIn(['single', 'double', 'triple']).withMessage('Invalid room type'),
  body('capacity').isInt({ min: 1, max: 3 }).withMessage('Capacity must be between 1-3'),
  body('rent').isFloat({ min: 0 }).withMessage('Rent must be a positive number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const room = await Room.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Room created successfully',
      room
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Room number already exists' });
    }
    console.error('Create room error:', error);
    res.status(500).json({ 
      message: 'Server error creating room',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Allocate room to student
// @route   POST /api/rooms/:id/allocate
// @access  Private (Admin/Warden)
router.post('/:id/allocate', protect, authorize('admin', 'warden'), [
  body('studentId').isMongoId().withMessage('Valid student ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { studentId } = req.body;

    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      return res.status(404).json({ message: 'Student not found' });
    }

    if (!room.isAvailable()) {
      return res.status(400).json({ message: 'Room is not available' });
    }

    // Remove student from previous room if any
    if (student.roomNumber) {
      await Room.findOneAndUpdate(
        { roomNumber: student.roomNumber },
        { $pull: { occupants: studentId } }
      );
    }

    // Add student to new room
    room.occupants.push(studentId);
    if (room.occupants.length >= room.capacity) {
      room.status = 'occupied';
    }
    await room.save();

    // Update student's room number
    student.roomNumber = room.roomNumber;
    await student.save();

    res.json({
      success: true,
      message: 'Room allocated successfully',
      room: await room.populate('occupants', 'name studentId')
    });

  } catch (error) {
    console.error('Room allocation error:', error);
    res.status(500).json({ 
      message: 'Server error allocating room',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Submit cleanliness inspection
// @route   POST /api/rooms/:id/cleanliness
// @access  Private (Admin/Warden)
router.post('/:id/cleanliness', protect, authorize('admin', 'warden'), [
  body('criteria.bedMaking').isInt({ min: 0, max: 20 }).withMessage('Bed making score must be 0-20'),
  body('criteria.floorCleanliness').isInt({ min: 0, max: 20 }).withMessage('Floor cleanliness score must be 0-20'),
  body('criteria.bathroomCleanliness').isInt({ min: 0, max: 20 }).withMessage('Bathroom cleanliness score must be 0-20'),
  body('criteria.organization').isInt({ min: 0, max: 20 }).withMessage('Organization score must be 0-20'),
  body('criteria.overallHygiene').isInt({ min: 0, max: 20 }).withMessage('Overall hygiene score must be 0-20')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { criteria, comments, improvements, images } = req.body;

    const room = await Room.findById(req.params.id).populate('occupants', 'name studentId');
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    // Calculate total score
    const score = Object.values(criteria).reduce((sum, val) => sum + val, 0);

    const cleanlinessReward = await CleanlinessReward.create({
      room: room._id,
      students: room.occupants.map(student => student._id),
      inspectedBy: req.user._id,
      score,
      criteria,
      comments,
      improvements: improvements || [],
      images: images || []
    });

    // Update room cleanliness score
    room.cleanlinessScore = score;
    room.lastCleaned = new Date();
    await room.save();

    // Update student reward points
    if (cleanlinessReward.rewardPoints > 0) {
      await User.updateMany(
        { _id: { $in: room.occupants.map(s => s._id) } },
        { $inc: { rewardPoints: cleanlinessReward.rewardPoints } }
      );
    }

    res.status(201).json({
      success: true,
      message: 'Cleanliness inspection submitted successfully',
      inspection: await cleanlinessReward.populate('students', 'name studentId')
    });

  } catch (error) {
    console.error('Cleanliness inspection error:', error);
    res.status(500).json({ 
      message: 'Server error submitting inspection',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Get cleanliness leaderboard
// @route   GET /api/rooms/leaderboard
// @access  Private
router.get('/leaderboard', protect, async (req, res) => {
  try {
    const { month, year } = req.query;
    const currentDate = new Date();
    const targetMonth = month || (currentDate.getMonth() + 1);
    const targetYear = year || currentDate.getFullYear();

    const leaderboard = await CleanlinessReward.find({
      month: targetMonth,
      year: targetYear
    })
    .populate('room', 'roomNumber block')
    .populate('students', 'name studentId')
    .sort({ score: -1 })
    .limit(10);

    res.json({
      success: true,
      leaderboard,
      month: targetMonth,
      year: targetYear
    });

  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ 
      message: 'Server error getting leaderboard',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

module.exports = router;
