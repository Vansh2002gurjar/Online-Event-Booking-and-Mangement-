const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  location: {
    type: String,
    required: true,
  },
  seats: {
    type: Number,
    required: true,
    default: 100, // Fixed at 100 seats
  },
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  image: {
    type: String, // URL or path to event image
    default: '',
  },
  seatLayout: {
    type: [[String]], // 2D array for seat layout, e.g., [['A1', 'A2'], ['B1', 'B2']]
    default: [],
  },
  bookedSeats: {
    type: [String], // Array of booked seat IDs
    default: [],
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Event', eventSchema);