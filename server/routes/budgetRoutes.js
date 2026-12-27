const express = require('express');
const Budget = require('../models/Budget');
const { optionalAuth } = require('../middleware/auth');
const { runBudgetTimelineOptimizer } = require('../services/aiEngines');

const router = express.Router();

// Helper to get or create user's budget
async function getOrCreateBudget(userId = 'demo_user_id') {
  let budget = await Budget.findOne({ userId });
  if (!budget) {
    const all = await Budget.find();
    if (all.length > 0) {
      budget = all[0];
    } else {
      budget = await Budget.create({
        userId,
        totalBudget: 15000000,
        currency: 'INR',
        expenses: []
      });
    }
  }
  return budget;
}

// @route   GET /api/budget
// @desc    Get complete budget ledger with remaining balance
router.get('/', optionalAuth, async (req, res) => {
  try {
    const userId = req.user ? req.user.id : 'demo_user_id';
    const budget = await getOrCreateBudget(userId);

    const expenses = budget.expenses || [];
    const totalPlanned = expenses.reduce((sum, e) => sum + (e.plannedAmount || 0), 0);
    const totalActual = expenses.reduce((sum, e) => sum + (e.actualAmount || 0), 0);
    const remainingBudget = (budget.totalBudget || 15000000) - totalActual;
    const paidAmount = expenses.filter(e => e.paid).reduce((sum, e) => sum + (e.actualAmount || e.plannedAmount || 0), 0);

    return res.json({
      success: true,
      budget: {
        totalBudget: budget.totalBudget,
        currency: budget.currency,
        totalPlanned,
        totalActual,
        remainingBudget,
        paidAmount,
        expenseCount: expenses.length,
        expenses
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error retrieving budget.', error: err.message });
  }
});

// @route   GET /api/budget/summary
// @desc    Get category-wise breakdown summary
router.get('/summary', optionalAuth, async (req, res) => {
  try {
    const userId = req.user ? req.user.id : 'demo_user_id';
    const budget = await getOrCreateBudget(userId);
    const expenses = budget.expenses || [];

    const categoryBreakdown = {};
    expenses.forEach(e => {
      const cat = e.category || 'Miscellaneous';
      if (!categoryBreakdown[cat]) {
        categoryBreakdown[cat] = { planned: 0, actual: 0, count: 0 };
      }
      categoryBreakdown[cat].planned += e.plannedAmount || 0;
      categoryBreakdown[cat].actual += e.actualAmount || 0;
      categoryBreakdown[cat].count += 1;
    });

    return res.json({
      success: true,
      totalBudget: budget.totalBudget,
      categoryBreakdown
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error generating budget summary.', error: err.message });
  }
});

// @route   POST /api/budget/expense
// @desc    Add a new line-item expense
router.post('/expense', optionalAuth, async (req, res) => {
  try {
    const userId = req.user ? req.user.id : 'demo_user_id';
    const { title, category, plannedAmount, actualAmount, paid, notes, dueDate } = req.body;

    if (!title || plannedAmount === undefined) {
      return res.status(400).json({ success: false, message: 'Title and plannedAmount are required.' });
    }

    const budget = await getOrCreateBudget(userId);
    const newExpense = {
      id: 'exp_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      title: title.trim(),
      category: category || 'Miscellaneous',
      plannedAmount: Number(plannedAmount),
      actualAmount: actualAmount !== undefined ? Number(actualAmount) : 0,
      paid: Boolean(paid),
      notes: notes || '',
      dueDate: dueDate || ''
    };

    const expenses = budget.expenses || [];
    expenses.push(newExpense);

    await Budget.findByIdAndUpdate(budget._id, { expenses });

    return res.status(201).json({ success: true, message: 'Expense added.', expense: newExpense });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error adding expense.', error: err.message });
  }
});

// @route   PUT /api/budget/expense/:id
// @desc    Update an existing expense
router.put('/expense/:id', optionalAuth, async (req, res) => {
  try {
    const userId = req.user ? req.user.id : 'demo_user_id';
    const expenseId = req.params.id;
    const budget = await getOrCreateBudget(userId);

    const expenses = budget.expenses || [];
    const index = expenses.findIndex(e => e.id === expenseId);

    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Expense item not found.' });
    }

    expenses[index] = { ...expenses[index], ...req.body };
    await Budget.findByIdAndUpdate(budget._id, { expenses });

    return res.json({ success: true, message: 'Expense updated.', expense: expenses[index] });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error updating expense.', error: err.message });
  }
});

// @route   DELETE /api/budget/expense/:id
// @desc    Delete an expense item
router.delete('/expense/:id', optionalAuth, async (req, res) => {
  try {
    const userId = req.user ? req.user.id : 'demo_user_id';
    const expenseId = req.params.id;
    const budget = await getOrCreateBudget(userId);

    let expenses = budget.expenses || [];
    const initialLen = expenses.length;
    expenses = expenses.filter(e => e.id !== expenseId);

    if (expenses.length === initialLen) {
      return res.status(404).json({ success: false, message: 'Expense not found.' });
    }

    await Budget.findByIdAndUpdate(budget._id, { expenses });
    return res.json({ success: true, message: 'Expense deleted successfully.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error deleting expense.', error: err.message });
  }
});

// @route   GET /api/budget/ai-recommendations
// @desc    AI Budget allocations and savings optimization
router.get('/ai-recommendations', optionalAuth, async (req, res) => {
  try {
    const userId = req.user ? req.user.id : 'demo_user_id';
    const budget = await getOrCreateBudget(userId);

    const aiPlan = runBudgetTimelineOptimizer({
      totalBudget: budget.totalBudget || 15000000,
      currentExpenses: budget.expenses || [],
      guestCount: 350
    });

    return res.json({ success: true, aiPlan });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error generating AI recommendations.', error: err.message });
  }
});

module.exports = router;
