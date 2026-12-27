const createModel = require('./createModel');

const enquirySchema = {
  name: { type: String, required: true },
  email: { type: String, required: true },
  tradition: { type: String, default: '' },
  message: { type: String, required: true },
  status: { type: String, enum: ['New', 'Contacted', 'Archived'], default: 'New' }
};

module.exports = createModel('Enquiry', enquirySchema);
