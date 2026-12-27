const express = require('express');
const Ritual = require('../models/Ritual');
const WeddingProfile = require('../models/WeddingProfile');
const { optionalAuth } = require('../middleware/auth');
const { runRitualIntelligence } = require('../services/aiEngines');

const router = express.Router();

// @route   GET /api/rituals
// @desc    Get all rituals with optional filter by culture or religion
router.get('/', async (req, res) => {
  try {
    const { culture, religion, phase } = req.query;
    const filter = {};
    if (culture) filter.culture = culture;
    if (religion) filter.religion = religion;
    if (phase) filter.phase = phase;

    const rituals = await Ritual.find(filter);
    return res.json({ success: true, count: rituals.length, rituals });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error retrieving rituals.', error: err.message });
  }
});

// @route   POST /api/rituals/select
// @desc    Select a ritual to be included in the user's wedding
router.post('/select', optionalAuth, async (req, res) => {
  try {
    const { ritualName } = req.body;
    if (!ritualName) {
      return res.status(400).json({ success: false, message: 'ritualName is required.' });
    }

    const userId = req.user ? req.user.id : 'demo_user_id';
    let profile = await WeddingProfile.findOne({ userId });
    if (!profile) {
      const all = await WeddingProfile.find();
      profile = all[0];
    }

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Wedding profile not found.' });
    }

    const selected = profile.selectedRituals || [];
    if (!selected.includes(ritualName)) {
      selected.push(ritualName);
    }

    await WeddingProfile.findByIdAndUpdate(profile._id, { selectedRituals: selected });

    return res.json({ success: true, message: `Ritual '${ritualName}' added to wedding plan.`, selectedRituals: selected });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error selecting ritual.', error: err.message });
  }
});

// @route   DELETE /api/rituals/select/:name
// @desc    Remove a ritual from user's wedding plan
router.delete('/select/:name', optionalAuth, async (req, res) => {
  try {
    const ritualName = decodeURIComponent(req.params.name);
    const userId = req.user ? req.user.id : 'demo_user_id';

    let profile = await WeddingProfile.findOne({ userId });
    if (!profile) {
      const all = await WeddingProfile.find();
      profile = all[0];
    }

    if (!profile) {
      return res.status(404).json({ success: false, message: 'Wedding profile not found.' });
    }

    let selected = profile.selectedRituals || [];
    selected = selected.filter(r => r !== ritualName);

    await WeddingProfile.findByIdAndUpdate(profile._id, { selectedRituals: selected });

    return res.json({ success: true, message: `Ritual '${ritualName}' removed from wedding plan.`, selectedRituals: selected });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error removing ritual.', error: err.message });
  }
});

// @route   POST /api/rituals/fusion-plan
// @desc    Generate combined intercultural ritual plan
router.post('/fusion-plan', async (req, res) => {
  try {
    const { partner1Community, partner2Community, selectedRituals } = req.body;
    const plan = runRitualIntelligence({
      partner1Community: partner1Community || 'Parsi',
      partner2Community: partner2Community || 'Punjabi',
      selectedRituals: selectedRituals || []
    });

    return res.json({ success: true, plan });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error generating fusion ritual plan.', error: err.message });
  }
});

module.exports = router;
