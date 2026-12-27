const createModel = require('./createModel');

const ritualSchema = {
  name: { type: String, required: true },
  religion: { type: String, required: true },
  culture: { type: String, required: true },
  phase: { type: String, enum: ['Pre-Wedding', 'Main Ceremony', 'Post-Wedding'], default: 'Main Ceremony' },
  description: { type: String, required: true },
  significance: { type: String, default: '' },
  duration: { type: String, default: '1 hour' },
  auspiciousTime: { type: String, default: 'Morning' },
  itemsNeeded: [{ type: String }],
  isCore: { type: Boolean, default: true }
};

module.exports = createModel('Ritual', ritualSchema);
