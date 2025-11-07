const Seat = require('../models/Seat');
const Student = require('../models/Student');

// @desc    Get all seats
// @route   GET /api/seats
// @access  Librarian/Admin
exports.getAllSeats = async (req, res) => {
  try {
    const { timeSlot, isOccupied } = req.query;

    const query = {};
    if (timeSlot) query.timeSlot = timeSlot;
    if (isOccupied !== undefined) query.isOccupied = isOccupied === 'true';

    const seats = await Seat.find(query)
      .populate('assignedTo', 'name email mobile photo timeSlot')
      .sort({ seatNumber: 1 });

    const stats = {
      total: seats.length,
      occupied: seats.filter(s => s.isOccupied).length,
      available: seats.filter(s => !s.isOccupied).length
    };

    res.status(200).json({
      success: true,
      data: seats,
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

// @desc    Initialize seats
// @route   POST /api/seats/initialize
// @access  Admin
exports.initializeSeats = async (req, res) => {
  try {
    const { numberOfSeats = 50 } = req.body;

    // Check if seats already exist
    const existingSeats = await Seat.countDocuments();
    if (existingSeats > 0) {
      return res.status(400).json({
        success: false,
        message: `Seats already initialized (${existingSeats} seats exist)`
      });
    }

    // Create seats
    const seats = [];
    for (let i = 1; i <= numberOfSeats; i++) {
      seats.push({
        seatNumber: i,
        isOccupied: false,
        assignedTo: null,
        timeSlot: null
      });
    }

    await Seat.insertMany(seats);

    res.status(201).json({
      success: true,
      message: `${numberOfSeats} seats initialized successfully`,
      data: { totalSeats: numberOfSeats }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Assign seat to student
// @route   POST /api/seats/assign
// @access  Librarian/Admin
exports.assignSeat = async (req, res) => {
  try {
    const { seatNumber, studentId, timeSlot } = req.body;

    if (!seatNumber || !studentId || !timeSlot) {
      return res.status(400).json({
        success: false,
        message: 'Please provide seat number, student ID, and time slot'
      });
    }

    // Check if student exists
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Check if seat exists
    let seat = await Seat.findOne({ seatNumber });
    
    if (!seat) {
      // Create seat if doesn't exist
      seat = new Seat({ seatNumber });
    }

    // Check if seat is already occupied
    if (seat.isOccupied) {
      return res.status(400).json({
        success: false,
        message: 'Seat is already occupied'
      });
    }

    // Free student's old seat if they have one
    if (student.seatNumber) {
      await Seat.findOneAndUpdate(
        { seatNumber: student.seatNumber },
        { isOccupied: false, assignedTo: null, timeSlot: null }
      );
    }

    // Assign seat
    seat.isOccupied = true;
    seat.assignedTo = studentId;
    seat.timeSlot = timeSlot;
    seat.assignedAt = new Date();
    await seat.save();

    // Update student
    student.seatNumber = seatNumber;
    student.timeSlot = timeSlot;
    await student.save();

    await seat.populate('assignedTo', 'name email mobile photo');

    res.status(200).json({
      success: true,
      message: 'Seat assigned successfully',
      data: seat
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Reassign seat
// @route   PUT /api/seats/:seatNumber/reassign
// @access  Librarian/Admin
exports.reassignSeat = async (req, res) => {
  try {
    const { seatNumber } = req.params;
    const { studentId, timeSlot } = req.body;

    if (!studentId || !timeSlot) {
      return res.status(400).json({
        success: false,
        message: 'Please provide student ID and time slot'
      });
    }

    const seat = await Seat.findOne({ seatNumber });
    if (!seat) {
      return res.status(404).json({
        success: false,
        message: 'Seat not found'
      });
    }

    const newStudent = await Student.findById(studentId);
    if (!newStudent) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Free old student's seat reference
    if (seat.assignedTo) {
      await Student.findByIdAndUpdate(seat.assignedTo, { seatNumber: null });
    }

    // Free new student's old seat if they have one
    if (newStudent.seatNumber) {
      await Seat.findOneAndUpdate(
        { seatNumber: newStudent.seatNumber },
        { isOccupied: false, assignedTo: null, timeSlot: null }
      );
    }

    // Reassign seat
    seat.assignedTo = studentId;
    seat.timeSlot = timeSlot;
    seat.isOccupied = true;
    seat.assignedAt = new Date();
    await seat.save();

    // Update new student
    newStudent.seatNumber = parseInt(seatNumber);
    newStudent.timeSlot = timeSlot;
    await newStudent.save();

    await seat.populate('assignedTo', 'name email mobile photo');

    res.status(200).json({
      success: true,
      message: 'Seat reassigned successfully',
      data: seat
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Free seat
// @route   DELETE /api/seats/:seatNumber
// @access  Librarian/Admin
exports.freeSeat = async (req, res) => {
  try {
    const { seatNumber } = req.params;

    const seat = await Seat.findOne({ seatNumber });
    if (!seat) {
      return res.status(404).json({
        success: false,
        message: 'Seat not found'
      });
    }

    // Update student record
    if (seat.assignedTo) {
      await Student.findByIdAndUpdate(seat.assignedTo, { seatNumber: null });
    }

    // Free seat
    seat.isOccupied = false;
    seat.assignedTo = null;
    seat.timeSlot = null;
    await seat.save();

    res.status(200).json({
      success: true,
      message: 'Seat freed successfully',
      data: seat
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};
