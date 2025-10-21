const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');
const User = require('../models/User');
const Event = require('../models/Event');
const Booking = require('../models/Booking');

// Import the server module to ensure proper setup
require('../server');

describe('Booking Routes', () => {
  let token;
  let user;
  let event;
  let mongoServer;

  beforeAll(async () => {
    // Increase timeout for MongoDB Memory Server startup
    jest.setTimeout(30000);

    // Use memory database for testing to avoid conflicts
    const { MongoMemoryServer } = require('mongodb-memory-server');
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();

    // Use the in-memory database
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
  }, 30000);

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Event.deleteMany({});
    await Booking.deleteMany({});

    // Create test user
    user = await User.create({
      name: 'Test User',
      email: 'test@example.com',
      password: 'hashedpassword',
    });

    // Create test event
    event = await Event.create({
      title: 'Test Event',
      description: 'Test Description',
      date: new Date(),
      location: 'Test Location',
      seats: 100,
      organizer: user._id,
      seatLayout: [['A1', 'A2'], ['B1', 'B2']],
      status: 'approved',
    });

    // Generate token
    const jwt = require('jsonwebtoken');
    token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'secret');
  });

  describe('POST /api/bookings', () => {
    it('should create a booking', async () => {
      const res = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${token}`)
        .send({
          eventId: event._id,
          seats: ['A1'],
        });

      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty('ticketId');
      expect(res.body.seats).toEqual(['A1']);
    });

    it('should not book already booked seats', async () => {
      // First booking
      await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${token}`)
        .send({
          eventId: event._id,
          seats: ['A1'],
        });

      // Second booking for same seat
      const res = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${token}`)
        .send({
          eventId: event._id,
          seats: ['A1'],
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.message).toBe('Some seats are not available');
    });
  });

  describe('GET /api/bookings', () => {
    it('should get user bookings', async () => {
      // Create a booking first
      await Booking.create({
        user: user._id,
        event: event._id,
        seats: ['A1'],
        ticketId: 'test-ticket',
      });

      const res = await request(app)
        .get('/api/bookings')
        .set('Authorization', `Bearer ${token}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].seats).toEqual(['A1']);
    });
  });
});