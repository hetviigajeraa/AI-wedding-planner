const express = require('express');
const WeddingProfile = require('../models/WeddingProfile');
const Vendor = require('../models/Vendor');
const Guest = require('../models/Guest');
const Budget = require('../models/Budget');
const Timeline = require('../models/Timeline');
const { optionalAuth } = require('../middleware/auth');
const {
  runCulturalFusionEngine,
  runRitualIntelligence,
  runFamilyHarmony,
  runSmartVendorIntelligence,
  runBudgetTimelineOptimizer,
  runDigitalWeddingTwin
} = require('../services/aiEngines');

const router = express.Router();

// Helper to fetch wedding context
async function getContext(userId) {
  let profile = null;
  if (userId) {
    profile = await WeddingProfile.findOne({ userId });
  }
  if (!profile) {
    const all = await WeddingProfile.find();
    profile = all[0] || {};
  }
  return profile;
}

// 1. @route POST /api/ai/cultural-fusion-engine
router.post('/cultural-fusion-engine', optionalAuth, async (req, res) => {
  try {
    const profile = await getContext(req.user?.id);
    const { partner1, partner2, budget, guestCount, venueType } = req.body;

    const p1 = partner1 || {
      name: profile.partner1Name || 'Aria',
      religion: profile.partner1Religion || 'Parsi',
      community: profile.partner1Community || 'Parsi'
    };
    const p2 = partner2 || {
      name: profile.partner2Name || 'Kabir',
      religion: profile.partner2Religion || 'Sikh',
      community: profile.partner2Community || 'Punjabi'
    };

    const result = runCulturalFusionEngine({
      partner1: p1,
      partner2: p2,
      budget: budget || profile.budget || '₹1.5 Cr',
      guestCount: guestCount || profile.guestCount || '350',
      venueType: venueType || profile.venueType || 'Heritage Palace'
    });

    return res.json({ success: true, result });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'AI Fusion Engine failed.', error: err.message });
  }
});

// 2. @route POST /api/ai/ritual-intelligence
router.post('/ritual-intelligence', optionalAuth, async (req, res) => {
  try {
    const profile = await getContext(req.user?.id);
    const { partner1Community, partner2Community, selectedRituals } = req.body;

    const result = runRitualIntelligence({
      partner1Community: partner1Community || profile.partner1Community || 'Parsi',
      partner2Community: partner2Community || profile.partner2Community || 'Punjabi',
      selectedRituals: selectedRituals || profile.selectedRituals || []
    });

    return res.json({ success: true, result });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'AI Ritual Intelligence failed.', error: err.message });
  }
});

// 3. @route POST /api/ai/family-harmony
router.post('/family-harmony', optionalAuth, async (req, res) => {
  try {
    const profile = await getContext(req.user?.id);
    const guests = await Guest.find();
    const { partner1, partner2, guestStats } = req.body || {};

    const p1 = {
      name: partner1?.name || profile.partner1Name || 'Aria',
      community: partner1?.community || profile.partner1Community || 'Parsi'
    };
    const p2 = {
      name: partner2?.name || profile.partner2Name || 'Kabir',
      community: partner2?.community || profile.partner2Community || 'Punjabi'
    };
    const stats = guestStats || { count: guests.length || 350 };

    const result = runFamilyHarmony({
      partner1: p1,
      partner2: p2,
      guestStats: stats
    });

    return res.json({ success: true, result });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'AI Family Harmony failed.', error: err.message });
  }
});

// 4. @route POST /api/ai/smart-vendor-intelligence
router.post('/smart-vendor-intelligence', optionalAuth, async (req, res) => {
  try {
    const profile = await getContext(req.user?.id);
    const vendors = await Vendor.find();
    const { targetCultures, budget } = req.body || {};

    const result = runSmartVendorIntelligence({
      vendors,
      targetCultures: targetCultures || [profile.partner1Community || 'Parsi', profile.partner2Community || 'Punjabi'],
      budget: Number(budget) || 15000000
    });

    return res.json({ success: true, result });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'AI Vendor Intelligence failed.', error: err.message });
  }
});

// 5. @route POST /api/ai/budget-timeline-optimizer
router.post('/budget-timeline-optimizer', optionalAuth, async (req, res) => {
  try {
    const profile = await getContext(req.user?.id);
    const budgets = await Budget.find();
    const activeBudget = budgets[0] || { totalBudget: 15000000, expenses: [] };
    const { totalBudget, currentExpenses, guestCount } = req.body || {};

    const result = runBudgetTimelineOptimizer({
      totalBudget: Number(totalBudget) || activeBudget.totalBudget || 15000000,
      currentExpenses: currentExpenses || activeBudget.expenses || [],
      guestCount: Number(guestCount) || Number(profile.guestCount) || 350
    });

    return res.json({ success: true, result });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'AI Budget & Timeline Optimizer failed.', error: err.message });
  }
});

// 6. @route POST /api/ai/digital-wedding-twin
router.post('/digital-wedding-twin', optionalAuth, async (req, res) => {
  try {
    const profile = await getContext(req.user?.id);
    const timelineEvents = await Timeline.find();
    const guests = await Guest.find();
    const { weddingProfile, timelineEvents: reqTimeline, guests: reqGuests } = req.body || {};

    const result = runDigitalWeddingTwin({
      weddingProfile: weddingProfile || profile || {},
      timelineEvents: (reqTimeline && reqTimeline.length > 0) ? reqTimeline : timelineEvents,
      guests: (reqGuests && reqGuests.length > 0) ? reqGuests : guests
    });

    return res.json({ success: true, result });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'AI Digital Wedding Twin failed.', error: err.message });
  }
});

module.exports = router;
