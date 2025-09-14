const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import models
const User = require('../models/User');
const Room = require('../models/Room');

const seedData = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/hostel_management');
    console.log('Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Room.deleteMany({});
    console.log('Cleared existing data');

    // Create default users
    const users = [
      {
        name: 'Admin User',
        email: 'admin@hostel.com',
        phone: '9999999999',
        password: 'admin123',
        role: 'admin'
      },
      {
        name: 'Warden Singh',
        email: 'warden@hostel.com',
        phone: '9999999998',
        password: 'warden123',
        role: 'warden'
      },
      {
        name: 'John Student',
        email: 'student@hostel.com',
        phone: '9999999997',
        password: 'student123',
        role: 'student',
        studentId: 'HMS241001',
        course: 'Computer Science',
        year: 2,
        guardianName: 'John Father',
        guardianPhone: '9999999996',
        roomNumber: 'A101'
      },
      {
        name: 'Jane Student',
        email: 'jane@hostel.com',
        phone: '9999999995',
        password: 'student123',
        role: 'student',
        studentId: 'HMS241002',
        course: 'Electronics',
        year: 3,
        guardianName: 'Jane Mother',
        guardianPhone: '9999999994',
        roomNumber: 'A102'
      }
    ];

    const createdUsers = await User.create(users);
    console.log(`Created ${createdUsers.length} users`);

    // Create sample rooms
    const rooms = [
      {
        roomNumber: 'A101',
        floor: 1,
        block: 'A',
        type: 'double',
        capacity: 2,
        rent: 5000,
        amenities: ['wifi', 'study_table', 'wardrobe'],
        occupants: [createdUsers[2]._id], // John Student
        status: 'occupied'
      },
      {
        roomNumber: 'A102',
        floor: 1,
        block: 'A',
        type: 'single',
        capacity: 1,
        rent: 7000,
        amenities: ['wifi', 'ac', 'study_table', 'wardrobe'],
        occupants: [createdUsers[3]._id], // Jane Student
        status: 'occupied'
      },
      {
        roomNumber: 'A103',
        floor: 1,
        block: 'A',
        type: 'triple',
        capacity: 3,
        rent: 4000,
        amenities: ['wifi', 'study_table', 'wardrobe'],
        status: 'available'
      },
      {
        roomNumber: 'B201',
        floor: 2,
        block: 'B',
        type: 'double',
        capacity: 2,
        rent: 5500,
        amenities: ['wifi', 'balcony', 'study_table', 'wardrobe'],
        status: 'available'
      }
    ];

    const createdRooms = await Room.create(rooms);
    console.log(`Created ${createdRooms.length} rooms`);

    console.log('\n✅ Seed data created successfully!');
    console.log('\n📋 Default Login Credentials:');
    console.log('Admin: admin@hostel.com / admin123');
    console.log('Warden: warden@hostel.com / warden123');
    console.log('Student: student@hostel.com / student123');
    console.log('Student 2: jane@hostel.com / student123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
