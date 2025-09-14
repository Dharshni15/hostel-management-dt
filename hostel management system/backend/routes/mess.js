const express = require('express');
const { body, validationResult } = require('express-validator');
const MessFeedback = require('../models/MessFeedback');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Submit mess feedback
// @route   POST /api/mess/feedback
// @access  Private (Student)
router.post('/feedback', protect, authorize('student'), [
  body('mealType').isIn(['breakfast', 'lunch', 'snacks', 'dinner']).withMessage('Invalid meal type'),
  body('overallRating').isInt({ min: 1, max: 5 }).withMessage('Overall rating must be between 1-5'),
  body('aspects.taste').isInt({ min: 1, max: 5 }).withMessage('Taste rating must be between 1-5'),
  body('aspects.quality').isInt({ min: 1, max: 5 }).withMessage('Quality rating must be between 1-5'),
  body('aspects.quantity').isInt({ min: 1, max: 5 }).withMessage('Quantity rating must be between 1-5'),
  body('aspects.hygiene').isInt({ min: 1, max: 5 }).withMessage('Hygiene rating must be between 1-5'),
  body('aspects.service').isInt({ min: 1, max: 5 }).withMessage('Service rating must be between 1-5'),
  body('emoji').isIn(['😍', '😊', '😐', '😞', '😡']).withMessage('Invalid emoji'),
  body('comments').optional().isLength({ max: 300 }).withMessage('Comments cannot exceed 300 characters'),
  body('suggestions').optional().isLength({ max: 200 }).withMessage('Suggestions cannot exceed 200 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { date, mealType, menuItems, overallRating, aspects, comments, suggestions, emoji, isAnonymous, images } = req.body;

    // Check if feedback already exists for this student, date, and meal
    const existingFeedback = await MessFeedback.findOne({
      student: req.user._id,
      date: date || new Date().toISOString().split('T')[0],
      mealType
    });

    if (existingFeedback) {
      return res.status(400).json({ message: 'Feedback already submitted for this meal today' });
    }

    const feedback = await MessFeedback.create({
      student: req.user._id,
      date: date || new Date(),
      mealType,
      menuItems: menuItems || [],
      overallRating,
      aspects,
      comments,
      suggestions,
      emoji,
      isAnonymous: isAnonymous || false,
      images: images || []
    });

    await feedback.populate('student', 'name studentId');

    res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      feedback
    });

  } catch (error) {
    console.error('Mess feedback error:', error);
    res.status(500).json({ 
      message: 'Server error submitting feedback',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Get mess feedback
// @route   GET /api/mess/feedback
// @access  Private
router.get('/feedback', protect, async (req, res) => {
  try {
    const { date, mealType, student, page = 1, limit = 10 } = req.query;
    
    let query = {};
    
    // Students can only see their own feedback
    if (req.user.role === 'student') {
      query.student = req.user._id;
    } else if (student) {
      query.student = student;
    }
    
    if (date) {
      query.date = {
        $gte: new Date(date),
        $lt: new Date(new Date(date).getTime() + 24 * 60 * 60 * 1000)
      };
    }
    
    if (mealType) {
      query.mealType = mealType;
    }
    
    const feedback = await MessFeedback.find(query)
      .populate('student', 'name studentId roomNumber')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ date: -1, createdAt: -1 });
    
    const total = await MessFeedback.countDocuments(query);
    
    res.json({
      success: true,
      feedback,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get mess feedback error:', error);
    res.status(500).json({ 
      message: 'Server error getting feedback',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Get mess analytics
// @route   GET /api/mess/analytics
// @access  Private (Admin/Warden)
router.get('/analytics', protect, authorize('admin', 'warden'), async (req, res) => {
  try {
    const { startDate, endDate, mealType } = req.query;
    
    let dateQuery = {};
    if (startDate && endDate) {
      dateQuery.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    let query = { ...dateQuery };
    if (mealType) {
      query.mealType = mealType;
    }

    // Overall statistics
    const totalFeedback = await MessFeedback.countDocuments(query);
    
    // Average ratings
    const avgRatings = await MessFeedback.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          avgOverall: { $avg: '$overallRating' },
          avgTaste: { $avg: '$aspects.taste' },
          avgQuality: { $avg: '$aspects.quality' },
          avgQuantity: { $avg: '$aspects.quantity' },
          avgHygiene: { $avg: '$aspects.hygiene' },
          avgService: { $avg: '$aspects.service' }
        }
      }
    ]);

    // Ratings distribution
    const ratingsDistribution = await MessFeedback.aggregate([
      { $match: query },
      { $group: { _id: '$overallRating', count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    // Meal type statistics
    const mealTypeStats = await MessFeedback.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$mealType',
          count: { $sum: 1 },
          avgRating: { $avg: '$overallRating' }
        }
      },
      { $sort: { avgRating: -1 } }
    ]);

    // Emoji distribution
    const emojiStats = await MessFeedback.aggregate([
      { $match: query },
      { $group: { _id: '$emoji', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Daily trends (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const dailyTrends = await MessFeedback.aggregate([
      { 
        $match: { 
          date: { $gte: sevenDaysAgo },
          ...(mealType && { mealType })
        }
      },
      {
        $group: {
          _id: { 
            date: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
            mealType: '$mealType'
          },
          avgRating: { $avg: '$overallRating' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.date': 1, '_id.mealType': 1 } }
    ]);

    res.json({
      success: true,
      analytics: {
        totalFeedback,
        averageRatings: avgRatings[0] || {},
        ratingsDistribution,
        mealTypeStats,
        emojiStats,
        dailyTrends
      }
    });

  } catch (error) {
    console.error('Get mess analytics error:', error);
    res.status(500).json({ 
      message: 'Server error getting analytics',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

// @desc    Get today's menu (mock data)
// @route   GET /api/mess/menu
// @access  Private
router.get('/menu', protect, async (req, res) => {
  try {
    const { date } = req.query;
    const targetDate = date ? new Date(date) : new Date();
    const dayOfWeek = targetDate.getDay();
    
    // Mock menu data
    const weeklyMenu = {
      0: { // Sunday
        breakfast: ['Poha', 'Samosa', 'Tea/Coffee', 'Fruits'],
        lunch: ['Rice', 'Dal', 'Sabzi', 'Roti', 'Pickle', 'Curd'],
        snacks: ['Pakora', 'Tea/Coffee'],
        dinner: ['Rice', 'Rajma', 'Roti', 'Salad']
      },
      1: { // Monday
        breakfast: ['Upma', 'Bread Butter', 'Tea/Coffee', 'Banana'],
        lunch: ['Rice', 'Dal', 'Aloo Gobi', 'Roti', 'Pickle'],
        snacks: ['Biscuits', 'Tea/Coffee'],
        dinner: ['Rice', 'Chicken Curry', 'Roti', 'Salad']
      },
      2: { // Tuesday
        breakfast: ['Paratha', 'Curd', 'Pickle', 'Tea/Coffee'],
        lunch: ['Rice', 'Sambar', 'Bhindi', 'Roti', 'Papad'],
        snacks: ['Namkeen', 'Tea/Coffee'],
        dinner: ['Rice', 'Dal Makhani', 'Roti', 'Raita']
      },
      3: { // Wednesday
        breakfast: ['Idli', 'Sambhar', 'Chutney', 'Tea/Coffee'],
        lunch: ['Rice', 'Dal', 'Paneer Curry', 'Roti', 'Pickle'],
        snacks: ['Sandwich', 'Tea/Coffee'],
        dinner: ['Rice', 'Fish Curry', 'Roti', 'Salad']
      },
      4: { // Thursday
        breakfast: ['Dosa', 'Sambhar', 'Chutney', 'Tea/Coffee'],
        lunch: ['Rice', 'Rasam', 'Cabbage', 'Roti', 'Curd'],
        snacks: ['Cutlet', 'Tea/Coffee'],
        dinner: ['Rice', 'Mutton Curry', 'Roti', 'Onion']
      },
      5: { // Friday
        breakfast: ['Puri Bhaji', 'Tea/Coffee', 'Fruits'],
        lunch: ['Rice', 'Dal', 'Mix Veg', 'Roti', 'Pickle'],
        snacks: ['Samosa', 'Tea/Coffee'],
        dinner: ['Rice', 'Egg Curry', 'Roti', 'Salad']
      },
      6: { // Saturday
        breakfast: ['Chole Bhature', 'Tea/Coffee', 'Pickle'],
        lunch: ['Rice', 'Dal', 'Palak Paneer', 'Roti', 'Curd'],
        snacks: ['Cake', 'Tea/Coffee'],
        dinner: ['Rice', 'Chicken Biryani', 'Raita', 'Pickle']
      }
    };

    const todaysMenu = weeklyMenu[dayOfWeek];

    res.json({
      success: true,
      date: targetDate.toISOString().split('T')[0],
      dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][dayOfWeek],
      menu: todaysMenu
    });

  } catch (error) {
    console.error('Get menu error:', error);
    res.status(500).json({ 
      message: 'Server error getting menu',
      error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
  }
});

module.exports = router;
