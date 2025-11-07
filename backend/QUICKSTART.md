# 🚀 Quick Start Guide

Get your Library Management System backend up and running in minutes!

## Prerequisites

Before you begin, ensure you have installed:

- [Node.js](https://nodejs.org/) (v14 or higher)
- [MongoDB](https://www.mongodb.com/try/download/community) (v4.4 or higher) OR [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account
- [Git](https://git-scm.com/)
- A code editor (VS Code recommended)
- [Postman](https://www.postman.com/) (optional, for API testing)

## Step 1: Clone & Install

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install
```

## Step 2: Environment Setup

Create `.env` file:

```bash
# Copy the example file
copy .env.example .env
```

Edit `.env` with your settings:

```env
# Server
PORT=5000
NODE_ENV=development

# Database (Choose one)
# Option 1: Local MongoDB
MONGODB_URI=mongodb://localhost:27017/library-management

# Option 2: MongoDB Atlas (Cloud)
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/library-management

# JWT Secret (Change this!)
JWT_SECRET=your_random_secret_key_change_this_in_production
JWT_EXPIRE=7d

# Cloudinary (Sign up at https://cloudinary.com/)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Default Admin
ADMIN_EMAIL=admin@library.com
ADMIN_PASSWORD=admin123

# CORS
CORS_ORIGIN=http://localhost:19006
```

## Step 3: Setup Cloudinary (Free)

1. Go to [Cloudinary](https://cloudinary.com/)
2. Sign up for free account
3. From Dashboard, copy:
   - Cloud Name
   - API Key
   - API Secret
4. Add them to your `.env` file

## Step 4: Start MongoDB

### Option A: Local MongoDB
```bash
# Windows
mongod

# macOS/Linux
sudo mongod
```

### Option B: MongoDB Atlas (Cloud)
1. Create free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Get connection string
3. Add to `.env` as `MONGODB_URI`

## Step 5: Run the Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

You should see:
```
✅ MongoDB Connected: localhost
✅ Default admin created
🚀 Server running on port 5000 in development mode
```

## Step 6: Test the API

### Option 1: Using Postman

1. Import `postman_collection.json`
2. Update base URL to `http://localhost:5000/api`
3. Start testing!

### Option 2: Using cURL

```bash
# Test health endpoint
curl http://localhost:5000/api/health

# Login as admin
curl -X POST http://localhost:5000/api/auth/librarian/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"admin@library.com\",\"password\":\"admin123\"}"
```

### Option 3: Using Browser
Open: `http://localhost:5000/api/health`

## Step 7: Initialize Seats

Login to get token, then:

```bash
curl -X POST http://localhost:5000/api/seats/initialize ^
  -H "Authorization: Bearer YOUR_TOKEN" ^
  -H "Content-Type: application/json" ^
  -d "{\"numberOfSeats\":50}"
```

## 🎉 You're All Set!

Your backend is now running. Here's what to do next:

### 1. Generate QR Codes
```
POST /api/qrcode/generate
```

### 2. Add Students
```
POST /api/students
```

### 3. View Dashboard
```
GET /api/reports/dashboard
```

## 📱 Common Tasks

### Add a New Student

```javascript
// Using Postman or any HTTP client
POST http://localhost:5000/api/students
Headers: 
  Authorization: Bearer YOUR_TOKEN
  Content-Type: multipart/form-data

Body (form-data):
  name: "John Doe"
  age: 20
  address: "123 Main St"
  mobile: "9876543210"
  email: "john@example.com"
  timeSlot: "Morning"
  seatNumber: 5
  photo: [file]
  idCard: [file]
```

### Login as Student

After adding student, use the generated credentials:

```bash
curl -X POST http://localhost:5000/api/auth/student/login ^
  -H "Content-Type: application/json" ^
  -d "{\"loginId\":\"LIB250001\",\"password\":\"generated_password\"}"
```

### Generate Daily QR Codes

```bash
curl -X POST http://localhost:5000/api/qrcode/generate ^
  -H "Authorization: Bearer YOUR_LIBRARIAN_TOKEN"
```

### Mark Attendance (Student scans QR)

```bash
curl -X POST http://localhost:5000/api/attendance/mark ^
  -H "Authorization: Bearer STUDENT_TOKEN" ^
  -H "Content-Type: application/json" ^
  -d "{\"qrToken\":\"TOKEN_FROM_QR_CODE\"}"
```

### View Today's Attendance

```bash
curl -X GET http://localhost:5000/api/attendance/today ^
  -H "Authorization: Bearer YOUR_LIBRARIAN_TOKEN"
```

## 🔧 Troubleshooting

### MongoDB Connection Error

**Problem:** `MongoError: connect ECONNREFUSED`

**Solution:**
```bash
# Make sure MongoDB is running
mongod

# Or check MongoDB Atlas connection string
```

### Port Already in Use

**Problem:** `Error: listen EADDRINUSE: address already in use :::5000`

**Solution:**
```bash
# Change PORT in .env file
PORT=3000

# Or kill the process using port 5000
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux:
lsof -ti:5000 | xargs kill -9
```

### Cloudinary Upload Error

**Problem:** `Invalid credentials`

**Solution:**
- Double-check Cloudinary credentials in `.env`
- Make sure there are no extra spaces
- Regenerate API keys if needed

### JWT Token Error

**Problem:** `JsonWebTokenError: invalid token`

**Solution:**
- Token might be expired (default 7 days)
- Login again to get new token
- Check if JWT_SECRET is set correctly

## 📚 API Documentation

Full API docs available at: `API_DOCUMENTATION.md`

Quick reference:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/auth/librarian/login` | POST | Librarian login |
| `/api/auth/student/login` | POST | Student login |
| `/api/students` | GET/POST | Manage students |
| `/api/seats` | GET/POST | Manage seats |
| `/api/attendance/mark` | POST | Mark attendance |
| `/api/qrcode/generate` | POST | Generate QR codes |
| `/api/reports/dashboard` | GET | Dashboard stats |

## 🎯 Next Steps

1. **Test all endpoints** using Postman collection
2. **Create some test students** to simulate real usage
3. **Generate QR codes** for attendance
4. **Build the mobile app** (React Native + Expo)
5. **Deploy to production** (Render, Railway, etc.)

## 💡 Pro Tips

1. **Use Nodemon**: Already configured for auto-reload in dev mode
2. **Check Logs**: Terminal shows all requests and errors
3. **Use Environment Variables**: Never commit `.env` to git
4. **Test Incrementally**: Test each endpoint as you build
5. **Read Error Messages**: They're detailed and helpful

## 🚀 Deploy to Production

### Quick Deploy to Render

1. Push code to GitHub
2. Go to [Render](https://render.com/)
3. Create new Web Service
4. Connect your repo
5. Set environment variables
6. Deploy!

### Environment Variables for Production

Make sure to set:
- `NODE_ENV=production`
- `MONGODB_URI` (MongoDB Atlas)
- `JWT_SECRET` (strong random string)
- Cloudinary credentials
- `CORS_ORIGIN` (your mobile app URL)

## 📞 Need Help?

- Check `README.md` for detailed info
- See `API_DOCUMENTATION.md` for API details
- Review code comments for explanations
- Test with Postman collection

## ✅ Checklist

- [ ] Node.js and MongoDB installed
- [ ] Dependencies installed (`npm install`)
- [ ] `.env` file created and configured
- [ ] Cloudinary account setup
- [ ] MongoDB running/connected
- [ ] Server started successfully
- [ ] Health endpoint working
- [ ] Admin login successful
- [ ] Seats initialized
- [ ] Test student created
- [ ] QR codes generated
- [ ] Postman collection imported

---

**Happy Coding! 🎉**

If everything is ✅, you're ready to build amazing features!
