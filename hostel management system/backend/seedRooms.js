const mongoose = require('mongoose');
const Room = require('./models/Room');
require('dotenv').config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected for room seeding');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

const sampleRooms = [
  // Block A - Single Rooms
  { roomNumber: 'A101', floor: 1, block: 'A', type: 'single', capacity: 1, rent: 8000, amenities: ['wifi', 'study_table', 'wardrobe'], cleanlinessScore: 85 },
  { roomNumber: 'A102', floor: 1, block: 'A', type: 'single', capacity: 1, rent: 8000, amenities: ['wifi', 'study_table', 'wardrobe'], cleanlinessScore: 92 },
  { roomNumber: 'A103', floor: 1, block: 'A', type: 'single', capacity: 1, rent: 8500, amenities: ['wifi', 'ac', 'study_table', 'wardrobe'], cleanlinessScore: 78 },
  
  // Block A - Double Rooms
  { roomNumber: 'A201', floor: 2, block: 'A', type: 'double', capacity: 2, rent: 6000, amenities: ['wifi', 'study_table', 'wardrobe'], cleanlinessScore: 88 },
  { roomNumber: 'A202', floor: 2, block: 'A', type: 'double', capacity: 2, rent: 6000, amenities: ['wifi', 'study_table', 'wardrobe'], cleanlinessScore: 75 },
  { roomNumber: 'A203', floor: 2, block: 'A', type: 'double', capacity: 2, rent: 6500, amenities: ['wifi', 'ac', 'study_table', 'wardrobe'], cleanlinessScore: 90 },
  
  // Block B - Double Rooms
  { roomNumber: 'B101', floor: 1, block: 'B', type: 'double', capacity: 2, rent: 5500, amenities: ['wifi', 'study_table', 'wardrobe'], cleanlinessScore: 82 },
  { roomNumber: 'B102', floor: 1, block: 'B', type: 'double', capacity: 2, rent: 5500, amenities: ['wifi', 'study_table', 'wardrobe'], cleanlinessScore: 87 },
  { roomNumber: 'B103', floor: 1, block: 'B', type: 'double', capacity: 2, rent: 6000, amenities: ['wifi', 'balcony', 'study_table', 'wardrobe'], cleanlinessScore: 93 },
  
  // Block B - Triple Rooms
  { roomNumber: 'B201', floor: 2, block: 'B', type: 'triple', capacity: 3, rent: 4500, amenities: ['wifi', 'study_table', 'wardrobe'], cleanlinessScore: 79 },
  { roomNumber: 'B202', floor: 2, block: 'B', type: 'triple', capacity: 3, rent: 4500, amenities: ['wifi', 'study_table', 'wardrobe'], cleanlinessScore: 84 },
  { roomNumber: 'B203', floor: 2, block: 'B', type: 'triple', capacity: 3, rent: 5000, amenities: ['wifi', 'attached_bathroom', 'study_table', 'wardrobe'], cleanlinessScore: 91 },
  
  // Block C - Mixed Rooms
  { roomNumber: 'C101', floor: 1, block: 'C', type: 'single', capacity: 1, rent: 9000, amenities: ['wifi', 'ac', 'attached_bathroom', 'study_table', 'wardrobe'], cleanlinessScore: 95 },
  { roomNumber: 'C102', floor: 1, block: 'C', type: 'double', capacity: 2, rent: 7000, amenities: ['wifi', 'ac', 'balcony', 'study_table', 'wardrobe'], cleanlinessScore: 89 },
  { roomNumber: 'C103', floor: 1, block: 'C', type: 'triple', capacity: 3, rent: 5500, amenities: ['wifi', 'balcony', 'study_table', 'wardrobe'], cleanlinessScore: 86 },
  
  // Block C - Second Floor
  { roomNumber: 'C201', floor: 2, block: 'C', type: 'single', capacity: 1, rent: 8500, amenities: ['wifi', 'ac', 'study_table', 'wardrobe'], cleanlinessScore: 88 },
  { roomNumber: 'C202', floor: 2, block: 'C', type: 'double', capacity: 2, rent: 6500, amenities: ['wifi', 'study_table', 'wardrobe'], cleanlinessScore: 83 },
  { roomNumber: 'C203', floor: 2, block: 'C', type: 'triple', capacity: 3, rent: 5000, amenities: ['wifi', 'study_table', 'wardrobe'], cleanlinessScore: 77 },
  
  // Block D - Premium Rooms
  { roomNumber: 'D101', floor: 1, block: 'D', type: 'single', capacity: 1, rent: 10000, amenities: ['wifi', 'ac', 'attached_bathroom', 'balcony', 'study_table', 'wardrobe'], cleanlinessScore: 96 },
  { roomNumber: 'D102', floor: 1, block: 'D', type: 'double', capacity: 2, rent: 8000, amenities: ['wifi', 'ac', 'attached_bathroom', 'study_table', 'wardrobe'], cleanlinessScore: 94 },
  { roomNumber: 'D103', floor: 1, block: 'D', type: 'single', capacity: 1, rent: 9500, amenities: ['wifi', 'ac', 'balcony', 'study_table', 'wardrobe'], cleanlinessScore: 91 },
  
  // Some maintenance rooms
  { roomNumber: 'A104', floor: 1, block: 'A', type: 'single', capacity: 1, rent: 8000, amenities: ['wifi', 'study_table', 'wardrobe'], status: 'maintenance', cleanlinessScore: 65 },
  { roomNumber: 'B104', floor: 1, block: 'B', type: 'double', capacity: 2, rent: 5500, amenities: ['wifi', 'study_table', 'wardrobe'], status: 'maintenance', cleanlinessScore: 70 },
];

const seedRooms = async () => {
  try {
    await connectDB();
    
    // Clear existing rooms
    await Room.deleteMany({});
    console.log('Existing rooms cleared');
    
    // Insert sample rooms
    const rooms = await Room.insertMany(sampleRooms);
    console.log(`${rooms.length} sample rooms created successfully`);
    
    // Display summary
    const summary = await Room.aggregate([
      {
        $group: {
          _id: { block: '$block', type: '$type' },
          count: { $sum: 1 },
          avgRent: { $avg: '$rent' },
          avgCleanliness: { $avg: '$cleanlinessScore' }
        }
      },
      {
        $sort: { '_id.block': 1, '_id.type': 1 }
      }
    ]);
    
    console.log('\nRoom Summary:');
    summary.forEach(item => {
      console.log(`Block ${item._id.block} - ${item._id.type}: ${item.count} rooms, Avg Rent: ₹${Math.round(item.avgRent)}, Avg Cleanliness: ${Math.round(item.avgCleanliness)}%`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding rooms:', error);
    process.exit(1);
  }
};

seedRooms();
