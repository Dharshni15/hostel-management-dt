const express = require('express');
const { body, validationResult } = require('express-validator');
const QRCode = require('qrcode');
const GatePass = require('../models/GatePass');
const { protect, authorize, checkStudentAccess } = require('../middleware/auth');

const router = express.Router();

// @desc    Create gate pass request
// @route   POST /api/gate-passes
// @access  Private (Student)
router.post('/', protect, [
  body('outDate').isISO8601().withMessage('Valid out date is required'),
  body('outTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid out time is required (HH:MM)'),
  body('expectedReturnDate').isISO8601().withMessage('Valid return date is required'),
  body('expectedReturnTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Valid return time is required (HH:MM)'),
  body('purpose').trim().isLength({ min: 5 }).withMessage('Purpose is required and must be at least 5 characters'),
  body('destination').trim().isLength({ min: 3 }).withMessage('Destination must be at least 3 characters'),
  body('emergencyContact.name').optional().notEmpty().withMessage('Emergency contact name is required'),
  body('emergencyContact.phone').optional().matches(/^[0-9]{10}$/).withMessage('Valid emergency contact phone is required'),
  body('emergencyContact.relation').optional().notEmpty().withMessage('Emergency contact relation is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { purpose, outDate, outTime, expectedReturnDate, expectedReturnTime, destination, emergencyContact } = req.body;

    // Students create for themselves, admins/wardens can create for any student
    let studentId = req.user._id;
    
    if (req.user.role === 'student') {
      studentId = req.user._id;
    } else if (['admin', 'warden'].includes(req.user.role)) {
      // Admin/warden can create gate pass for any student
      if (req.body.studentId) {
        studentId = req.body.studentId;
      } else {
        return res.status(400).json({ message: 'Student ID is required when creating gate pass as admin/warden' });
      }
    } else {
      return res.status(403).json({ message: 'Unauthorized to create gate pass requests' });
    }

    // Check if out date is not in the past
    const outDateTime = new Date(`${outDate} ${outTime}`);
    if (outDateTime < new Date()) {
      return res.status(400).json({ message: 'Out date and time cannot be in the past' });
    }

    // Check if return date is after out date
    const returnDateTime = new Date(`${expectedReturnDate} ${expectedReturnTime}`);
    if (returnDateTime <= outDateTime) {
      return res.status(400).json({ message: 'Return date and time must be after out date and time' });
    }

    const gatePass = await GatePass.create({
      student: studentId,
      purpose,
      outDate,
      outTime,
      expectedReturnDate,
      expectedReturnTime,
      destination,
      emergencyContact: emergencyContact && emergencyContact.name ? emergencyContact : {
        name: 'Parent/Guardian',
        phone: '0000000000',
        relation: 'Parent'
      }
    });

    await gatePass.populate('student', 'name studentId roomNumber');

    res.status(201).json({
      success: true,
      message: 'Gate pass request submitted successfully',
      gatePass
    });

  } catch (error) {
    console.error('Gate pass creation error:', error);
    res.status(500).json({ 
      message: 'Server error creating gate pass',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Get gate passes (Students see only their own, Wardens/Admins see all)
// @route   GET /api/gate-passes
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { status, student, page = 1, limit = 10 } = req.query;
    
    let query = {};
    
    // Students can only see their own gate passes
    if (req.user.role === 'student') {
      query.student = req.user._id;
    } else if (student) {
      query.student = student;
    }
    
    if (status) {
      query.status = status;
    }
    
    const gatePasses = await GatePass.find(query)
      .populate('student', 'name studentId roomNumber')
      .populate('approvedBy', 'name')
      .populate('rejectedBy', 'name')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
    
    const total = await GatePass.countDocuments(query);
    
    res.json({
      success: true,
      gatePasses,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get gate passes error:', error);
    res.status(500).json({ 
      message: 'Server error getting gate passes',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Get gate pass by ID
// @route   GET /api/gate-passes/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const gatePass = await GatePass.findById(req.params.id)
      .populate('student', 'name studentId roomNumber')
      .populate('approvedBy', 'name')
      .populate('rejectedBy', 'name');
    
    if (!gatePass) {
      return res.status(404).json({ message: 'Gate pass not found' });
    }
    
    // Students can only view their own gate passes
    if (req.user.role === 'student' && gatePass.student._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    res.json({
      success: true,
      gatePass
    });
  } catch (error) {
    console.error('Get gate pass error:', error);
    res.status(500).json({ 
      message: 'Server error getting gate pass',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Update gate pass status
// @route   PUT /api/gate-passes/:id/status
// @access  Private (Warden/Admin)
router.put('/:id/status', protect, authorize('admin', 'warden'), async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const gatePass = await GatePass.findById(req.params.id).populate('student', 'name studentId');
    
    if (!gatePass) {
      return res.status(404).json({ message: 'Gate pass not found' });
    }

    if (gatePass.status !== 'pending') {
      return res.status(400).json({ message: 'Gate pass is not pending approval' });
    }

    if (status === 'approved') {
      // Generate QR code
      const qrData = {
        gatePassId: gatePass._id,
        studentId: gatePass.student.studentId,
        studentName: gatePass.student.name,
        outDate: gatePass.outDate,
        returnDate: gatePass.expectedReturnDate,
        purpose: gatePass.purpose
      };

      const qrCode = await QRCode.toDataURL(JSON.stringify(qrData));

      gatePass.status = 'approved';
      gatePass.approvedBy = req.user._id;
      gatePass.approvedAt = new Date();
      gatePass.qrCode = qrCode;
    } else {
      gatePass.status = 'rejected';
      gatePass.rejectedBy = req.user._id;
      gatePass.rejectedAt = new Date();
    }

    await gatePass.save();

    res.json({
      success: true,
      message: `Gate pass ${status} successfully`,
      gatePass
    });

  } catch (error) {
    console.error('Gate pass status update error:', error);
    res.status(500).json({ 
      message: 'Server error updating gate pass status',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Approve gate pass
// @route   PUT /api/gate-passes/:id/approve
// @access  Private (Warden/Admin)
router.put('/:id/approve', protect, authorize('admin', 'warden'), async (req, res) => {
  try {
    const gatePass = await GatePass.findById(req.params.id).populate('student', 'name studentId');
    
    if (!gatePass) {
      return res.status(404).json({ message: 'Gate pass not found' });
    }

    if (gatePass.status !== 'pending') {
      return res.status(400).json({ message: 'Gate pass is not pending approval' });
    }

    // Generate QR code
    const qrData = {
      gatePassId: gatePass._id,
      studentId: gatePass.student.studentId,
      studentName: gatePass.student.name,
      outDate: gatePass.outDate,
      returnDate: gatePass.expectedReturnDate,
      purpose: gatePass.purpose
    };

    const qrCode = await QRCode.toDataURL(JSON.stringify(qrData));

    gatePass.status = 'approved';
    gatePass.approvedBy = req.user._id;
    gatePass.approvedAt = new Date();
    gatePass.qrCode = qrCode;

    await gatePass.save();

    res.json({
      success: true,
      message: 'Gate pass approved successfully',
      gatePass
    });

  } catch (error) {
    console.error('Gate pass approval error:', error);
    res.status(500).json({ 
      message: 'Server error approving gate pass',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Reject gate pass (Only Warden/Admin can reject)
// @route   PUT /api/gate-passes/:id/reject
// @access  Private (Admin/Warden only)
router.put('/:id/reject', protect, authorize('admin', 'warden'), [
  body('rejectionReason').trim().isLength({ min: 5 }).withMessage('Rejection reason must be at least 5 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { rejectionReason } = req.body;

    const gatePass = await GatePass.findById(req.params.id);
    
    if (!gatePass) {
      return res.status(404).json({ message: 'Gate pass not found' });
    }

    if (gatePass.status !== 'pending') {
      return res.status(400).json({ message: 'Gate pass is not pending approval' });
    }

    gatePass.status = 'rejected';
    gatePass.rejectedBy = req.user._id;
    gatePass.rejectedAt = new Date();
    gatePass.rejectionReason = rejectionReason;

    await gatePass.save();

    res.json({
      success: true,
      message: 'Gate pass rejected successfully',
      gatePass
    });

  } catch (error) {
    console.error('Gate pass rejection error:', error);
    res.status(500).json({ 
      message: 'Server error rejecting gate pass',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Use gate pass (scan QR)
// @route   POST /api/gate-passes/:id/use
// @access  Private (Warden/Admin)
router.post('/:id/use', protect, authorize('admin', 'warden'), async (req, res) => {
  try {
    const gatePass = await GatePass.findById(req.params.id).populate('student', 'name studentId');
    
    if (!gatePass) {
      return res.status(404).json({ message: 'Gate pass not found' });
    }

    if (!gatePass.isValidForUse()) {
      return res.status(400).json({ message: 'Gate pass is not valid for use' });
    }

    gatePass.status = 'used';
    gatePass.usedAt = new Date();

    await gatePass.save();

    res.json({
      success: true,
      message: 'Gate pass used successfully',
      gatePass
    });

  } catch (error) {
    console.error('Gate pass usage error:', error);
    res.status(500).json({ 
      message: 'Server error using gate pass',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Validate QR code
// @route   POST /api/gate-passes/validate-qr
// @access  Private (Warden/Admin)
router.post('/validate-qr', protect, authorize('admin', 'warden'), [
  body('qrData').notEmpty().withMessage('QR data is required')
], async (req, res) => {
  try {
    const { qrData } = req.body;
    
    let parsedData;
    try {
      parsedData = JSON.parse(qrData);
    } catch (error) {
      return res.status(400).json({ message: 'Invalid QR code format' });
    }

    const gatePass = await GatePass.findById(parsedData.gatePassId).populate('student', 'name studentId');
    
    if (!gatePass) {
      return res.status(404).json({ message: 'Gate pass not found' });
    }

    const isValid = gatePass.isValidForUse();

    res.json({
      success: true,
      valid: isValid,
      gatePass,
      message: isValid ? 'Gate pass is valid' : 'Gate pass is not valid for use'
    });

  } catch (error) {
    console.error('QR validation error:', error);
    res.status(500).json({ 
      message: 'Server error validating QR code',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

module.exports = router;
