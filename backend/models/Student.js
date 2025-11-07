const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const studentSchema = new mongoose.Schema({
  loginId: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true,
    select: false
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  age: {
    type: Number,
    required: [true, 'Age is required'],
    min: 10,
    max: 100
  },
  address: {
    type: String,
    required: [true, 'Address is required']
  },
  mobile: {
    type: String,
    required: [true, 'Mobile number is required'],
    match: [/^[0-9]{10}$/, 'Please provide a valid 10-digit mobile number']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
  },
  photo: {
    url: String,
    publicId: String
  },
  idCard: {
    url: String,
    publicId: String
  },
  seatNumber: {
    type: Number,
    ref: 'Seat'
  },
  timeSlot: {
    type: String,
    enum: ['Morning', 'Evening', 'Full Day'],
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  registeredAt: {
    type: Date,
    default: Date.now
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Librarian'
  }
}, {
  timestamps: true
});

// Hash password before saving
studentSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
studentSchema.methods.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Generate unique login ID
studentSchema.statics.generateLoginId = async function() {
  const count = await this.countDocuments();
  const year = new Date().getFullYear().toString().slice(-2);
  return `LIB${year}${String(count + 1).padStart(4, '0')}`;
};

module.exports = mongoose.model('Student', studentSchema);
