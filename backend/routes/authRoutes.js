const express = require('express');
const router = express.Router();
const {
  librarianLogin,
  studentLogin,
  getProfile,
  updatePassword
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// @route   POST /api/auth/librarian/login
// @desc    Librarian login
// @access  Public
router.post('/librarian/login', librarianLogin);

// @route   POST /api/auth/student/login
// @desc    Student login
// @access  Public
router.post('/student/login', studentLogin);

// @route   GET /api/auth/profile
// @desc    Get current user profile
// @access  Private
router.get('/profile', protect, getProfile);

// @route   PUT /api/auth/password
// @desc    Update password
// @access  Private
router.put('/password', protect, updatePassword);

module.exports = router;
