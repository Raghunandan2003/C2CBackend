require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

// ── CORS CONFIGURATION (Allows all origins to prevent deployment CORS / "Failed to fetch" errors)
app.use(cors());

// ── MIDDLEWARE ──
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// ── MONGOOSE DATABASE CONNECTION ──
console.log('Connecting to MongoDB Atlas Cluster...');
mongoose.connect(MONGODB_URI)
  .then(() => console.log('✓ Successfully connected to MongoDB Atlas!'))
  .catch((err) => {
    console.error('❌ MongoDB Atlas connection error:', err.message);
    process.exit(1);
  });

// ── MONGOOSE SCHEMA & MODEL ──
const EnrollmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email address is required'],
    lowercase: true,
    trim: true
  },
  course: {
    type: String,
    required: [true, 'Course interest is required'],
    trim: true
  },
  message: {
    type: String,
    trim: true,
    default: ''
  }
}, {
  timestamps: true // Auto adds createdAt and updatedAt
});

const Enrollment = mongoose.model('Enrollment', EnrollmentSchema);

// ── ROUTING ENDPOINTS ──

// Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'C2C Nexora API is fully active.' });
});

// POST: Add new student enrollment
app.post('/api/enroll', async (req, res) => {
  try {
    const { name, phone, email, course, message } = req.body;

    // Simple validation check
    if (!name || !phone || !email || !course) {
      return res.status(400).json({
        success: false,
        error: 'Please fill in all required fields (Name, Phone, Email, Course).'
      });
    }

    const newEnrollment = new Enrollment({
      name,
      phone,
      email,
      course,
      message: message || ''
    });

    const savedRecord = await newEnrollment.save();
    console.log(`✓ New Enrollment Saved: ${savedRecord.name} (${savedRecord.course})`);

    res.status(201).json({
      success: true,
      message: 'Enrollment successfully saved to database.',
      data: savedRecord
    });
  } catch (err) {
    console.error('Error saving enrollment:', err.message);
    res.status(500).json({
      success: false,
      error: 'Server error saving enrollment details.'
    });
  }
});

// GET: Retrieve all enrollments (sorted by newest first)
app.get('/api/enrollments', async (req, res) => {
  try {
    const enrollments = await Enrollment.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: enrollments.length,
      data: enrollments
    });
  } catch (err) {
    console.error('Error fetching enrollments:', err.message);
    res.status(500).json({
      success: false,
      error: 'Server error fetching enrollment records.'
    });
  }
});

// Start Web Server
app.listen(PORT, () => {
  console.log(`➜ Express Server is running on port ${PORT}`);
  console.log(`➜ API health checks: http://localhost:${PORT}/api/health`);
});
