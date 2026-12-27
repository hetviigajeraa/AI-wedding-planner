const express = require('express');
const Timeline = require('../models/Timeline');
const WeddingProfile = require('../models/WeddingProfile');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/timeline
// @desc    Get all scheduled timeline events
router.get('/', optionalAuth, async (req, res) => {
  try {
    const events = await Timeline.find();
    events.sort((a, b) => (a.order || 0) - (b.order || 0));
    return res.json({ success: true, count: events.length, timeline: events });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error retrieving timeline.', error: err.message });
  }
});

// @route   POST /api/timeline
// @desc    Create new timeline event
router.post('/', optionalAuth, async (req, res) => {
  try {
    const userId = req.user ? req.user.id : 'demo_user_id';
    const { title, day, date, startTime, endTime, venue, description, tradition, attire, status, order } = req.body;

    if (!title || !startTime || !endTime || !venue) {
      return res.status(400).json({ success: false, message: 'Title, startTime, endTime, and venue are required.' });
    }

    const event = await Timeline.create({
      userId,
      title: title.trim(),
      day: day || 'Day 1',
      date: date || '2026-11-20',
      startTime,
      endTime,
      venue,
      description: description || '',
      tradition: tradition || 'Joint',
      attire: attire || 'Royal Festive',
      status: status || 'Scheduled',
      order: order ? Number(order) : 1
    });

    return res.status(201).json({ success: true, message: 'Event scheduled successfully.', event });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error creating event.', error: err.message });
  }
});

// @route   PUT /api/timeline/:id
// @desc    Update timeline event
router.put('/:id', optionalAuth, async (req, res) => {
  try {
    const updated = await Timeline.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Timeline event not found.' });
    }
    return res.json({ success: true, message: 'Event updated successfully.', event: updated });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error updating event.', error: err.message });
  }
});

// @route   DELETE /api/timeline/:id
// @desc    Remove event from timeline
router.delete('/:id', optionalAuth, async (req, res) => {
  try {
    const removed = await Timeline.findByIdAndDelete(req.params.id);
    if (!removed) {
      return res.status(404).json({ success: false, message: 'Timeline event not found.' });
    }
    return res.json({ success: true, message: 'Event deleted successfully.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error deleting event.', error: err.message });
  }
});

// @route   POST /api/timeline/generate
// @desc    Automatically generate organized wedding itinerary based on wedding cultures
router.post('/generate', optionalAuth, async (req, res) => {
  try {
    const userId = req.user ? req.user.id : 'demo_user_id';
    const { partner1Community, partner2Community, weddingDate } = req.body;

    const c1 = partner1Community || 'Parsi';
    const c2 = partner2Community || 'Punjabi';
    const baseDate = weddingDate || '2026-11-20';

    const generatedEvents = [
      {
        userId,
        title: `${c1} × ${c2} Welcome Cocktail & Cultural Introductions`,
        day: 'Day 1',
        date: baseDate,
        startTime: '04:00 PM',
        endTime: '06:30 PM',
        venue: 'Palace Heritage Courtyard',
        description: 'Informal gathering with regional live appetizers and ice-breaker trivia celebrating both cultural traditions.',
        tradition: 'Joint Celebration',
        attire: 'Indo-Western Semi-Formal',
        status: 'Scheduled',
        order: 1
      },
      {
        userId,
        title: 'The Royal Sangeet & Folk Dance Extravaganza',
        day: 'Day 1',
        date: baseDate,
        startTime: '07:30 PM',
        endTime: '01:00 AM',
        venue: 'Grand Lakeside Amphitheatre',
        description: `Bespoke musical sets integrating ${c2} dhol rhythms with ${c1} melodies and theatrical family performances.`,
        tradition: 'Joint Celebration',
        attire: 'Glittering Couture & Bandhgalas',
        status: 'Scheduled',
        order: 2
      },
      {
        userId,
        title: `Sacred Morning ${c2} Ceremony`,
        day: 'Day 2',
        date: baseDate,
        startTime: '09:00 AM',
        endTime: '11:30 AM',
        venue: 'Morning Water Pavilion',
        description: `Complete sacred ritual protocol of the ${c2} heritage conducted with Vedic/hymnal chants.`,
        tradition: c2,
        attire: 'Heritage Pastel Silks',
        status: 'Scheduled',
        order: 3
      },
      {
        userId,
        title: 'Intercultural Royal Luncheon',
        day: 'Day 2',
        date: baseDate,
        startTime: '12:00 PM',
        endTime: '02:30 PM',
        venue: 'Mughal Gardens Promenade',
        description: 'Sit-down feast offering authentic dual-culture culinary spreads with separate pure-vegetarian kitchen lines.',
        tradition: 'Joint',
        attire: 'Casual Traditional',
        status: 'Scheduled',
        order: 4
      },
      {
        userId,
        title: `Sacred Twilight ${c1} Vows & Nuptial Blessing`,
        day: 'Day 2',
        date: baseDate,
        startTime: '04:30 PM',
        endTime: '06:30 PM',
        venue: 'Sunset Marble Gazebo',
        description: `Solemn ceremony observed according to ${c1} ancestral rites during the golden hour sunset.`,
        tradition: c1,
        attire: 'Ivory & Gold Regal Handlooms',
        status: 'Scheduled',
        order: 5
      },
      {
        userId,
        title: 'The Imperial Gala Banquet & Ball',
        day: 'Day 2',
        date: baseDate,
        startTime: '08:00 PM',
        endTime: '02:00 AM',
        venue: 'Grand Crystal Ballroom',
        description: 'Champagne toast, speeches by elders of both lineages, cake-cutting, and celebration with live international orchestra.',
        tradition: 'Joint',
        attire: 'Black Tie / Royal Zardozi',
        status: 'Scheduled',
        order: 6
      }
    ];

    // Clear old auto-generated events for user and save new ones
    await Timeline.deleteMany({ userId });
    const created = await Timeline.insertMany(generatedEvents);

    return res.json({
      success: true,
      message: `Generated comprehensive 2-day wedding itinerary for ${c1} × ${c2} celebration.`,
      timeline: created
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error generating timeline schedule.', error: err.message });
  }
});

module.exports = router;
