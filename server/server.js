const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');

require('dotenv').config();

console.log('🔧 Server starting up...');
console.log('📋 Environment variables:');
console.log('   ADMIN_EMAIL:', process.env.ADMIN_EMAIL);
console.log('   ADMIN_PASSWORD:', process.env.ADMIN_PASSWORD ? 'Set' : 'Not set');
console.log('   ADMIN_NAME:', process.env.ADMIN_NAME);
console.log('   JWT_SECRET:', process.env.JWT_SECRET ? 'Set' : 'Not set');
console.log('   MONGODB_URI:', process.env.MONGODB_URI);
console.log('   PORT:', process.env.PORT);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from uploads directory
app.use('/api/images', express.static(path.join(__dirname, 'uploads/images')));

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/eventbooking')
.then(() => console.log('MongoDB connected'))
.catch(err => console.log(err));

app.get('/debug/routes', (req, res) => {
  console.log('🛠️ Debug routes endpoint called');
  res.json({
    message: 'Routes debug endpoint',
    registeredRoutes: [
      'GET /api/auth/*',
      'GET /api/events/*',
      'POST /api/events/*',
      'GET /api/bookings/*',
      'POST /api/bookings/*',
      'GET /api/images/*',
      'GET /debug/routes',
      'GET /test'
    ]
  });
});

// Routes
const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/events');
const bookingRoutes = require('./routes/bookings');

console.log('🔗 Registering routes...');
app.use('/api/auth', authRoutes);
console.log('✅ Auth routes registered at /api/auth');
app.use('/api/events', eventRoutes);
console.log('✅ Event routes registered at /api/events');
app.use('/api/bookings', bookingRoutes);
console.log('✅ Booking routes registered at /api/bookings');

// Routes
// const authRoutes = require('./routes/auth');
// const eventRoutes = require('./routes/events');
// const bookingRoutes = require('./routes/bookings');

console.log('🔗 Registering routes...');
app.use('/api/auth', authRoutes);
console.log('✅ Auth routes registered at /api/auth');
app.use('/api/events', eventRoutes);
console.log('✅ Event routes registered at /api/events');
app.use('/api/bookings', bookingRoutes);
console.log('✅ Booking routes registered at /api/bookings');

// Simple test route
app.get('/test', (req, res) => {
  console.log('🧪 Simple test route called');
  res.json({ message: 'Server is working' });
});

// Move routes registration before debug routes

app.get('/', (req, res) => {
  res.send('Event Booking API');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});