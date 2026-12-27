const createModel = require('./createModel');

const destinationSchema = {
  name: { type: String, required: true },
  city: { type: String, required: true },
  state: { type: String, required: true },
  location: { type: String, required: true },
  description: { type: String, required: true },
  cost: { type: String, required: true }, // e.g. "₹75L – ₹2.5 Cr"
  costNumeric: { type: Number, default: 15000000 },
  capacity: { type: String, required: true }, // e.g. "200–600 Guests"
  image: { type: String, default: '' },
  highlights: [{ type: String }],
  bestSeason: { type: String, default: 'October to March' },
  culturalSuitability: { type: String, default: 'All Cross-Cultural Traditions' }
};

module.exports = createModel('Destination', destinationSchema);
