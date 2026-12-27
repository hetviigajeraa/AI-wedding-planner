const createModel = require('./createModel');

const guestSchema = {
  userId: { type: String, required: true },
  name: { type: String, required: true },
  email: { type: String },
  phone: { type: String },
  side: { type: String, enum: ['Bride Side', 'Groom Side', 'Joint'], default: 'Joint' },
  rsvp: { type: String, enum: ['Attending', 'Declined', 'Pending'], default: 'Pending' },
  mealPreference: {
    type: String,
    enum: ['Vegetarian', 'Non-Veg', 'Jain', 'Vegan', 'Halal'],
    default: 'Vegetarian'
  },
  accommodation: {
    type: String,
    enum: ['Required', 'Not Required', 'Arranged'],
    default: 'Not Required'
  },
  plusOnes: { type: Number, default: 0 },
  tableNumber: { type: String, default: 'Table 1' },
  relationship: { type: String, default: 'Friend & Family' },
  notes: { type: String, default: '' }
};

module.exports = createModel('Guest', guestSchema);
