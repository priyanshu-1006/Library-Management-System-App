# API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
Most endpoints require authentication. Include JWT token in headers:
```
Authorization: Bearer <your_jwt_token>
```

---

## 🔐 Authentication Endpoints

### 1. Librarian Login
**POST** `/auth/librarian/login`

**Request:**
```json
{
  "email": "admin@library.com",
  "password": "admin123",
  "rememberMe": true
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "jwt_token_here",
    "user": {
      "id": "user_id",
      "name": "Admin",
      "email": "admin@library.com",
      "role": "admin"
    },
    "rememberMe": true
  }
}
```

---

### 2. Student Login
**POST** `/auth/student/login`

**Request:**
```json
{
  "loginId": "LIB250001",
  "password": "student_password"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "jwt_token_here",
    "user": {
      "id": "user_id",
      "loginId": "LIB250001",
      "name": "John Doe",
      "email": "john@example.com",
      "seatNumber": 5,
      "timeSlot": "Morning",
      "photo": "cloudinary_url",
      "role": "student"
    }
  }
}
```

---

### 3. Get Profile
**GET** `/auth/profile`
- Requires: Authentication

---

### 4. Update Password
**PUT** `/auth/password`
- Requires: Authentication

**Request:**
```json
{
  "currentPassword": "old_password",
  "newPassword": "new_password"
}
```

---

## 👨‍🎓 Student Endpoints

### 1. Add New Student
**POST** `/students`
- Requires: Librarian/Admin authentication
- Content-Type: multipart/form-data

**Form Data:**
```
name: "John Doe"
age: 20
address: "123 Main Street"
mobile: "9876543210"
email: "john@example.com"
timeSlot: "Morning"
seatNumber: 5 (optional)
photo: <file>
idCard: <file>
```

**Response:**
```json
{
  "success": true,
  "message": "Student registered successfully",
  "data": {
    "student": { /* student details */ },
    "credentials": {
      "loginId": "LIB250001",
      "password": "auto_generated_password"
    }
  }
}
```

---

### 2. Get All Students
**GET** `/students`
- Requires: Librarian/Admin

**Query Parameters:**
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `search`: Search by name/email/mobile/loginId
- `timeSlot`: Filter by time slot (Morning/Evening/Full Day)
- `isActive`: Filter by active status (true/false)

**Example:**
```
GET /students?page=1&limit=10&search=john&timeSlot=Morning
```

---

### 3. Get Single Student
**GET** `/students/:id`
- Requires: Librarian/Admin or Own Student

---

### 4. Update Student
**PUT** `/students/:id`
- Requires: Librarian/Admin
- Content-Type: multipart/form-data

---

### 5. Delete Student
**DELETE** `/students/:id`
- Requires: Librarian/Admin

---

### 6. Get Student Attendance
**GET** `/students/:id/attendance`
- Requires: Librarian/Admin or Own Student

**Query Parameters:**
- `startDate`: Filter from date
- `endDate`: Filter to date
- `page`: Page number
- `limit`: Items per page

---

## 💺 Seat Endpoints

### 1. Get All Seats
**GET** `/seats`
- Requires: Librarian/Admin

**Query Parameters:**
- `timeSlot`: Filter by time slot
- `isOccupied`: Filter by occupancy (true/false)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "seatNumber": 1,
      "isOccupied": true,
      "assignedTo": { /* student details */ },
      "timeSlot": "Morning",
      "assignedAt": "2025-11-07T10:00:00Z"
    }
  ],
  "stats": {
    "total": 50,
    "occupied": 35,
    "available": 15
  }
}
```

---

### 2. Initialize Seats
**POST** `/seats/initialize`
- Requires: Admin only

**Request:**
```json
{
  "numberOfSeats": 50
}
```

---

### 3. Assign Seat
**POST** `/seats/assign`
- Requires: Librarian/Admin

**Request:**
```json
{
  "seatNumber": 5,
  "studentId": "student_id",
  "timeSlot": "Morning"
}
```

---

### 4. Reassign Seat
**PUT** `/seats/:seatNumber/reassign`
- Requires: Librarian/Admin

**Request:**
```json
{
  "studentId": "new_student_id",
  "timeSlot": "Evening"
}
```

---

### 5. Free Seat
**DELETE** `/seats/:seatNumber`
- Requires: Librarian/Admin

---

## ✅ Attendance Endpoints

### 1. Mark Attendance (QR Scan)
**POST** `/attendance/mark`
- Requires: Student authentication

**Request:**
```json
{
  "qrToken": "encrypted_token_from_qr_code"
}
```

**Response (Check-in):**
```json
{
  "success": true,
  "message": "Check-in successful",
  "data": {
    "checkInTime": "2025-11-07T09:00:00Z",
    "seatNumber": 5,
    "timeSlot": "Morning"
  }
}
```

**Response (Check-out):**
```json
{
  "success": true,
  "message": "Check-out successful",
  "data": {
    "checkInTime": "2025-11-07T09:00:00Z",
    "checkOutTime": "2025-11-07T13:00:00Z",
    "duration": 240,
    "seatNumber": 5
  }
}
```

---

### 2. Get Today's Attendance
**GET** `/attendance/today`
- Requires: Librarian/Admin

**Response:**
```json
{
  "success": true,
  "data": [ /* attendance records */ ],
  "stats": {
    "total": 35,
    "checkedIn": 10,
    "checkedOut": 25,
    "absent": 0
  },
  "date": "2025-11-07"
}
```

---

### 3. Get Attendance by Date
**GET** `/attendance/date/:date`
- Requires: Librarian/Admin

**Example:**
```
GET /attendance/date/2025-11-07
```

---

### 4. Get Student Attendance History
**GET** `/attendance/student/:studentId`
- Requires: Librarian/Admin or Own Student

**Query Parameters:**
- `startDate`: From date
- `endDate`: To date
- `page`: Page number
- `limit`: Items per page

---

## 📱 QR Code Endpoints

### 1. Generate Daily QR Codes
**POST** `/qrcode/generate`
- Requires: Librarian/Admin

**Response:**
```json
{
  "success": true,
  "message": "QR codes generated successfully",
  "data": [
    {
      "type": "check-in",
      "date": "2025-11-07T00:00:00Z",
      "token": "encrypted_token",
      "qrCodeData": "data:image/png;base64,...",
      "isActive": true,
      "expiresAt": "2025-11-07T23:59:59Z"
    },
    {
      "type": "check-out",
      "date": "2025-11-07T00:00:00Z",
      "token": "encrypted_token",
      "qrCodeData": "data:image/png;base64,...",
      "isActive": true,
      "expiresAt": "2025-11-07T23:59:59Z"
    }
  ]
}
```

---

### 2. Get Active QR Codes
**GET** `/qrcode/active`
- Requires: Librarian/Admin

---

### 3. Deactivate QR Code
**PUT** `/qrcode/:id/deactivate`
- Requires: Librarian/Admin

---

## 📊 Report Endpoints

### 1. Get Dashboard Statistics
**GET** `/reports/dashboard`
- Requires: Librarian/Admin

**Response:**
```json
{
  "success": true,
  "data": {
    "students": {
      "total": 100,
      "recentRegistrations": 5
    },
    "seats": {
      "total": 50,
      "occupied": 35,
      "available": 15,
      "occupancyRate": "70.00"
    },
    "todayAttendance": {
      "total": 35,
      "checkedIn": 10,
      "checkedOut": 25,
      "present": 35,
      "attendanceRate": "35.00"
    },
    "timeSlotDistribution": [
      { "_id": "Morning", "count": 40 },
      { "_id": "Evening", "count": 30 },
      { "_id": "Full Day", "count": 30 }
    ],
    "attendanceTrend": [ /* last 7 days data */ ]
  }
}
```

---

### 2. Get Attendance Report
**GET** `/reports/attendance`
- Requires: Librarian/Admin

**Query Parameters:**
- `startDate`: From date
- `endDate`: To date
- `timeSlot`: Filter by time slot
- `groupBy`: Group by day/week/month (default: day)

---

### 3. Get Seat Occupancy Report
**GET** `/reports/seats`
- Requires: Librarian/Admin

**Query Parameters:**
- `timeSlot`: Filter by time slot

---

### 4. Get Student Report
**GET** `/reports/students`
- Requires: Librarian/Admin

**Query Parameters:**
- `timeSlot`: Filter by time slot
- `isActive`: Filter by active status
- `sortBy`: Sort field (default: name)

---

### 5. Export Report
**POST** `/reports/export`
- Requires: Librarian/Admin

**Request:**
```json
{
  "reportType": "attendance",
  "format": "json",
  "startDate": "2025-11-01",
  "endDate": "2025-11-07"
}
```

**Report Types:**
- `attendance`: Attendance report
- `students`: Student report
- `seats`: Seat report

**Formats:**
- `json`: JSON format
- `csv`: CSV format

---

## ❌ Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Please provide all required fields"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "message": "Not authorized to access this route"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "message": "User role 'student' is not authorized to access this route"
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Student not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Server error",
  "error": "Detailed error message (dev mode only)"
}
```

---

## 📝 Notes

1. **Time Slots**: Valid values are `Morning`, `Evening`, `Full Day`
2. **Dates**: Use ISO 8601 format (YYYY-MM-DD)
3. **File Uploads**: Maximum size 5MB, images only
4. **QR Codes**: Valid for 24 hours, auto-expire
5. **Pagination**: Default 10 items per page
6. **Authentication**: Tokens expire in 7 days (configurable)

---

## 🧪 Testing with cURL

### Login Example
```bash
curl -X POST http://localhost:5000/api/auth/librarian/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@library.com","password":"admin123"}'
```

### Get Students Example
```bash
curl -X GET http://localhost:5000/api/students \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Generate QR Codes Example
```bash
curl -X POST http://localhost:5000/api/qrcode/generate \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```
