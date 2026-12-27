const express = require('express');
const Guest = require('../models/Guest');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/guests
// @desc    Get all guests with optional filtering
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { side, rsvp, meal, search } = req.query;
    let guests = await Guest.find();

    if (side) {
      guests = guests.filter(g => g.side.toLowerCase() === side.toLowerCase());
    }
    if (rsvp) {
      guests = guests.filter(g => g.rsvp.toLowerCase() === rsvp.toLowerCase());
    }
    if (meal) {
      guests = guests.filter(g => g.mealPreference.toLowerCase() === meal.toLowerCase());
    }
    if (search) {
      const q = search.toLowerCase();
      guests = guests.filter(g => g.name.toLowerCase().includes(q) || (g.email && g.email.toLowerCase().includes(q)));
    }

    return res.json({ success: true, count: guests.length, guests });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error fetching guests.', error: err.message });
  }
});

// @route   GET /api/guests/stats
// @desc    Get comprehensive guest RSVP and dietary statistics
router.get('/stats', async (req, res) => {
  try {
    const guests = await Guest.find();
    const total = guests.length;

    const rsvpStats = { Attending: 0, Declined: 0, Pending: 0 };
    const sideStats = { 'Bride Side': 0, 'Groom Side': 0, Joint: 0 };
    const mealStats = { Vegetarian: 0, 'Non-Veg': 0, Jain: 0, Vegan: 0, Halal: 0 };
    let totalHeadcount = 0;

    guests.forEach(g => {
      if (rsvpStats[g.rsvp] !== undefined) rsvpStats[g.rsvp]++;
      if (sideStats[g.side] !== undefined) sideStats[g.side]++;
      if (mealStats[g.mealPreference] !== undefined) mealStats[g.mealPreference]++;

      const plus = g.plusOnes || 0;
      totalHeadcount += 1 + plus;
    });

    return res.json({
      success: true,
      stats: {
        totalInvitations: total,
        estimatedHeadcount: totalHeadcount,
        rsvp: rsvpStats,
        sideBreakdown: sideStats,
        dietaryBreakdown: mealStats
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error calculating guest stats.', error: err.message });
  }
});

// @route   POST /api/guests
// @desc    Add new guest to ledger
router.post('/', optionalAuth, async (req, res) => {
  try {
    const userId = req.user ? req.user.id : 'demo_user_id';
    const { name, side, rsvp, mealPreference, accommodation, email, phone, plusOnes, tableNumber } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: 'Guest name is required.' });
    }

    const guest = await Guest.create({
      userId,
      name: name.trim(),
      side: side || 'Joint',
      rsvp: rsvp || 'Pending',
      mealPreference: mealPreference || 'Vegetarian',
      accommodation: accommodation || 'Not Required',
      email: email || '',
      phone: phone || '',
      plusOnes: plusOnes ? Number(plusOnes) : 0,
      tableNumber: tableNumber || 'Table 1'
    });

    return res.status(201).json({ success: true, message: 'Guest added successfully.', guest });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error adding guest.', error: err.message });
  }
});

// @route   PUT /api/guests/:id
// @desc    Update guest record
router.put('/:id', optionalAuth, async (req, res) => {
  try {
    const updated = await Guest.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Guest not found.' });
    }
    return res.json({ success: true, message: 'Guest updated successfully.', guest: updated });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error updating guest.', error: err.message });
  }
});

// @route   DELETE /api/guests/:id
// @desc    Remove guest from ledger
router.delete('/:id', optionalAuth, async (req, res) => {
  try {
    const removed = await Guest.findByIdAndDelete(req.params.id);
    if (!removed) {
      return res.status(404).json({ success: false, message: 'Guest not found.' });
    }
    return res.json({ success: true, message: 'Guest removed successfully.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error deleting guest.', error: err.message });
  }
});

// @route   POST /api/guests/rsvp
// @desc    Public RSVP search or status confirmation
router.post('/rsvp', async (req, res) => {
  try {
    const { name, rsvpStatus, mealPreference } = req.body;
    if (!name) {
      return res.status(400).json({ success: false, message: 'Please provide a guest name.' });
    }

    const all = await Guest.find();
    const guest = all.find(g => g.name.toLowerCase().includes(name.toLowerCase().trim()));

    if (!guest) {
      return res.status(404).json({
        success: false,
        message: `No invitation found matching '${name}'. Please verify the name on your card or contact the wedding concierge.`
      });
    }

    // If an update is submitted
    if (rsvpStatus) {
      const updateData = { rsvp: rsvpStatus };
      if (mealPreference) updateData.mealPreference = mealPreference;
      const updated = await Guest.findByIdAndUpdate(guest._id, updateData, { new: true });
      return res.json({
        success: true,
        message: 'RSVP confirmed successfully. We look forward to celebrating with you!',
        guest: updated
      });
    }

    // Lookup return
    return res.json({
      success: true,
      guest: {
        id: guest._id,
        name: guest.name,
        side: guest.side,
        status: guest.rsvp,
        mealPreference: guest.mealPreference,
        tableNumber: guest.tableNumber,
        accommodation: guest.accommodation
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error processing RSVP.', error: err.message });
  }
});

module.exports = router;
