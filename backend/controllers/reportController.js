const Student = require('../models/Student');
const Seat = require('../models/Seat');
const Attendance = require('../models/Attendance');
const moment = require('moment');
const mongoose = require('mongoose');

// @desc    Get dashboard statistics
// @route   GET /api/reports/dashboard
// @access  Librarian/Admin
exports.getDashboardStats = async (req, res) => {
  try {
    // Total students
    const totalStudents = await Student.countDocuments({ isActive: true });

    // Total seats
    const totalSeats = await Seat.countDocuments();
    const occupiedSeats = await Seat.countDocuments({ isOccupied: true });
    const availableSeats = totalSeats - occupiedSeats;

    // Today's attendance
    const todayStart = moment().startOf('day').toDate();
    const todayEnd = moment().endOf('day').toDate();

    const todayAttendance = await Attendance.find({
      date: { $gte: todayStart, $lte: todayEnd }
    });

    const checkedIn = todayAttendance.filter(a => a.status === 'checked-in').length;
    const checkedOut = todayAttendance.filter(a => a.status === 'checked-out').length;
    const totalPresent = todayAttendance.filter(a => a.checkInTime).length;

    // Students by time slot
    const timeSlotStats = await Student.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$timeSlot',
          count: { $sum: 1 }
        }
      }
    ]);

    // Recent registrations (last 7 days)
    const sevenDaysAgo = moment().subtract(7, 'days').toDate();
    const recentRegistrations = await Student.countDocuments({
      registeredAt: { $gte: sevenDaysAgo }
    });

    // Attendance trend (last 7 days)
    const attendanceTrend = await Attendance.aggregate([
      {
        $match: {
          date: { $gte: moment().subtract(7, 'days').startOf('day').toDate() }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          count: { $sum: 1 },
          avgDuration: { $avg: '$duration' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        students: {
          total: totalStudents,
          recentRegistrations
        },
        seats: {
          total: totalSeats,
          occupied: occupiedSeats,
          available: availableSeats,
          occupancyRate: totalSeats > 0 ? ((occupiedSeats / totalSeats) * 100).toFixed(2) : 0
        },
        todayAttendance: {
          total: todayAttendance.length,
          checkedIn,
          checkedOut,
          present: totalPresent,
          attendanceRate: totalStudents > 0 ? ((totalPresent / totalStudents) * 100).toFixed(2) : 0
        },
        timeSlotDistribution: timeSlotStats,
        attendanceTrend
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

// @desc    Get attendance report
// @route   GET /api/reports/attendance
// @access  Librarian/Admin
exports.getAttendanceReport = async (req, res) => {
  try {
    const { startDate, endDate, timeSlot, groupBy = 'day' } = req.query;

    const matchQuery = {};

    if (startDate || endDate) {
      matchQuery.date = {};
      if (startDate) matchQuery.date.$gte = new Date(startDate);
      if (endDate) matchQuery.date.$lte = new Date(endDate);
    }

    if (timeSlot) {
      matchQuery.timeSlot = timeSlot;
    }

    let dateFormat;
    switch (groupBy) {
      case 'month':
        dateFormat = '%Y-%m';
        break;
      case 'week':
        dateFormat = '%Y-W%V';
        break;
      default:
        dateFormat = '%Y-%m-%d';
    }

    const report = await Attendance.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: { $dateToString: { format: dateFormat, date: '$date' } },
          totalAttendance: { $sum: 1 },
          totalPresent: {
            $sum: { $cond: [{ $ne: ['$checkInTime', null] }, 1, 0] }
          },
          totalCheckedOut: {
            $sum: { $cond: [{ $eq: ['$status', 'checked-out'] }, 1, 0] }
          },
          avgDuration: { $avg: '$duration' },
          totalDuration: { $sum: '$duration' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Overall statistics
    const overallStats = await Attendance.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          totalRecords: { $sum: 1 },
          totalPresent: {
            $sum: { $cond: [{ $ne: ['$checkInTime', null] }, 1, 0] }
          },
          avgDuration: { $avg: '$duration' },
          maxDuration: { $max: '$duration' },
          minDuration: { $min: '$duration' }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: report,
      summary: overallStats[0] || {},
      filters: { startDate, endDate, timeSlot, groupBy }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get seat occupancy report
// @route   GET /api/reports/seats
// @access  Librarian/Admin
exports.getSeatOccupancyReport = async (req, res) => {
  try {
    const { timeSlot } = req.query;

    const matchQuery = {};
    if (timeSlot) matchQuery.timeSlot = timeSlot;

    const seats = await Seat.find(matchQuery)
      .populate('assignedTo', 'name email mobile timeSlot registeredAt')
      .sort({ seatNumber: 1 });

    const stats = {
      total: seats.length,
      occupied: seats.filter(s => s.isOccupied).length,
      available: seats.filter(s => !s.isOccupied).length
    };

    // Time slot wise distribution
    const timeSlotDistribution = await Seat.aggregate([
      { $match: { isOccupied: true } },
      {
        $group: {
          _id: '$timeSlot',
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: seats,
      stats,
      timeSlotDistribution
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get student report
// @route   GET /api/reports/students
// @access  Librarian/Admin
exports.getStudentReport = async (req, res) => {
  try {
    const { timeSlot, isActive, sortBy = 'name' } = req.query;

    const matchQuery = {};
    if (timeSlot) matchQuery.timeSlot = timeSlot;
    if (isActive !== undefined) matchQuery.isActive = isActive === 'true';

    const students = await Student.find(matchQuery)
      .select('-password')
      .populate('seatNumber')
      .sort({ [sortBy]: 1 });

    // Get attendance stats for each student
    const studentsWithStats = await Promise.all(
      students.map(async (student) => {
        const attendanceStats = await Attendance.aggregate([
          { $match: { student: student._id } },
          {
            $group: {
              _id: null,
              totalDays: { $sum: 1 },
              totalMinutes: { $sum: '$duration' },
              presentDays: {
                $sum: { $cond: [{ $eq: ['$status', 'checked-out'] }, 1, 0] }
              }
            }
          }
        ]);

        return {
          ...student.toObject(),
          attendanceStats: attendanceStats[0] || {
            totalDays: 0,
            totalMinutes: 0,
            presentDays: 0
          }
        };
      })
    );

    const stats = {
      total: students.length,
      active: students.filter(s => s.isActive).length,
      inactive: students.filter(s => !s.isActive).length
    };

    res.status(200).json({
      success: true,
      data: studentsWithStats,
      stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Export report
// @route   POST /api/reports/export
// @access  Librarian/Admin
exports.exportReport = async (req, res) => {
  try {
    const { reportType, format = 'json', startDate, endDate } = req.body;

    let data;
    
    switch (reportType) {
      case 'attendance':
        const matchQuery = {};
        if (startDate) matchQuery.date = { $gte: new Date(startDate) };
        if (endDate) {
          matchQuery.date = matchQuery.date || {};
          matchQuery.date.$lte = new Date(endDate);
        }

        data = await Attendance.find(matchQuery)
          .populate('student', 'name email mobile loginId')
          .lean();
        break;

      case 'students':
        data = await Student.find({ isActive: true })
          .select('-password')
          .populate('seatNumber')
          .lean();
        break;

      case 'seats':
        data = await Seat.find()
          .populate('assignedTo', 'name email mobile')
          .lean();
        break;

      default:
        return res.status(400).json({
          success: false,
          message: 'Invalid report type'
        });
    }

    if (format === 'csv') {
      // Convert to CSV (simplified)
      const csv = convertToCSV(data);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=${reportType}-report.csv`);
      return res.send(csv);
    }

    // Return as JSON
    res.status(200).json({
      success: true,
      data,
      reportType,
      generatedAt: new Date(),
      filters: { startDate, endDate }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// Helper function to convert JSON to CSV
function convertToCSV(data) {
  if (!data || data.length === 0) return '';

  const headers = Object.keys(data[0]).join(',');
  const rows = data.map(row => Object.values(row).join(','));
  
  return [headers, ...rows].join('\n');
}
