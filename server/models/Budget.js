const createModel = require('./createModel');

const expenseItemSchema = {
  id: { type: String, required: true },
  title: { type: String, required: true },
  category: {
    type: String,
    enum: ['Venue', 'Catering', 'Decoration', 'Photography', 'Outfits & Jewellery', 'Entertainment', 'Rituals', 'Logistics', 'Miscellaneous'],
    default: 'Venue'
  },
  plannedAmount: { type: Number, required: true },
  actualAmount: { type: Number, default: 0 },
  paid: { type: Boolean, default: false },
  notes: { type: String, default: '' },
  dueDate: { type: String }
};

const budgetSchema = {
  userId: { type: String, required: true },
  totalBudget: { type: Number, default: 15000000 }, // Default 1.5 Crore
  currency: { type: String, default: 'INR' },
  expenses: [expenseItemSchema]
};

module.exports = createModel('Budget', budgetSchema);
