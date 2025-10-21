const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
  },
  seats: {
    type: [String], // Array of selected seat IDs
    required: true,
  },
  ticketId: {
    type: String,
    required: true,
    unique: true,
  },
  status: {
    type: String,
    enum: ['confirmed', 'cancelled'],
    default: 'confirmed',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Booking', bookingSchema);