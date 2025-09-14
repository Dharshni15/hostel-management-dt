const mongoose = require('mongoose');
const GatePass = require('./models/GatePass');
const User = require('./models/User');
require('dotenv').config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected for gate pass seeding');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

const seedGatePasses = async () => {
  try {
    await connectDB();
    
    // Find some students to create gate passes for
    const students = await User.find({ role: 'student' }).limit(3);
    
    if (students.length === 0) {
      console.log('No students found. Please create some student users first.');
      process.exit(1);
    }

    // Clear existing gate passes
    await GatePass.deleteMany({});
    console.log('Existing gate passes cleared');

    const sampleGatePasses = [
      // Recent pending requests
      {
        student: students[0]?._id,
        outDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
        outTime: '10:00',
        expectedReturnDate: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
        expectedReturnTime: '18:00',
        purpose: 'Medical appointment at city hospital',
        destination: 'City Hospital, Main Road',
        emergencyContact: {
          name: 'Rajesh Kumar',
          phone: '9876543210',
          relation: 'Parent'
        },
        status: 'pending'
      },
      {
        student: students[1]._id,
        outDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // Day after tomorrow
        outTime: '14:00',
        expectedReturnDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        expectedReturnTime: '20:00',
        purpose: 'Family function - cousin\'s wedding',
        destination: 'Wedding Hall, Sector 15',
        emergencyContact: {
          name: 'Priya Sharma',
          phone: '9876543211',
          relation: 'Parent'
        },
        status: 'pending'
      },
      
      // Approved gate passes
      {
        student: students[2] ? students[2]._id : students[0]._id,
        outDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        outTime: '09:00',
        expectedReturnDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000), // Overnight
        expectedReturnTime: '19:00',
        purpose: 'Home visit for festival celebration',
        destination: 'Home - Village Rampur',
        emergencyContact: {
          name: 'Suresh Patel',
          phone: '9876543212',
          relation: 'Parent'
        },
        status: 'approved',
        isOvernight: true
      },
      
      // Historical data
      {
        student: students[0]?._id,
        outDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last week
        outTime: '11:00',
        expectedReturnDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        expectedReturnTime: '17:00',
        purpose: 'Shopping for academic supplies',
        destination: 'City Mall, Commercial Complex',
        emergencyContact: {
          name: 'Rajesh Kumar',
          phone: '9876543210',
          relation: 'Parent'
        },
        status: 'used',
        actualReturnDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        actualReturnTime: '16:45'
      },
      
      {
        student: students[1]._id,
        outDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        outTime: '15:00',
        expectedReturnDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        expectedReturnTime: '21:00',
        purpose: 'Meeting with project mentor',
        destination: 'Tech Park, IT Company Office',
        emergencyContact: {
          name: 'Priya Sharma',
          phone: '9876543211',
          relation: 'Parent'
        },
        status: 'rejected',
        rejectionReason: 'Insufficient documentation provided for business meeting'
      }
    ];

    const gatePasses = await GatePass.insertMany(sampleGatePasses);
    console.log(`${gatePasses.length} sample gate passes created successfully`);
    
    // Display summary
    const summary = await GatePass.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);
    
    console.log('\nGate Pass Summary:');
    summary.forEach(item => {
      console.log(`${item._id}: ${item.count} passes`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding gate passes:', error);
    process.exit(1);
  }
};

seedGatePasses();
