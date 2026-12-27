const createModel = require('./createModel');

const timelineEventSchema = {
  userId: { type: String, required: true },
  title: { type: String, required: true },
  day: { type: String, default: 'Day 1' },
  date: { type: String, default: '2026-11-20' },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  venue: { type: String, required: true },
  description: { type: String, default: '' },
  tradition: { type: String, default: 'Cross-Cultural Joint' },
  attire: { type: String, default: 'Royal Festive' },
  status: { type: String, enum: ['Scheduled', 'In Progress', 'Completed'], default: 'Scheduled' },
  order: { type: Number, default: 1 }
};

module.exports = createModel('TimelineEvent', timelineEventSchema);
