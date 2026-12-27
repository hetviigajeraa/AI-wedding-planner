const createModel = require('./createModel');

const weddingProfileSchema = {
  userId: { type: String, required: true },
  partner1Name: { type: String, required: true, default: 'Partner 1' },
  partner2Name: { type: String, required: true, default: 'Partner 2' },
  partner1Religion: { type: String, required: true, default: 'Hindu' },
  partner1Community: { type: String, required: true, default: 'Punjabi' },
  partner2Religion: { type: String, required: true, default: 'Hindu' },
  partner2Community: { type: String, required: true, default: 'Tamil' },
  weddingDate: { type: String, default: '2026-11-20' },
  city: { type: String, default: 'Udaipur' },
  state: { type: String, default: 'Rajasthan' },
  venueType: { type: String, default: 'Heritage Palace' },
  weddingType: { type: String, enum: ['Traditional', 'Fusion', 'Cross-Cultural'], default: 'Fusion' },
  budget: { type: String, default: '₹1–3 Cr (Luxury)' },
  guestCount: { type: String, default: '250–500' },
  preferences: {
    colorPalette: { type: String, default: 'Crimson, Gold, Ivory' },
    floralStyle: { type: String, default: 'Marigold, Mogra, Lotus' },
    vibe: { type: String, default: 'Regal Palace Heritage' },
    notes: { type: String, default: '' }
  },
  selectedRituals: [{ type: String }],
  curatedPlan: { type: Object }
};

module.exports = createModel('WeddingProfile', weddingProfileSchema);
