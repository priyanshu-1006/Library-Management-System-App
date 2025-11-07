# 📚 Smart Study Library Management System - Backend

A comprehensive backend API for managing library operations, student registrations, seat assignments, attendance tracking via QR codes, and generating detailed reports.

## 🚀 Features

### 👨‍🏫 Librarian Features
- Secure admin/librarian authentication
- Student management (add, edit, delete, view)
- Seat assignment and management
- Generate daily QR codes for check-in/check-out
- Real-time attendance monitoring
- Comprehensive reports and analytics
- Dashboard with statistics

### 👨‍🎓 Student Features
- Secure student login
- View profile and seat information
- QR code scanning for attendance
- View attendance history and statistics
- Track study hours

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **File Upload**: Multer + Cloudinary
- **QR Code**: qrcode library
- **Date Handling**: Moment.js
- **Validation**: express-validator

## 📁 Project Structure

```
backend/
├── config/
│   ├── db.js                 # Database configuration
│   └── cloudinary.js         # Cloudinary configuration
├── models/
│   ├── Librarian.js          # Librarian schema
│   ├── Student.js            # Student schema
│   ├── Seat.js               # Seat schema
│   ├── Attendance.js         # Attendance schema
│   └── QRCode.js             # QR Code schema
├── controllers/
│   ├── authController.js     # Authentication logic
│   ├── studentController.js  # Student CRUD operations
│   ├── seatController.js     # Seat management
│   ├── attendanceController.js # Attendance tracking
│   ├── qrcodeController.js   # QR code generation
│   └── reportController.js   # Reports and analytics
├── routes/
│   ├── authRoutes.js
│   ├── studentRoutes.js
│   ├── seatRoutes.js
│   ├── attendanceRoutes.js
│   ├── qrcodeRoutes.js
│   └── reportRoutes.js
├── middleware/
│   ├── auth.js               # JWT authentication
│   └── upload.js             # File upload handling
├── .env.example              # Environment variables template
├── .gitignore
├── package.json
├── server.js                 # Entry point
└── README.md
```

## 🔧 Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd backend
```

### 2. Install dependencies
```bash
npm install
```

### 3. Environment Setup
Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
PORT=5000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/library-management
# OR MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/library-management

# JWT
JWT_SECRET=your_super_secret_jwt_key_change_this
JWT_EXPIRE=7d

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Admin Credentials
ADMIN_EMAIL=admin@library.com
ADMIN_PASSWORD=admin123

# CORS
CORS_ORIGIN=http://localhost:19006
```

### 4. Setup Cloudinary
1. Sign up at [Cloudinary](https://cloudinary.com/)
2. Get your credentials from the dashboard
3. Add them to `.env` file

### 5. Start MongoDB
Make sure MongoDB is running:
```bash
# Local MongoDB
mongod

# OR use MongoDB Atlas (cloud)
```

### 6. Run the server
```bash
# Development mode with auto-reload
npm run dev

# Production mode
npm start
```

Server will run on `http://localhost:5000`

## 📡 API Endpoints

### Authentication
```
POST   /api/auth/librarian/login    # Librarian login
POST   /api/auth/student/login      # Student login
GET    /api/auth/profile            # Get current user profile
PUT    /api/auth/password           # Update password
```

### Students (Librarian/Admin only)
```
POST   /api/students                # Add new student
GET    /api/students                # Get all students (with filters)
GET    /api/students/:id            # Get single student
PUT    /api/students/:id            # Update student
DELETE /api/students/:id            # Delete student
GET    /api/students/:id/attendance # Get student attendance
```

### Seats (Librarian/Admin only)
```
GET    /api/seats                   # Get all seats
POST   /api/seats/initialize        # Initialize seats (Admin only)
POST   /api/seats/assign            # Assign seat to student
PUT    /api/seats/:number/reassign  # Reassign seat
DELETE /api/seats/:number           # Free seat
```

### Attendance
```
POST   /api/attendance/mark         # Mark attendance (QR scan)
GET    /api/attendance/today        # Today's attendance (Librarian)
GET    /api/attendance/date/:date   # Attendance by date (Librarian)
GET    /api/attendance/student/:id  # Student attendance history
```

### QR Codes (Librarian/Admin only)
```
POST   /api/qrcode/generate         # Generate daily QR codes
GET    /api/qrcode/active           # Get active QR codes
PUT    /api/qrcode/:id/deactivate   # Deactivate QR code
```

### Reports (Librarian/Admin only)
```
GET    /api/reports/dashboard       # Dashboard statistics
GET    /api/reports/attendance      # Attendance report
GET    /api/reports/seats           # Seat occupancy report
GET    /api/reports/students        # Student report
POST   /api/reports/export          # Export report (CSV/JSON)
```

## 🔐 Authentication

All protected routes require JWT token in the header:
```
Authorization: Bearer <your_jwt_token>
```

### Roles
- `admin`: Full access
- `librarian`: Manage students, seats, attendance, reports
- `student`: View own profile and attendance only

## 💾 Database Models

### Student
- Login ID (auto-generated)
- Password (hashed)
- Personal details (name, age, address, mobile, email)
- Photo & ID Card (Cloudinary URLs)
- Seat Number
- Time Slot (Morning/Evening/Full Day)

### Seat
- Seat Number
- Occupied status
- Assigned student
- Time slot

### Attendance
- Student reference
- Date
- Check-in time
- Check-out time
- Duration (minutes)
- Status

### QR Code
- Type (check-in/check-out)
- Date
- Encrypted token
- QR code image (base64)
- Active status
- Expiration

## 🎯 Sample Usage

### 1. Librarian Login
```bash
POST http://localhost:5000/api/auth/librarian/login
Content-Type: application/json

{
  "email": "admin@library.com",
  "password": "admin123"
}
```

### 2. Add Student (with file upload)
```bash
POST http://localhost:5000/api/students
Authorization: Bearer <token>
Content-Type: multipart/form-data

{
  "name": "John Doe",
  "age": 20,
  "address": "123 Main St",
  "mobile": "9876543210",
  "email": "john@example.com",
  "timeSlot": "Morning",
  "seatNumber": 5,
  "photo": <file>,
  "idCard": <file>
}
```

### 3. Generate QR Codes
```bash
POST http://localhost:5000/api/qrcode/generate
Authorization: Bearer <token>
```

### 4. Student Scans QR (Check-in)
```bash
POST http://localhost:5000/api/attendance/mark
Authorization: Bearer <student_token>

{
  "qrToken": "<encrypted_token_from_qr>"
}
```

## 📊 Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error (dev mode only)"
}
```

## 🧪 Testing

Test the API using:
- **Postman**: Import the endpoints
- **Thunder Client**: VS Code extension
- **cURL**: Command line

## 🚀 Deployment

### Deploy to Render/Railway

1. Push code to GitHub
2. Connect to Render/Railway
3. Set environment variables
4. Deploy!

### Environment Variables for Production
Make sure to set all variables from `.env.example` in your hosting platform.

## 📝 Default Credentials

**Admin/Librarian:**
- Email: `admin@library.com`
- Password: `admin123`

**Student:**
- Login ID: Auto-generated (e.g., `LIB250001`)
- Password: Auto-generated (provided after registration)

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token authentication
- Role-based access control
- File upload validation
- CORS protection
- Environment variable protection

## 🐛 Troubleshooting

### MongoDB Connection Error
```bash
# Make sure MongoDB is running
mongod

# Or check your MongoDB Atlas connection string
```

### Cloudinary Upload Error
- Verify credentials in `.env`
- Check file size (max 5MB)
- Ensure file is an image

### JWT Token Error
- Check if token is expired
- Verify JWT_SECRET is set correctly

## 📚 Next Steps

After backend setup:
1. Create React Native mobile app (Expo CLI)
2. Integrate with this API
3. Implement QR scanner on mobile
4. Add push notifications
5. Deploy mobile app

## 🤝 Contributing

Feel free to fork, improve, and submit pull requests!

## 📄 License

MIT License

---

**Built with ❤️ for Smart Library Management**
