const express = require('express');
const { processConciergeMessage } = require('../services/conciergeEngine');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/concierge/chat
// @desc    Intelligent conversational wedding concierge
router.post('/chat', optionalAuth, (req, res) => {
  try {
    const { message, context } = req.body;
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ success: false, message: 'Message string is required.' });
    }

    const response = processConciergeMessage(message, context || {});
    return res.json({
      success: true,
      sender: 'Heritage & Harmony Concierge',
      timestamp: new Date().toISOString(),
      ...response
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Concierge processing error.', error: err.message });
  }
});

module.exports = router;
