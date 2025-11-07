const jwt = require('jsonwebtoken');
const Librarian = require('../models/Librarian');
const Student = require('../models/Student');

// Generate JWT Token
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

// @desc    Librarian login
// @route   POST /api/auth/librarian/login
// @access  Public
exports.librarianLogin = async (req, res) => {
  try {
    const { email, password, rememberMe } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // Check if librarian exists
    const librarian = await Librarian.findOne({ email }).select('+password');

    if (!librarian) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if active
    if (!librarian.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated. Contact administrator.'
      });
    }

    // Verify password
    const isMatch = await librarian.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generate token
    const token = generateToken(librarian._id, librarian.role);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: librarian._id,
          name: librarian.name,
          email: librarian.email,
          role: librarian.role
        },
        rememberMe: rememberMe || false
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Student login
// @route   POST /api/auth/student/login
// @access  Public
exports.studentLogin = async (req, res) => {
  try {
    const { loginId, password } = req.body;

    // Validate input
    if (!loginId || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide login ID and password'
      });
    }

    // Check if student exists
    const student = await Student.findOne({ loginId }).select('+password');

    if (!student) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Check if active
    if (!student.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated. Contact librarian.'
      });
    }

    // Verify password
    const isMatch = await student.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials'
      });
    }

    // Generate token
    const token = generateToken(student._id, 'student');

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: student._id,
          loginId: student.loginId,
          name: student.name,
          email: student.email,
          seatNumber: student.seatNumber,
          timeSlot: student.timeSlot,
          photo: student.photo?.url,
          role: 'student'
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/profile
// @access  Private
exports.getProfile = async (req, res) => {
  try {
    let user;
    
    if (req.userType === 'librarian') {
      user = await Librarian.findById(req.userId);
    } else {
      user = await Student.findById(req.userId).populate('seatNumber');
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Update password
// @route   PUT /api/auth/password
// @access  Private
exports.updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both current and new password'
      });
    }

    let user;
    
    if (req.userType === 'librarian') {
      user = await Librarian.findById(req.userId).select('+password');
    } else {
      user = await Student.findById(req.userId).select('+password');
    }

    // Verify current password
    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
