# 🏠 Hostel Management System

A comprehensive full-stack MERN application for managing hostel operations including visitor management, gate passes, parcels, complaints, mess feedback, room allocation, and emergency monitoring.

## 🚀 Features

### 👥 User Roles
- **Admin**: Full system access and management
- **Warden**: Hostel operations management
- **Student**: Personal dashboard and services
- **Visitor**: Entry registration and verification

### 🔹 Core Modules
1. **Authentication & Authorization** - JWT-based with role-based access
2. **Visitor Management** - OTP verification and digital logs
3. **Gate Pass System** - QR code generation and validation
4. **Parcel Management** - Notification and tracking system
5. **Complaint System** - Chatbot interface with status tracking
6. **Mess Feedback** - Daily meal ratings and analytics
7. **Room Allocation** - Smart matching and cleanliness rewards
8. **Emergency Monitoring** - SOS alerts and health reports

## 🛠️ Tech Stack

- **Frontend**: React 18, Tailwind CSS, React Router, Axios
- **Backend**: Node.js, Express.js, MongoDB, Mongoose
- **Authentication**: JWT tokens
- **File Upload**: Multer, Cloudinary
- **QR Codes**: qrcode library
- **Notifications**: Nodemailer, Twilio (SMS)

## 📋 Prerequisites

Before running the application, ensure you have:

- **Node.js** (v16 or higher)
- **MongoDB** (local installation or MongoDB Atlas)
- **Git**

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd hostel-management-system
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Environment Setup

Create a `.env` file in the `backend` directory:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/hostel_management
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=7d

# Email Configuration (Optional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Twilio Configuration (Optional)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number

# Cloudinary Configuration (Optional)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Frontend URL
CLIENT_URL=http://localhost:3000
```

### 4. Database Setup

**Option A: Local MongoDB**
```bash
# Start MongoDB service
mongod

# The application will automatically connect to mongodb://localhost:27017/hostel_management
```

**Option B: MongoDB Atlas**
```bash
# Replace MONGODB_URI in .env with your Atlas connection string
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/hostel_management
```

### 5. Run the Application

**Development Mode (Recommended)**
```bash
# From root directory - runs both frontend and backend concurrently
npm run dev
```

**Or run separately:**

**Backend Only:**
```bash
cd backend
npm run dev
# Server runs on http://localhost:5000
```

**Frontend Only:**
```bash
cd frontend
npm start
# React app runs on http://localhost:3000
```

### 6. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

## 📊 Default Test Accounts

The system will create default accounts for testing:

### Admin Account
- **Email**: admin@hostel.com
- **Password**: admin123
- **Role**: Admin

### Warden Account
- **Email**: warden@hostel.com
- **Password**: warden123
- **Role**: Warden

### Student Account
- **Email**: student@hostel.com
- **Password**: student123
- **Role**: Student

## 🔧 Available Scripts

### Root Directory
```bash
npm run dev          # Run both frontend and backend
npm run server       # Run backend only
npm run client       # Run frontend only
npm run build        # Build frontend for production
npm run install-deps # Install all dependencies
```

### Backend Directory
```bash
npm start           # Start production server
npm run dev         # Start development server with nodemon
npm run seed        # Seed database with sample data
```

### Frontend Directory
```bash
npm start           # Start development server
npm run build       # Build for production
npm test            # Run tests
```

## 📁 Project Structure

```
hostel-management-system/
├── backend/
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Room.js
│   │   ├── Visitor.js
│   │   ├── GatePass.js
│   │   ├── Parcel.js
│   │   ├── Complaint.js
│   │   ├── MessFeedback.js
│   │   ├── Emergency.js
│   │   ├── HealthReport.js
│   │   └── CleanlinessReward.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── visitors.js
│   │   ├── gatePasses.js
│   │   ├── parcels.js
│   │   ├── complaints.js
│   │   ├── mess.js
│   │   ├── rooms.js
│   │   └── emergency.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── utils/
│   │   └── App.js
│   ├── public/
│   ├── package.json
│   └── tailwind.config.js
├── package.json
└── README.md
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Visitors
- `POST /api/visitors/register` - Register visitor
- `POST /api/visitors/verify-otp` - Verify OTP
- `GET /api/visitors` - Get all visitors
- `POST /api/visitors/:id/checkin` - Check in visitor

### Gate Passes
- `POST /api/gate-passes` - Create gate pass
- `GET /api/gate-passes` - Get gate passes
- `PUT /api/gate-passes/:id/approve` - Approve gate pass
- `POST /api/gate-passes/validate-qr` - Validate QR code

### Parcels
- `POST /api/parcels` - Log new parcel
- `GET /api/parcels` - Get parcels
- `PUT /api/parcels/:id/collect` - Mark as collected
- `POST /api/parcels/:id/notify` - Send notification

### Complaints
- `POST /api/complaints` - Create complaint
- `GET /api/complaints` - Get complaints
- `POST /api/complaints/:id/chat` - Add chat message
- `PUT /api/complaints/:id/status` - Update status

### Mess Feedback
- `POST /api/mess/feedback` - Submit feedback
- `GET /api/mess/feedback` - Get feedback
- `GET /api/mess/analytics` - Get analytics
- `GET /api/mess/menu` - Get daily menu

## 🐛 Troubleshooting

### Common Issues

**1. MongoDB Connection Error**
```bash
# Ensure MongoDB is running
mongod

# Or check your Atlas connection string
```

**2. Port Already in Use**
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

**3. Module Not Found**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

**4. CORS Issues**
- Ensure `CLIENT_URL` in backend `.env` matches frontend URL
- Check CORS configuration in `server.js`

## 🔒 Security Features

- JWT token authentication
- Password hashing with bcrypt
- Rate limiting
- Input validation
- Role-based access control
- Helmet.js security headers

## 📱 Mobile Responsive

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones

## 🚀 Deployment

### Frontend (Vercel)
```bash
cd frontend
npm run build
# Deploy build folder to Vercel
```

### Backend (Render/Railway)
```bash
# Set environment variables in hosting platform
# Deploy backend directory
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License.

## 📞 Support

For support and questions:
- Create an issue in the repository
- Email: support@hostelmanagement.com

---

**Happy Coding! 🎉**
