const express = require('express');
const router = express.Router();
const {
  generateDailyQRCodes,
  getActiveQRCodes,
  deactivateQRCode
} = require('../controllers/qrcodeController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication and librarian/admin role
router.use(protect);
router.use(authorize('librarian', 'admin'));

// @route   POST /api/qrcode/generate
// @desc    Generate daily QR codes (check-in and check-out)
// @access  Librarian/Admin
router.post('/generate', generateDailyQRCodes);

// @route   GET /api/qrcode/active
// @desc    Get active QR codes for today
// @access  Librarian/Admin
router.get('/active', getActiveQRCodes);

// @route   PUT /api/qrcode/:id/deactivate
// @desc    Deactivate a QR code
// @access  Librarian/Admin
router.put('/:id/deactivate', deactivateQRCode);

module.exports = router;
