const express = require('express');
const Enquiry = require('../models/Enquiry');
const Consultation = require('../models/Consultation');
const { auth } = require('../middleware/auth');
const admin = require('../middleware/admin');

const router = express.Router();

// ── Contact Enquiries ──

// @route   POST /api/enquiries
// @desc    Submit new contact inquiry
router.post('/', async (req, res) => {
  try {
    const { name, email, tradition, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and message.' });
    }

    const enquiry = await Enquiry.create({
      name: name.trim(),
      email: email.trim(),
      tradition: tradition || '',
      message: message.trim(),
      status: 'New'
    });

    return res.status(201).json({
      success: true,
      message: 'Inquiry received. Our private atelier concierge will reach out within 24 hours.',
      enquiry
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error submitting enquiry.', error: err.message });
  }
});

// @route   GET /api/enquiries
// @desc    Get all inquiries (Admin)
router.get('/', auth, admin, async (req, res) => {
  try {
    const enquiries = await Enquiry.find();
    return res.json({ success: true, count: enquiries.length, enquiries });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error retrieving enquiries.', error: err.message });
  }
});

// ── Consultations ──

// @route   POST /api/consultations
// @desc    Book a private consultation session
router.post('/consultations', async (req, res) => {
  try {
    const { name, email, phone, traditions, weddingDate, preferredDate, preferredTimeSlot, consultationType, notes } = req.body;

    if (!name || !email || !phone || !preferredDate) {
      return res.status(400).json({ success: false, message: 'Name, email, phone, and preferredDate are required.' });
    }

    const consultation = await Consultation.create({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      traditions: traditions || '',
      weddingDate: weddingDate || '',
      preferredDate,
      preferredTimeSlot: preferredTimeSlot || 'Evening (4 PM - 7 PM)',
      consultationType: consultationType || 'Virtual Concierge',
      notes: notes || '',
      status: 'Requested'
    });

    return res.status(201).json({
      success: true,
      message: 'Consultation appointment requested. We have dispatched a confirmation calendar invitation.',
      consultation
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error booking consultation.', error: err.message });
  }
});

// @route   GET /api/consultations
// @desc    Get all consultation bookings (Admin)
router.get('/consultations', auth, admin, async (req, res) => {
  try {
    const consultations = await Consultation.find();
    return res.json({ success: true, count: consultations.length, consultations });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error retrieving consultations.', error: err.message });
  }
});

module.exports = router;
