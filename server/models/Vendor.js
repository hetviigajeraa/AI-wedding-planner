const createModel = require('./createModel');

const vendorSchema = {
  name: { type: String, required: true },
  category: {
    type: String,
    enum: ['Venue', 'Catering', 'Photography', 'Decoration', 'Makeup', 'Mehendi', 'Music', 'Wedding planner'],
    required: true
  },
  price: { type: String, required: true },
  priceNumeric: { type: Number, default: 250000 },
  rating: { type: Number, default: 4.9 },
  reviewsCount: { type: Number, default: 42 },
  location: { type: String, required: true },
  description: { type: String, required: true },
  image: { type: String, default: '' },
  crossCulturalExpertise: { type: Number, default: 9 }, // Scale 1-10
  specialties: [{ type: String }],
  contactEmail: { type: String },
  contactPhone: { type: String },
  isFeatured: { type: Boolean, default: false }
};

module.exports = createModel('Vendor', vendorSchema);
