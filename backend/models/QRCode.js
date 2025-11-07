const mongoose = require('mongoose');

const qrCodeSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['check-in', 'check-out'],
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  token: {
    type: String,
    required: true,
    unique: true
  },
  qrCodeData: {
    type: String,
    required: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  expiresAt: {
    type: Date,
    required: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Librarian',
    required: true
  }
}, {
  timestamps: true
});

// Index for expiration
qrCodeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
qrCodeSchema.index({ date: 1, type: 1 });

module.exports = mongoose.model('QRCode', qrCodeSchema);
