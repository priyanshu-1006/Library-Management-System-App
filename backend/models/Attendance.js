const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  checkInTime: {
    type: Date
  },
  checkOutTime: {
    type: Date
  },
  duration: {
    type: Number, // in minutes
    default: 0
  },
  status: {
    type: String,
    enum: ['present', 'absent', 'checked-in', 'checked-out'],
    default: 'absent'
  },
  seatNumber: {
    type: Number
  },
  timeSlot: {
    type: String,
    enum: ['Morning', 'Evening', 'Full Day']
  }
}, {
  timestamps: true
});

// Index for faster queries
attendanceSchema.index({ student: 1, date: 1 });
attendanceSchema.index({ date: 1 });

// Calculate duration when checkout happens
attendanceSchema.pre('save', function(next) {
  if (this.checkInTime && this.checkOutTime) {
    const diff = this.checkOutTime - this.checkInTime;
    this.duration = Math.floor(diff / (1000 * 60)); // convert to minutes
    this.status = 'checked-out';
  } else if (this.checkInTime) {
    this.status = 'checked-in';
  }
  next();
});

module.exports = mongoose.model('Attendance', attendanceSchema);
