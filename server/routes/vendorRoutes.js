const express = require('express');
const Vendor = require('../models/Vendor');
const { auth } = require('../middleware/auth');
const admin = require('../middleware/admin');
const { runSmartVendorIntelligence } = require('../services/aiEngines');

const router = express.Router();

// @route   GET /api/vendors
// @desc    Get vendors with filtering by category, location, rating
router.get('/', async (req, res) => {
  try {
    const { category, location, minRating, search } = req.query;
    let vendors = await Vendor.find();

    if (category) {
      vendors = vendors.filter(v => v.category.toLowerCase() === category.toLowerCase());
    }
    if (location) {
      vendors = vendors.filter(v => v.location.toLowerCase().includes(location.toLowerCase()));
    }
    if (minRating) {
      vendors = vendors.filter(v => v.rating >= parseFloat(minRating));
    }
    if (search) {
      const q = search.toLowerCase();
      vendors = vendors.filter(v =>
        v.name.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q) ||
        v.location.toLowerCase().includes(q)
      );
    }

    return res.json({ success: true, count: vendors.length, vendors });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error retrieving vendors.', error: err.message });
  }
});

// @route   GET /api/vendors/recommendations
// @desc    Smart AI recommendations based on cultures & budget
router.get('/recommendations', async (req, res) => {
  try {
    const { culture1, culture2, budget } = req.query;
    const allVendors = await Vendor.find();

    const targetCultures = [culture1 || 'Punjabi', culture2 || 'Tamil'];
    const targetBudget = budget ? parseInt(budget) : 15000000;

    const recommendations = runSmartVendorIntelligence({
      vendors: allVendors,
      targetCultures,
      budget: targetBudget
    });

    return res.json({ success: true, recommendations });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error generating vendor recommendations.', error: err.message });
  }
});

// @route   GET /api/vendors/:id
// @desc    Get single vendor by ID
router.get('/:id', async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) {
      return res.status(404).json({ success: false, message: 'Vendor not found.' });
    }
    return res.json({ success: true, vendor });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error fetching vendor.', error: err.message });
  }
});

// @route   POST /api/vendors
// @desc    Create new vendor (Admin or User)
router.post('/', auth, async (req, res) => {
  try {
    const { name, category, price, location, description } = req.body;
    if (!name || !category || !price || !location || !description) {
      return res.status(400).json({ success: false, message: 'Missing required vendor fields.' });
    }

    const vendor = await Vendor.create(req.body);
    return res.status(201).json({ success: true, message: 'Vendor created successfully.', vendor });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error creating vendor.', error: err.message });
  }
});

// @route   PUT /api/vendors/:id
// @desc    Update vendor
router.put('/:id', auth, async (req, res) => {
  try {
    const updated = await Vendor.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Vendor not found.' });
    }
    return res.json({ success: true, message: 'Vendor updated successfully.', vendor: updated });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error updating vendor.', error: err.message });
  }
});

// @route   DELETE /api/vendors/:id
// @desc    Delete vendor
router.delete('/:id', auth, admin, async (req, res) => {
  try {
    const removed = await Vendor.findByIdAndDelete(req.params.id);
    if (!removed) {
      return res.status(404).json({ success: false, message: 'Vendor not found.' });
    }
    return res.json({ success: true, message: 'Vendor deleted successfully.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error deleting vendor.', error: err.message });
  }
});

module.exports = router;
