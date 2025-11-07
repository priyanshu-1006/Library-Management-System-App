const QRCode = require('../models/QRCode');
const qrcode = require('qrcode');
const jwt = require('jsonwebtoken');
const moment = require('moment');

// @desc    Generate daily QR codes
// @route   POST /api/qrcode/generate
// @access  Librarian/Admin
exports.generateDailyQRCodes = async (req, res) => {
  try {
    const today = moment().startOf('day').toDate();
    const endOfDay = moment().endOf('day').toDate();

    // Check if QR codes already exist for today
    const existingQRCodes = await QRCode.find({
      date: { $gte: today, $lte: endOfDay },
      isActive: true
    });

    if (existingQRCodes.length >= 2) {
      return res.status(400).json({
        success: false,
        message: 'QR codes already generated for today',
        data: existingQRCodes
      });
    }

    const qrCodes = [];

    // Generate Check-In QR Code
    const checkInToken = jwt.sign(
      {
        type: 'check-in',
        date: today,
        timestamp: Date.now()
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    const checkInQRData = await qrcode.toDataURL(checkInToken, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      width: 300
    });

    const checkInQR = await QRCode.create({
      type: 'check-in',
      date: today,
      token: checkInToken,
      qrCodeData: checkInQRData,
      expiresAt: endOfDay,
      createdBy: req.userId
    });

    qrCodes.push(checkInQR);

    // Generate Check-Out QR Code
    const checkOutToken = jwt.sign(
      {
        type: 'check-out',
        date: today,
        timestamp: Date.now()
      },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    const checkOutQRData = await qrcode.toDataURL(checkOutToken, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      width: 300
    });

    const checkOutQR = await QRCode.create({
      type: 'check-out',
      date: today,
      token: checkOutToken,
      qrCodeData: checkOutQRData,
      expiresAt: endOfDay,
      createdBy: req.userId
    });

    qrCodes.push(checkOutQR);

    res.status(201).json({
      success: true,
      message: 'QR codes generated successfully',
      data: qrCodes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get active QR codes
// @route   GET /api/qrcode/active
// @access  Librarian/Admin
exports.getActiveQRCodes = async (req, res) => {
  try {
    const today = moment().startOf('day').toDate();
    const endOfDay = moment().endOf('day').toDate();

    const qrCodes = await QRCode.find({
      date: { $gte: today, $lte: endOfDay },
      isActive: true
    }).populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      data: qrCodes,
      count: qrCodes.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Deactivate QR code
// @route   PUT /api/qrcode/:id/deactivate
// @access  Librarian/Admin
exports.deactivateQRCode = async (req, res) => {
  try {
    const qrCode = await QRCode.findById(req.params.id);

    if (!qrCode) {
      return res.status(404).json({
        success: false,
        message: 'QR code not found'
      });
    }

    qrCode.isActive = false;
    await qrCode.save();

    res.status(200).json({
      success: true,
      message: 'QR code deactivated successfully',
      data: qrCode
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
