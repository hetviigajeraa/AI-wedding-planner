const createModel = require('./createModel');

const consultationSchema = {
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  traditions: { type: String, default: '' },
  weddingDate: { type: String },
  preferredDate: { type: String, required: true },
  preferredTimeSlot: { type: String, default: 'Evening (4 PM - 7 PM)' },
  consultationType: {
    type: String,
    enum: ['Virtual Concierge', 'Studio Atelier (Mumbai)', 'Studio Atelier (Delhi)'],
    default: 'Virtual Concierge'
  },
  notes: { type: String, default: '' },
  status: { type: String, enum: ['Requested', 'Confirmed', 'Completed', 'Rescheduled'], default: 'Requested' }
};

module.exports = createModel('Consultation', consultationSchema);
