const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const QRCode = require('../models/QRCode');
const jwt = require('jsonwebtoken');
const moment = require('moment');

// @desc    Mark attendance via QR scan
// @route   POST /api/attendance/mark
// @access  Student
exports.markAttendance = async (req, res) => {
  try {
    const { qrToken } = req.body;

    if (!qrToken) {
      return res.status(400).json({
        success: false,
        message: 'QR token is required'
      });
    }

    // Verify and decode QR token
    let decoded;
    try {
      decoded = jwt.verify(qrToken, process.env.JWT_SECRET);
    } catch (error) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired QR code'
      });
    }

    // Check if QR code exists and is active
    const qrCode = await QRCode.findOne({ token: qrToken, isActive: true });
    
    if (!qrCode) {
      return res.status(400).json({
        success: false,
        message: 'QR code not found or expired'
      });
    }

    // Check if QR code is for today
    const today = moment().startOf('day');
    const qrDate = moment(qrCode.date).startOf('day');
    
    if (!qrDate.isSame(today)) {
      return res.status(400).json({
        success: false,
        message: 'QR code is not valid for today'
      });
    }

    // Get student info
    const student = await Student.findById(req.userId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const todayStart = moment().startOf('day').toDate();
    const todayEnd = moment().endOf('day').toDate();

    // Find today's attendance record
    let attendance = await Attendance.findOne({
      student: student._id,
      date: { $gte: todayStart, $lte: todayEnd }
    });

    if (qrCode.type === 'check-in') {
      // Check-in logic
      if (attendance && attendance.checkInTime) {
        return res.status(400).json({
          success: false,
          message: 'Already checked in today'
        });
      }

      if (!attendance) {
        attendance = new Attendance({
          student: student._id,
          date: new Date(),
          seatNumber: student.seatNumber,
          timeSlot: student.timeSlot
        });
      }

      attendance.checkInTime = new Date();
      attendance.status = 'checked-in';
      await attendance.save();

      return res.status(200).json({
        success: true,
        message: 'Check-in successful',
        data: {
          checkInTime: attendance.checkInTime,
          seatNumber: attendance.seatNumber,
          timeSlot: attendance.timeSlot
        }
      });
    } else if (qrCode.type === 'check-out') {
      // Check-out logic
      if (!attendance || !attendance.checkInTime) {
        return res.status(400).json({
          success: false,
          message: 'Please check in first'
        });
      }

      if (attendance.checkOutTime) {
        return res.status(400).json({
          success: false,
          message: 'Already checked out today'
        });
      }

      attendance.checkOutTime = new Date();
      attendance.status = 'checked-out';
      await attendance.save();

      return res.status(200).json({
        success: true,
        message: 'Check-out successful',
        data: {
          checkInTime: attendance.checkInTime,
          checkOutTime: attendance.checkOutTime,
          duration: attendance.duration,
          seatNumber: attendance.seatNumber
        }
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get today's attendance
// @route   GET /api/attendance/today
// @access  Librarian/Admin
exports.getTodayAttendance = async (req, res) => {
  try {
    const todayStart = moment().startOf('day').toDate();
    const todayEnd = moment().endOf('day').toDate();

    const attendance = await Attendance.find({
      date: { $gte: todayStart, $lte: todayEnd }
    })
      .populate('student', 'name email mobile photo seatNumber timeSlot')
      .sort({ checkInTime: -1 });

    // Calculate statistics
    const stats = {
      total: attendance.length,
      checkedIn: attendance.filter(a => a.status === 'checked-in').length,
      checkedOut: attendance.filter(a => a.status === 'checked-out').length,
      absent: attendance.filter(a => a.status === 'absent').length
    };

    res.status(200).json({
      success: true,
      data: attendance,
      stats,
      date: moment().format('YYYY-MM-DD')
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get attendance by date
// @route   GET /api/attendance/date/:date
// @access  Librarian/Admin
exports.getAttendanceByDate = async (req, res) => {
  try {
    const { date } = req.params;
    
    const dayStart = moment(date).startOf('day').toDate();
    const dayEnd = moment(date).endOf('day').toDate();

    const attendance = await Attendance.find({
      date: { $gte: dayStart, $lte: dayEnd }
    })
      .populate('student', 'name email mobile photo seatNumber timeSlot')
      .sort({ checkInTime: -1 });

    const stats = {
      total: attendance.length,
      checkedIn: attendance.filter(a => a.status === 'checked-in').length,
      checkedOut: attendance.filter(a => a.status === 'checked-out').length,
      present: attendance.filter(a => a.checkInTime).length
    };

    res.status(200).json({
      success: true,
      data: attendance,
      stats,
      date: moment(date).format('YYYY-MM-DD')
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get student attendance history
// @route   GET /api/attendance/student/:studentId
// @access  Librarian/Admin/Own Student
exports.getStudentAttendanceHistory = async (req, res) => {
  try {
    const { studentId } = req.params;
    const { startDate, endDate, page = 1, limit = 30 } = req.query;

    // Check authorization
    if (req.userRole === 'student' && req.userId !== studentId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this attendance'
      });
    }

    const query = { student: studentId };

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const attendance = await Attendance.find(query)
      .sort({ date: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Attendance.countDocuments(query);

    // Calculate statistics
    const stats = await Attendance.aggregate([
      { $match: { student: mongoose.Types.ObjectId(studentId) } },
      {
        $group: {
          _id: null,
          totalDays: { $sum: 1 },
          totalMinutes: { $sum: '$duration' },
          presentDays: {
            $sum: { $cond: [{ $eq: ['$status', 'checked-out'] }, 1, 0] }
          },
          avgDuration: { $avg: '$duration' }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: attendance,
      statistics: stats[0] || { 
        totalDays: 0, 
        totalMinutes: 0, 
        presentDays: 0,
        avgDuration: 0
      },
      pagination: {
        total: count,
        page: parseInt(page),
        pages: Math.ceil(count / limit)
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
