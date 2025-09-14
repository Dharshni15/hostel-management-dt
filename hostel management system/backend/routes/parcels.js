const express = require('express');
const { body, validationResult } = require('express-validator');
const Parcel = require('../models/Parcel');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Log new parcel
// @route   POST /api/parcels
// @access  Private (Admin/Warden)
router.post('/', protect, authorize('admin', 'warden'), [
  body('recipient').isMongoId().withMessage('Valid recipient ID is required'),
  body('senderName').trim().isLength({ min: 2 }).withMessage('Sender name must be at least 2 characters'),
  body('senderAddress').trim().isLength({ min: 10 }).withMessage('Sender address must be at least 10 characters'),
  body('courierService').isIn(['bluedart', 'fedex', 'dhl', 'amazon', 'flipkart', 'dtdc', 'other']).withMessage('Invalid courier service'),
  body('parcelType').isIn(['document', 'package', 'food', 'medicine', 'electronics', 'clothing', 'other']).withMessage('Invalid parcel type'),
  body('storageLocation').notEmpty().withMessage('Storage location is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { recipient, senderName, senderAddress, courierService, parcelType, weight, dimensions, description, storageLocation, specialInstructions, isFragile, trackingNumber } = req.body;

    // Check if recipient exists and is a student
    const student = await User.findById(recipient);
    if (!student || student.role !== 'student') {
      return res.status(404).json({ message: 'Student not found' });
    }

    const parcel = await Parcel.create({
      trackingNumber,
      recipient,
      senderName,
      senderAddress,
      courierService,
      parcelType,
      weight,
      dimensions,
      description,
      storageLocation,
      specialInstructions,
      isFragile,
      loggedBy: req.user._id
    });

    await parcel.populate('recipient', 'name studentId roomNumber');

    // TODO: Send notification to student (email/SMS)
    console.log(`Parcel notification sent to ${student.name} for tracking: ${parcel.trackingNumber}`);

    res.status(201).json({
      success: true,
      message: 'Parcel logged successfully',
      parcel
    });

  } catch (error) {
    console.error('Parcel logging error:', error);
    res.status(500).json({ 
      message: 'Server error logging parcel',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Get parcels
// @route   GET /api/parcels
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { status, recipient, page = 1, limit = 10 } = req.query;
    
    let query = {};
    
    // Students can only see their own parcels
    if (req.user.role === 'student') {
      query.recipient = req.user._id;
    } else if (recipient) {
      query.recipient = recipient;
    }
    
    if (status) {
      query.status = status;
    }
    
    const parcels = await Parcel.find(query)
      .populate('recipient', 'name studentId roomNumber')
      .populate('loggedBy', 'name')
      .populate('collectedBy', 'name')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ arrivalDate: -1 });
    
    const total = await Parcel.countDocuments(query);
    
    res.json({
      success: true,
      parcels,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get parcels error:', error);
    res.status(500).json({ 
      message: 'Server error getting parcels',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Get parcel by ID
// @route   GET /api/parcels/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const parcel = await Parcel.findById(req.params.id)
      .populate('recipient', 'name studentId roomNumber')
      .populate('loggedBy', 'name')
      .populate('collectedBy', 'name');
    
    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found' });
    }
    
    // Students can only view their own parcels
    if (req.user.role === 'student' && parcel.recipient._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    res.json({
      success: true,
      parcel
    });
  } catch (error) {
    console.error('Get parcel error:', error);
    res.status(500).json({ 
      message: 'Server error getting parcel',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Mark parcel as collected
// @route   PUT /api/parcels/:id/collect
// @access  Private
router.put('/:id/collect', protect, async (req, res) => {
  try {
    const parcel = await Parcel.findById(req.params.id).populate('recipient', 'name studentId');
    
    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found' });
    }

    if (parcel.status !== 'arrived' && parcel.status !== 'notified') {
      return res.status(400).json({ message: 'Parcel is not available for collection' });
    }

    // Students can only collect their own parcels, staff can collect any
    if (req.user.role === 'student' && parcel.recipient._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only collect your own parcels' });
    }

    parcel.status = 'collected';
    parcel.collectedAt = new Date();
    parcel.collectedBy = req.user._id;

    await parcel.save();

    res.json({
      success: true,
      message: 'Parcel marked as collected',
      parcel
    });

  } catch (error) {
    console.error('Parcel collection error:', error);
    res.status(500).json({ 
      message: 'Server error collecting parcel',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Send notification for parcel
// @route   POST /api/parcels/:id/notify
// @access  Private (Admin/Warden)
router.post('/:id/notify', protect, authorize('admin', 'warden'), async (req, res) => {
  try {
    const parcel = await Parcel.findById(req.params.id).populate('recipient', 'name phone email');
    
    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found' });
    }

    if (parcel.status !== 'arrived') {
      return res.status(400).json({ message: 'Parcel is not in arrived status' });
    }

    parcel.status = 'notified';
    parcel.notificationSent = true;
    parcel.notificationSentAt = new Date();

    await parcel.save();

    // TODO: Send actual notification (email/SMS)
    console.log(`Notification sent to ${parcel.recipient.name} for parcel ${parcel.trackingNumber}`);

    res.json({
      success: true,
      message: 'Notification sent successfully',
      parcel
    });

  } catch (error) {
    console.error('Notification error:', error);
    res.status(500).json({ 
      message: 'Server error sending notification',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Get overdue parcels
// @route   GET /api/parcels/overdue
// @access  Private (Admin/Warden)
router.get('/overdue', protect, authorize('admin', 'warden'), async (req, res) => {
  try {
    const parcels = await Parcel.find({
      status: { $in: ['arrived', 'notified'] },
      arrivalDate: { $lte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } // 7 days ago
    })
    .populate('recipient', 'name studentId roomNumber phone')
    .sort({ arrivalDate: 1 });

    res.json({
      success: true,
      parcels,
      count: parcels.length
    });

  } catch (error) {
    console.error('Get overdue parcels error:', error);
    res.status(500).json({ 
      message: 'Server error getting overdue parcels',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Update parcel
// @route   PUT /api/parcels/:id
// @access  Private (Admin/Warden)
router.put('/:id', protect, authorize('admin', 'warden'), async (req, res) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    
    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found' });
    }

    const allowedUpdates = ['storageLocation', 'specialInstructions', 'description', 'weight'];
    const updates = {};

    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const updatedParcel = await Parcel.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).populate('recipient', 'name studentId roomNumber');

    res.json({
      success: true,
      message: 'Parcel updated successfully',
      parcel: updatedParcel
    });

  } catch (error) {
    console.error('Update parcel error:', error);
    res.status(500).json({ 
      message: 'Server error updating parcel',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

module.exports = router;
