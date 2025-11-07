const Student = require('../models/Student');
const Seat = require('../models/Seat');
const Attendance = require('../models/Attendance');
const { uploadImage, deleteImage } = require('../config/cloudinary');

// Generate random password
const generatePassword = () => {
  return Math.random().toString(36).slice(-8);
};

// @desc    Add new student
// @route   POST /api/students
// @access  Librarian/Admin
exports.addStudent = async (req, res) => {
  try {
    const { name, age, address, mobile, email, seatNumber, timeSlot } = req.body;

    // Validate required fields
    if (!name || !age || !address || !mobile || !email || !timeSlot) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    // Check if email already exists
    const emailExists = await Student.findOne({ email });
    if (emailExists) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered'
      });
    }

    // Generate unique login ID and password
    const loginId = await Student.generateLoginId();
    const password = generatePassword();

    // Handle file uploads
    let photoData = null;
    let idCardData = null;

    if (req.files?.photo) {
      const photoResult = await uploadImage(req.files.photo[0].buffer, 'library/students/photos');
      photoData = {
        url: photoResult.secure_url,
        publicId: photoResult.public_id
      };
    }

    if (req.files?.idCard) {
      const idCardResult = await uploadImage(req.files.idCard[0].buffer, 'library/students/ids');
      idCardData = {
        url: idCardResult.secure_url,
        publicId: idCardResult.public_id
      };
    }

    // Create student
    const student = await Student.create({
      loginId,
      password,
      name,
      age,
      address,
      mobile,
      email,
      photo: photoData,
      idCard: idCardData,
      seatNumber: seatNumber || null,
      timeSlot,
      createdBy: req.userId
    });

    // If seat number is provided, assign seat
    if (seatNumber) {
      await Seat.findOneAndUpdate(
        { seatNumber },
        {
          isOccupied: true,
          assignedTo: student._id,
          timeSlot,
          assignedAt: new Date()
        },
        { upsert: true }
      );
    }

    // Remove password from response
    const studentData = student.toObject();
    delete studentData.password;

    res.status(201).json({
      success: true,
      message: 'Student registered successfully',
      data: {
        student: studentData,
        credentials: {
          loginId,
          password // Send this once to librarian to give to student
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

// @desc    Get all students
// @route   GET /api/students
// @access  Librarian/Admin
exports.getAllStudents = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', timeSlot, isActive } = req.query;

    // Build query
    const query = {};
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { loginId: { $regex: search, $options: 'i' } },
        { mobile: { $regex: search, $options: 'i' } }
      ];
    }

    if (timeSlot) {
      query.timeSlot = timeSlot;
    }

    if (isActive !== undefined) {
      query.isActive = isActive === 'true';
    }

    const students = await Student.find(query)
      .select('-password')
      .populate('seatNumber')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const count = await Student.countDocuments(query);

    res.status(200).json({
      success: true,
      data: students,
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

// @desc    Get single student
// @route   GET /api/students/:id
// @access  Librarian/Admin/Own Student
exports.getStudent = async (req, res) => {
  try {
    // Check authorization (students can only view their own profile)
    if (req.userRole === 'student' && req.userId !== req.params.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this profile'
      });
    }

    const student = await Student.findById(req.params.id)
      .select('-password')
      .populate('seatNumber');

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    res.status(200).json({
      success: true,
      data: student
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Update student
// @route   PUT /api/students/:id
// @access  Librarian/Admin
exports.updateStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    const { name, age, address, mobile, email, seatNumber, timeSlot, isActive } = req.body;

    // Update fields
    if (name) student.name = name;
    if (age) student.age = age;
    if (address) student.address = address;
    if (mobile) student.mobile = mobile;
    if (email) student.email = email;
    if (timeSlot) student.timeSlot = timeSlot;
    if (isActive !== undefined) student.isActive = isActive;

    // Handle photo update
    if (req.files?.photo) {
      // Delete old photo if exists
      if (student.photo?.publicId) {
        await deleteImage(student.photo.publicId);
      }
      const photoResult = await uploadImage(req.files.photo[0].buffer, 'library/students/photos');
      student.photo = {
        url: photoResult.secure_url,
        publicId: photoResult.public_id
      };
    }

    // Handle ID card update
    if (req.files?.idCard) {
      // Delete old ID card if exists
      if (student.idCard?.publicId) {
        await deleteImage(student.idCard.publicId);
      }
      const idCardResult = await uploadImage(req.files.idCard[0].buffer, 'library/students/ids');
      student.idCard = {
        url: idCardResult.secure_url,
        publicId: idCardResult.public_id
      };
    }

    // Handle seat reassignment
    if (seatNumber !== undefined && seatNumber !== student.seatNumber) {
      // Free old seat
      if (student.seatNumber) {
        await Seat.findOneAndUpdate(
          { seatNumber: student.seatNumber },
          { isOccupied: false, assignedTo: null, timeSlot: null }
        );
      }

      // Assign new seat
      if (seatNumber) {
        await Seat.findOneAndUpdate(
          { seatNumber },
          {
            isOccupied: true,
            assignedTo: student._id,
            timeSlot: student.timeSlot,
            assignedAt: new Date()
          },
          { upsert: true }
        );
      }

      student.seatNumber = seatNumber;
    }

    await student.save();

    const updatedStudent = await Student.findById(student._id)
      .select('-password')
      .populate('seatNumber');

    res.status(200).json({
      success: true,
      message: 'Student updated successfully',
      data: updatedStudent
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Delete student
// @route   DELETE /api/students/:id
// @access  Librarian/Admin
exports.deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Free assigned seat
    if (student.seatNumber) {
      await Seat.findOneAndUpdate(
        { seatNumber: student.seatNumber },
        { isOccupied: false, assignedTo: null, timeSlot: null }
      );
    }

    // Delete images from cloudinary
    if (student.photo?.publicId) {
      await deleteImage(student.photo.publicId);
    }
    if (student.idCard?.publicId) {
      await deleteImage(student.idCard.publicId);
    }

    await student.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Student deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get student's attendance history
// @route   GET /api/students/:id/attendance
// @access  Librarian/Admin/Own Student
exports.getStudentAttendance = async (req, res) => {
  try {
    // Check authorization
    if (req.userRole === 'student' && req.userId !== req.params.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this attendance'
      });
    }

    const { startDate, endDate, page = 1, limit = 30 } = req.query;

    const query = { student: req.params.id };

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

    res.status(200).json({
      success: true,
      data: attendance,
      statistics: stats[0] || { totalDays: 0, totalMinutes: 0, presentDays: 0 },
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
