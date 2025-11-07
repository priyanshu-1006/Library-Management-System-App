const express = require('express');
const router = express.Router();
const {
  addStudent,
  getAllStudents,
  getStudent,
  updateStudent,
  deleteStudent,
  getStudentAttendance
} = require('../controllers/studentController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// All routes require authentication
router.use(protect);

// @route   POST /api/students
// @desc    Add new student
// @access  Librarian/Admin only
router.post(
  '/',
  authorize('librarian', 'admin'),
  upload.fields([
    { name: 'photo', maxCount: 1 },
    { name: 'idCard', maxCount: 1 }
  ]),
  addStudent
);

// @route   GET /api/students
// @desc    Get all students
// @access  Librarian/Admin only
router.get('/', authorize('librarian', 'admin'), getAllStudents);

// @route   GET /api/students/:id
// @desc    Get single student
// @access  Librarian/Admin/Own Student
router.get('/:id', getStudent);

// @route   PUT /api/students/:id
// @desc    Update student
// @access  Librarian/Admin only
router.put(
  '/:id',
  authorize('librarian', 'admin'),
  upload.fields([
    { name: 'photo', maxCount: 1 },
    { name: 'idCard', maxCount: 1 }
  ]),
  updateStudent
);

// @route   DELETE /api/students/:id
// @desc    Delete student
// @access  Librarian/Admin only
router.delete('/:id', authorize('librarian', 'admin'), deleteStudent);

// @route   GET /api/students/:id/attendance
// @desc    Get student's attendance history
// @access  Librarian/Admin/Own Student
router.get('/:id/attendance', getStudentAttendance);

module.exports = router;
