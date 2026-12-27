const express = require('express');
const WeddingProfile = require('../models/WeddingProfile');
const { optionalAuth, auth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/wedding/profile
// @desc    Get wedding profile for user or active demo profile
router.get('/profile', optionalAuth, async (req, res) => {
  try {
    const userId = req.user ? req.user.id : null;
    let profile = null;

    if (userId) {
      profile = await WeddingProfile.findOne({ userId });
    }

    if (!profile) {
      // Return first existing profile as demo context
      const all = await WeddingProfile.find();
      profile = all[0] || null;
    }

    if (!profile) {
      return res.status(404).json({ success: false, message: 'No wedding profile found.' });
    }

    return res.json({ success: true, profile });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error retrieving wedding profile.', error: err.message });
  }
});

// @route   POST /api/wedding/profile
// @desc    Create or update wedding profile
router.post('/profile', optionalAuth, async (req, res) => {
  try {
    const userId = req.user ? req.user.id : 'demo_user_id';
    const data = req.body;

    let profile = await WeddingProfile.findOne({ userId });

    if (profile) {
      const updated = await WeddingProfile.findByIdAndUpdate(profile._id, { ...data, userId }, { new: true });
      return res.json({ success: true, message: 'Wedding profile updated.', profile: updated });
    } else {
      const created = await WeddingProfile.create({ ...data, userId });
      return res.status(201).json({ success: true, message: 'Wedding profile created.', profile: created });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error saving wedding profile.', error: err.message });
  }
});

// @route   PUT /api/wedding/profile
// @desc    Update specific fields of wedding profile
router.put('/profile', optionalAuth, async (req, res) => {
  try {
    const userId = req.user ? req.user.id : 'demo_user_id';
    let profile = await WeddingProfile.findOne({ userId });

    if (!profile) {
      const all = await WeddingProfile.find();
      profile = all[0];
    }

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile not found to update.' });
    }

    const updated = await WeddingProfile.findByIdAndUpdate(profile._id, req.body, { new: true });
    return res.json({ success: true, message: 'Profile updated successfully.', profile: updated });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error updating profile.', error: err.message });
  }
});

// @route   DELETE /api/wedding/profile
// @desc    Delete wedding profile
router.delete('/profile', auth, async (req, res) => {
  try {
    const profile = await WeddingProfile.findOne({ userId: req.user.id });
    if (profile) {
      await WeddingProfile.findByIdAndDelete(profile._id);
    }
    return res.json({ success: true, message: 'Wedding profile removed.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error deleting profile.', error: err.message });
  }
});

module.exports = router;
