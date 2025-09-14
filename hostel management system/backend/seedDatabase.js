const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Room = require('./models/Room');
require('dotenv').config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected for seeding');
  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  }
};

const seedDatabase = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Room.deleteMany({});
    console.log('Cleared existing data');

    // Create rooms
    const rooms = [];
    const blocks = ['A', 'B', 'C', 'D'];
    const roomTypes = ['single', 'double', 'triple'];
    const amenitiesOptions = ['wifi', 'ac', 'balcony', 'attached_bathroom', 'study_table', 'wardrobe'];
    
    for (let floor = 1; floor <= 3; floor++) {
      for (let roomNum = 1; roomNum <= 20; roomNum++) {
        const roomNumber = `${floor}${roomNum.toString().padStart(2, '0')}`;
        const block = blocks[Math.floor(roomNum / 5) % blocks.length];
        const type = roomTypes[roomNum % 3];
        const capacity = type === 'single' ? 1 : type === 'double' ? 2 : 3;
        
        rooms.push({
          roomNumber,
          floor,
          block,
          type,
          capacity,
          occupants: [],
          status: 'available',
          amenities: ['wifi', 'study_table', 'wardrobe'],
          rent: 5000 + (floor * 500) + (capacity * 1000),
          cleanlinessScore: 85
        });
      }
    }
    
    const createdRooms = await Room.insertMany(rooms);
    console.log(`Created ${createdRooms.length} rooms`);
  } catch (error) {
    console.error('Seeding rooms error:', error);
  }
};

const seedUsers = async () => {
  try {
    // Clear existing users
    await User.deleteMany({});
    console.log('Cleared existing users');

    // Create demo users with hashed passwords
    const bcrypt = require('bcryptjs');
    
    const users = [
      {
        name: 'System Administrator',
        email: 'admin@hostel.edu',
        password: await bcrypt.hash('admin123', 10),
        role: 'admin',
        phone: '9999999999',
        isActive: true
      },
      {
        name: 'Head Warden',
        email: 'warden@hostel.edu',
        password: await bcrypt.hash('warden123', 10),
        role: 'warden',
        phone: '9999999998',
        isActive: true
      },
      {
        name: 'Rajesh Kumar',
        email: 'rajesh.kumar@student.edu',
        password: await bcrypt.hash('student123', 10),
        role: 'student',
        phone: '9876543210',
        studentId: 'CS2021001',
        year: 3,
        course: 'Computer Science Engineering',
        guardianName: 'Suresh Kumar',
        guardianPhone: '9876543200',
        roomNumber: null,
        isActive: true
      },
      {
        name: 'Priya Sharma',
        email: 'priya.sharma@student.edu',
        password: await bcrypt.hash('priya123', 10),
        role: 'student',
        phone: '9876543211',
        studentId: 'ME2022002',
        year: 2,
        course: 'Mechanical Engineering',
        guardianName: 'Ramesh Sharma',
        guardianPhone: '9876543201',
        roomNumber: null,
        isActive: true
      },
      {
        name: 'Amit Patel',
        email: 'amit.patel@student.edu',
        password: await bcrypt.hash('amit123', 10),
        role: 'student',
        phone: '9876543212',
        studentId: 'EE2020003',
        year: 4,
        course: 'Electrical Engineering',
        guardianName: 'Kishore Patel',
        guardianPhone: '9876543202',
        roomNumber: null,
        isActive: true
      },
      {
        name: 'Sneha Reddy',
        email: 'sneha.reddy@student.edu',
        password: await bcrypt.hash('sneha123', 10),
        role: 'student',
        phone: '9876543213',
        studentId: 'IT2023004',
        year: 1,
        course: 'Information Technology',
        guardianName: 'Venkat Reddy',
        guardianPhone: '9876543203',
        roomNumber: null,
        isActive: true
      }
    ];

    const createdUsers = await User.insertMany(users);
    console.log(`Created ${createdUsers.length} users`);
    // Update room occupancy for assigned rooms
    const assignedRooms = await Room.find({ roomNumber: { $in: ['101', '102', '103'] } });
    for (const room of assignedRooms) {
      const student = createdUsers.find(u => u.roomNumber === room.roomNumber);
      if (student) {
        room.occupants.push(student._id);
        room.status = 'occupied';
        await room.save();
      }
    }

    console.log('Database seeded successfully!');
    console.log('\nDemo Credentials:');
    console.log('Admin: admin@hostel.com / 123456');
    console.log('Warden: warden@hostel.com / 123456');
    console.log('Student: student@hostel.com / 123456');
    console.log('Student: jane@hostel.com / 123456');
    console.log('Student: mike@hostel.com / 123456');

  } catch (error) {
    console.error('Seeding error:', error);
  } finally {
    mongoose.connection.close();
  }
};

// Run seeding
connectDB().then(seedDatabase);
