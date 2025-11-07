const express = require('express');
const router = express.Router();
const {
  getAllSeats,
  assignSeat,
  reassignSeat,
  freeSeat,
  initializeSeats
} = require('../controllers/seatController');
const { protect, authorize } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// @route   GET /api/seats
// @desc    Get all seats with status
// @access  Librarian/Admin
router.get('/', authorize('librarian', 'admin'), getAllSeats);

// @route   POST /api/seats/initialize
// @desc    Initialize seats (create default seats)
// @access  Admin only
router.post('/initialize', authorize('admin'), initializeSeats);

// @route   POST /api/seats/assign
// @desc    Assign seat to student
// @access  Librarian/Admin
router.post('/assign', authorize('librarian', 'admin'), assignSeat);

// @route   PUT /api/seats/:seatNumber/reassign
// @desc    Reassign seat to different student
// @access  Librarian/Admin
router.put('/:seatNumber/reassign', authorize('librarian', 'admin'), reassignSeat);

// @route   DELETE /api/seats/:seatNumber
// @desc    Free/unassign seat
// @access  Librarian/Admin
router.delete('/:seatNumber', authorize('librarian', 'admin'), freeSeat);

module.exports = router;
