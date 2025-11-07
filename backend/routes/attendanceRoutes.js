const express = require('express');
const router = express.Router();
const {
  markAttendance,
  getTodayAttendance,
  getAttendanceByDate,
  getStudentAttendanceHistory
} = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// @route   POST /api/attendance/mark
// @desc    Mark attendance (check-in/check-out via QR scan)
// @access  Student
router.post('/mark', markAttendance);

// @route   GET /api/attendance/today
// @desc    Get today's attendance
// @access  Librarian/Admin
router.get('/today', authorize('librarian', 'admin'), getTodayAttendance);

// @route   GET /api/attendance/date/:date
// @desc    Get attendance by specific date
// @access  Librarian/Admin
router.get('/date/:date', authorize('librarian', 'admin'), getAttendanceByDate);

// @route   GET /api/attendance/student/:studentId
// @desc    Get student's attendance history
// @access  Librarian/Admin/Own Student
router.get('/student/:studentId', getStudentAttendanceHistory);

module.exports = router;
