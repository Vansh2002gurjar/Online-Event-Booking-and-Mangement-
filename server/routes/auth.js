const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

console.log('🔄 Loading auth routes...');
let User;
try {
  User = require('../models/User');
  console.log('✅ User model loaded in auth routes');
} catch (error) {
  console.error('❌ Error loading User model:', error.message);
  // Continue without User model for now
}

const router = express.Router();

// Simple test route that doesn't depend on User model
router.get('/simple', (req, res) => {
  console.log('🧪 /simple endpoint called');
  res.json({ message: 'Simple auth route working' });
});

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = new User({
      name,
      email,
      password: hashedPassword,
      role: role || 'user',
    });

    await user.save();

    // Create token
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'secret', {
      expiresIn: '1d',
    });

    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if it's admin login (from environment variables)
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;
    const adminName = process.env.ADMIN_NAME;

    console.log('🔐 Login attempt for:', email);
    console.log('🔑 Admin credentials from env:', {
      email: adminEmail,
      password: adminPassword ? 'Set' : 'Not set',
      name: adminName
    });

    if (email === adminEmail && password === adminPassword) {
      console.log('👑 Admin login successful!');
      // Admin login successful
      const adminUser = {
        id: 'admin',
        name: adminName,
        email: adminEmail,
        role: 'admin'
      };

      // Create token for admin
      const token = jwt.sign({ id: adminUser.id, role: adminUser.role }, process.env.JWT_SECRET || 'secret', {
        expiresIn: '7d',
      });

      return res.json({ token, user: adminUser });
    }

    console.log('🔍 Checking regular user login...');

    // Regular user login
    if (!User) {
      return res.status(500).json({ message: 'Server configuration error' });
    }

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Create token
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET || 'secret', {
      expiresIn: '7d', // Extended to 7 days
    });

    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Test endpoint - simple synchronous route
router.get('/test', (req, res) => {
  console.log('🧪 /test endpoint called');
  res.json({ message: 'Auth routes are working' });
});

// Simple ping endpoint
router.get('/ping', (req, res) => {
  console.log('🏓 /ping endpoint called');
  res.json({ message: 'Auth routes ping successful' });
});

// Verify token endpoint
router.get('/me', async (req, res) => {
  console.log('🔍 /me endpoint called');
  console.log('🔑 Headers:', req.headers.authorization ? 'Present' : 'Missing');
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      console.log('❌ No token provided');
      return res.status(401).json({ message: 'No token provided' });
    }

    console.log('🔐 Verifying token...');
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    console.log('✅ Token verified, user ID:', decoded.id);

    // Check if it's admin user
    if (decoded.id === 'admin') {
      const adminUser = {
        id: 'admin',
        name: process.env.ADMIN_NAME,
        email: process.env.ADMIN_EMAIL,
        role: 'admin'
      };
      console.log('👑 Admin user authenticated');
      return res.json(adminUser);
    }

    // Regular user lookup
    if (!User) {
      console.log('❌ User model not available');
      return res.status(500).json({ message: 'Server configuration error' });
    }

    const user = await User.findById(decoded.id).select('-password');
    console.log('👤 User found:', user ? 'Yes' : 'No');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('❌ Token verification error:', error.message);
    res.status(401).json({ message: 'Invalid token' });
  }
});

module.exports = router;