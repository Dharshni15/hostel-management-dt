const express = require('express');
const { body, validationResult } = require('express-validator');
const Complaint = require('../models/Complaint');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Create complaint
// @route   POST /api/complaints
// @access  Private (Student)
router.post('/', protect, authorize('student'), [
  body('category').isIn(['maintenance', 'cleanliness', 'food', 'security', 'noise', 'electricity', 'water', 'internet', 'other']).withMessage('Invalid category'),
  body('subcategory').notEmpty().withMessage('Subcategory is required'),
  body('title').trim().isLength({ min: 5, max: 100 }).withMessage('Title must be between 5-100 characters'),
  body('description').trim().isLength({ min: 10, max: 500 }).withMessage('Description must be between 10-500 characters'),
  body('location').notEmpty().withMessage('Location is required'),
  body('priority').optional().isIn(['low', 'medium', 'high', 'urgent']).withMessage('Invalid priority')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { category, subcategory, title, description, location, roomNumber, priority, images } = req.body;

    const complaint = await Complaint.create({
      student: req.user._id,
      category,
      subcategory,
      title,
      description,
      location,
      roomNumber,
      priority: priority || 'medium',
      images: images || []
    });

    // Add initial bot message to chat history
    const botMessage = {
      sender: req.user._id,
      message: `Hello! I've received your complaint about "${title}". Your complaint ID is ${complaint.complaintId}. Our team will review it shortly. Is there anything else you'd like to add?`,
      isBot: true
    };

    complaint.chatHistory.push(botMessage);
    await complaint.save();

    await complaint.populate('student', 'name studentId roomNumber');

    res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      complaint
    });

  } catch (error) {
    console.error('Complaint creation error:', error);
    res.status(500).json({ 
      message: 'Server error creating complaint',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Get complaints (Students see only their own, Wardens/Admins see all)
// @route   GET /api/complaints
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { status, category, priority, student, page = 1, limit = 10 } = req.query;
    
    let query = {};
    
    // Students can only see their own complaints
    if (req.user.role === 'student') {
      query.student = req.user._id;
    } else if (student) {
      query.student = student;
    }
    
    if (status) {
      query.status = status;
    }
    
    if (category) {
      query.category = category;
    }
    
    if (priority) {
      query.priority = priority;
    }
    
    const complaints = await Complaint.find(query)
      .populate('student', 'name studentId roomNumber')
      .populate('assignedTo', 'name')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
    
    const total = await Complaint.countDocuments(query);
    
    res.json({
      success: true,
      complaints,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get complaints error:', error);
    res.status(500).json({ 
      message: 'Server error getting complaints',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Get complaint by ID
// @route   GET /api/complaints/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('student', 'name studentId roomNumber')
      .populate('assignedTo', 'name')
      .populate('chatHistory.sender', 'name');
    
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }
    
    // Students can only view their own complaints
    if (req.user.role === 'student' && complaint.student._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }
    
    res.json({
      success: true,
      complaint
    });
  } catch (error) {
    console.error('Get complaint error:', error);
    res.status(500).json({ 
      message: 'Server error getting complaint',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Add message to complaint chat
// @route   POST /api/complaints/:id/chat
// @access  Private
router.post('/:id/chat', protect, [
  body('message').trim().isLength({ min: 1, max: 500 }).withMessage('Message must be between 1-500 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { message } = req.body;

    const complaint = await Complaint.findById(req.params.id);
    
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    // Students can only chat on their own complaints
    if (req.user.role === 'student' && complaint.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Add message to chat history
    complaint.chatHistory.push({
      sender: req.user._id,
      message,
      isBot: false
    });

    // Auto-generate bot response for demo purposes
    if (req.user.role === 'student') {
      const botResponses = [
        "Thank you for the additional information. I've forwarded this to the maintenance team.",
        "I understand your concern. Our team will prioritize this issue.",
        "Thanks for the update. We'll keep you informed about the progress.",
        "I've noted your feedback. Is there anything else you'd like to add?",
        "Your complaint has been escalated to the appropriate department."
      ];
      
      const randomResponse = botResponses[Math.floor(Math.random() * botResponses.length)];
      
      complaint.chatHistory.push({
        sender: req.user._id,
        message: randomResponse,
        isBot: true
      });
    }

    await complaint.save();

    res.json({
      success: true,
      message: 'Message added successfully',
      chatHistory: complaint.chatHistory
    });

  } catch (error) {
    console.error('Add chat message error:', error);
    res.status(500).json({ 
      message: 'Server error adding message',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Update complaint status (Only Warden/Admin can update)
// @route   PUT /api/complaints/:id/status
// @access  Private (Admin/Warden only)
router.put('/:id/status', protect, authorize('admin', 'warden'), [
  body('status').isIn(['pending', 'acknowledged', 'in_progress', 'resolved', 'closed', 'rejected']).withMessage('Invalid status'),
  body('resolution').optional().trim().isLength({ min: 5 }).withMessage('Resolution must be at least 5 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { status, resolution } = req.body;

    const complaint = await Complaint.findById(req.params.id);
    
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    complaint.status = status;

    // Set timestamps based on status
    const now = new Date();
    switch (status) {
      case 'acknowledged':
        complaint.acknowledgedAt = now;
        break;
      case 'resolved':
        complaint.resolvedAt = now;
        complaint.actualResolutionTime = now;
        if (resolution) {
          complaint.resolution = resolution;
        }
        break;
      case 'closed':
        complaint.closedAt = now;
        break;
    }

    await complaint.save();

    res.json({
      success: true,
      message: 'Complaint status updated successfully',
      complaint
    });

  } catch (error) {
    console.error('Update complaint status error:', error);
    res.status(500).json({ 
      message: 'Server error updating complaint status',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Assign complaint
// @route   PUT /api/complaints/:id/assign
// @access  Private (Admin/Warden)
router.put('/:id/assign', protect, authorize('admin', 'warden'), [
  body('assignedTo').isMongoId().withMessage('Valid user ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { assignedTo } = req.body;

    const complaint = await Complaint.findById(req.params.id);
    
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    complaint.assignedTo = assignedTo;
    complaint.assignedAt = new Date();

    await complaint.save();

    res.json({
      success: true,
      message: 'Complaint assigned successfully',
      complaint
    });

  } catch (error) {
    console.error('Assign complaint error:', error);
    res.status(500).json({ 
      message: 'Server error assigning complaint',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Submit feedback for resolved complaint
// @route   POST /api/complaints/:id/feedback
// @access  Private (Student)
router.post('/:id/feedback', protect, authorize('student'), [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1-5'),
  body('comment').optional().trim().isLength({ max: 300 }).withMessage('Comment cannot exceed 300 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { rating, comment } = req.body;

    const complaint = await Complaint.findById(req.params.id);
    
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found' });
    }

    if (complaint.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    if (complaint.status !== 'resolved') {
      return res.status(400).json({ message: 'Can only provide feedback for resolved complaints' });
    }

    complaint.feedback = {
      rating,
      comment,
      submittedAt: new Date()
    };

    await complaint.save();

    res.json({
      success: true,
      message: 'Feedback submitted successfully',
      complaint
    });

  } catch (error) {
    console.error('Submit feedback error:', error);
    res.status(500).json({ 
      message: 'Server error submitting feedback',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Get complaint analytics
// @route   GET /api/complaints/analytics
// @access  Private (Admin/Warden)
router.get('/analytics', protect, authorize('admin', 'warden'), async (req, res) => {
  try {
    const totalComplaints = await Complaint.countDocuments();
    const pendingComplaints = await Complaint.countDocuments({ status: 'pending' });
    const resolvedComplaints = await Complaint.countDocuments({ status: 'resolved' });
    
    const categoryStats = await Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    const priorityStats = await Complaint.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);

    const avgResolutionTime = await Complaint.aggregate([
      { $match: { status: 'resolved', resolvedAt: { $exists: true } } },
      { $project: { 
        resolutionTime: { 
          $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 1000 * 60 * 60] 
        }
      }},
      { $group: { _id: null, avgTime: { $avg: '$resolutionTime' } } }
    ]);

    res.json({
      success: true,
      analytics: {
        total: totalComplaints,
        pending: pendingComplaints,
        resolved: resolvedComplaints,
        resolutionRate: totalComplaints > 0 ? ((resolvedComplaints / totalComplaints) * 100).toFixed(2) : 0,
        categoryStats,
        priorityStats,
        avgResolutionTimeHours: avgResolutionTime[0]?.avgTime?.toFixed(2) || 0
      }
    });

  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ 
      message: 'Server error getting analytics',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

module.exports = router;
