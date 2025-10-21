const express = require('express');
const { auth } = require('../middleware/auth');
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const uuid = require('uuid');

const router = express.Router();

// Get user's bookings
router.get('/', auth, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id }).populate('event');
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create booking
router.post('/', auth, async (req, res) => {
  try {
    const { eventId, seats } = req.body;

    // Check if event exists
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if seats are available
    const availableSeats = event.seatLayout.flat().filter(seat => !event.bookedSeats.includes(seat));
    const requestedSeatsAvailable = seats.every(seat => availableSeats.includes(seat));

    if (!requestedSeatsAvailable) {
      return res.status(400).json({ message: 'Some seats are not available' });
    }

    // Generate unique ticket ID
    const ticketId = uuid.v4();

    // Create booking
    const booking = new Booking({
      user: req.user.id,
      event: eventId,
      seats,
      ticketId,
    });

    await booking.save();

    // Update event's booked seats
    event.bookedSeats.push(...seats);
    await event.save();

    // Populate event details before sending response
    await booking.populate('event');

    res.status(201).json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get booking by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('event user');
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns the booking or is admin
    if (booking.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Cancel booking
router.put('/:id/cancel', auth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns the booking
    if (booking.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Update booking status
    booking.status = 'cancelled';
    await booking.save();

    // Free up seats in event
    const event = await Event.findById(booking.event);
    event.bookedSeats = event.bookedSeats.filter(seat => !booking.seats.includes(seat));
    await event.save();

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all bookings (admin)
router.get('/admin/all', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const bookings = await Booking.find().populate('event user');
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get bookings by event (organizer/admin)
router.get('/event/:eventId', auth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if user is organizer or admin
    if (event.organizer.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const bookings = await Booking.find({ event: req.params.eventId }).populate('user');
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;