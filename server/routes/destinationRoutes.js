const express = require('express');
const Destination = require('../models/Destination');
const { auth } = require('../middleware/auth');
const admin = require('../middleware/admin');

const router = express.Router();

// @route   GET /api/destinations
// @desc    Get all destinations with optional search
router.get('/', async (req, res) => {
  try {
    const { city, state, search } = req.query;
    let destinations = await Destination.find();

    if (city) {
      destinations = destinations.filter(d => d.city.toLowerCase() === city.toLowerCase());
    }
    if (state) {
      destinations = destinations.filter(d => d.state.toLowerCase() === state.toLowerCase());
    }
    if (search) {
      const q = search.toLowerCase();
      destinations = destinations.filter(d =>
        d.name.toLowerCase().includes(q) ||
        d.location.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q)
      );
    }

    return res.json({ success: true, count: destinations.length, destinations });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error retrieving destinations.', error: err.message });
  }
});

// @route   GET /api/destinations/:id
// @desc    Get single destination details
router.get('/:id', async (req, res) => {
  try {
    const destination = await Destination.findById(req.params.id);
    if (!destination) {
      return res.status(404).json({ success: false, message: 'Destination not found.' });
    }
    return res.json({ success: true, destination });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error fetching destination.', error: err.message });
  }
});

// @route   POST /api/destinations
// @desc    Create new destination (Admin)
router.post('/', auth, admin, async (req, res) => {
  try {
    const { name, location, description, cost, capacity } = req.body;
    if (!name || !location || !description || !cost || !capacity) {
      return res.status(400).json({ success: false, message: 'Missing required destination fields.' });
    }

    const destination = await Destination.create(req.body);
    return res.status(201).json({ success: true, message: 'Destination created.', destination });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error creating destination.', error: err.message });
  }
});

// @route   PUT /api/destinations/:id
// @desc    Update destination (Admin)
router.put('/:id', auth, admin, async (req, res) => {
  try {
    const updated = await Destination.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Destination not found.' });
    }
    return res.json({ success: true, message: 'Destination updated.', destination: updated });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error updating destination.', error: err.message });
  }
});

// @route   DELETE /api/destinations/:id
// @desc    Delete destination (Admin)
router.delete('/:id', auth, admin, async (req, res) => {
  try {
    const removed = await Destination.findByIdAndDelete(req.params.id);
    if (!removed) {
      return res.status(404).json({ success: false, message: 'Destination not found.' });
    }
    return res.json({ success: true, message: 'Destination deleted.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error deleting destination.', error: err.message });
  }
});

module.exports = router;
