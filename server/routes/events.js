const express = require('express');
const { auth, authorize } = require('../middleware/auth');
const Event = require('../models/Event');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '../uploads/images');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

// Get all events
router.get('/', async (req, res) => {
  try {
    const events = await Event.find({ status: 'approved' }).populate('organizer', 'name');
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get event by ID
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('organizer', 'name');
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create event (organizer only)
router.post('/', auth, authorize('organizer', 'admin'), async (req, res) => {
  try {
    console.log('🔄 Received event creation request');
    console.log('📦 Full req.body:', JSON.stringify(req.body, null, 2));
    const { title, description, date, location, seats, seatLayout, image } = req.body;
    console.log('🔍 Destructured values:');
    console.log('  - title:', title);
    console.log('  - description:', description);
    console.log('  - image:', image);
    console.log('  - image type:', typeof image);
    console.log('  - image length:', image ? image.length : 'N/A');

    console.log('🏗️ Creating new Event document...');
    const event = new Event({
      title,
      description,
      date,
      location,
      seats,
      seatLayout,
      image: image || '', // Ensure image is never undefined
      organizer: req.user.id,
    });

    console.log('💾 Attempting to save event to database...');
    const savedEvent = await event.save();
    console.log('✅ Event saved successfully!');
    console.log('📋 Saved event details:');
    console.log('  - ID:', savedEvent._id);
    console.log('  - Title:', savedEvent.title);
    console.log('  - Image URL:', savedEvent.image);
    console.log('  - Image field exists:', savedEvent.hasOwnProperty('image'));
    console.log('  - Image field value:', JSON.stringify(savedEvent.image));
    console.log('  - Organizer:', savedEvent.organizer);
    console.log('🔍 Full saved event data:', JSON.stringify(savedEvent.toObject(), null, 2));

    res.status(201).json(savedEvent);
  } catch (error) {
    console.error('Event creation error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update event (organizer or admin)
router.put('/:id', auth, authorize('organizer', 'admin'), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if user is the organizer or admin
    if (event.organizer.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updatedEvent = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedEvent);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete event (organizer or admin)
router.delete('/:id', auth, authorize('organizer', 'admin'), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if user is the organizer or admin
    if (event.organizer.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: 'Event deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Approve/Reject event (admin only)
router.put('/:id/status', auth, authorize('admin'), async (req, res) => {
  try {
    const { status } = req.body;
    const event = await Event.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Test upload endpoint (no auth required for testing)
router.post('/test-upload', upload.single('image'), async (req, res) => {
  try {
    console.log('Test upload request received');
    console.log('File info:', req.file);

    if (!req.file) {
      return res.status(400).json({ message: 'No image file provided' });
    }

    const imageUrl = `/api/images/${req.file.filename}`;
    console.log('Test upload successful:', imageUrl);

    res.json({
      message: 'Test upload successful',
      imageUrl,
      filename: req.file.filename,
      size: req.file.size,
      originalName: req.file.originalname
    });
  } catch (error) {
    console.error('Test upload error:', error);
    res.status(500).json({ message: 'Test upload failed', error: error.message });
  }
});

// Upload image
router.post('/upload/image', upload.single('image'), async (req, res) => {
  try {
    console.log('Upload request received');
    console.log('File info:', req.file);
    console.log('Body:', req.body);

    if (!req.file) {
      console.log('No file received');
      return res.status(400).json({ message: 'No image file provided' });
    }

    const imageUrl = `/api/images/${req.file.filename}`;
    console.log('Image uploaded successfully:', imageUrl);

    res.json({
      imageUrl,
      message: 'Image uploaded successfully',
      filename: req.file.filename,
      size: req.file.size
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ message: 'Failed to upload image', error: error.message });
  }
});

// Error handling middleware for multer
router.use('/upload/image', (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'File too large. Maximum size is 5MB.' });
    }
  }
  res.status(400).json({ message: error.message });
});

// Get events by organizer
router.get('/organizer/:id', auth, async (req, res) => {
  try {
    const events = await Event.find({ organizer: req.params.id });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all events (admin)
router.get('/admin/all', auth, authorize('admin'), async (req, res) => {
  try {
    const events = await Event.find().populate('organizer', 'name');
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;