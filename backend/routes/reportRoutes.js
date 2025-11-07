const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getAttendanceReport,
  getSeatOccupancyReport,
  getStudentReport,
  exportReport
} = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication and librarian/admin role
router.use(protect);
router.use(authorize('librarian', 'admin'));

// @route   GET /api/reports/dashboard
// @desc    Get dashboard statistics
// @access  Librarian/Admin
router.get('/dashboard', getDashboardStats);

// @route   GET /api/reports/attendance
// @desc    Get attendance report by date range
// @access  Librarian/Admin
router.get('/attendance', getAttendanceReport);

// @route   GET /api/reports/seats
// @desc    Get seat occupancy report
// @access  Librarian/Admin
router.get('/seats', getSeatOccupancyReport);

// @route   GET /api/reports/students
// @desc    Get student report
// @access  Librarian/Admin
router.get('/students', getStudentReport);

// @route   POST /api/reports/export
// @desc    Export report (CSV/PDF)
// @access  Librarian/Admin
router.post('/export', exportReport);

module.exports = router;
