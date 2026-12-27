const assert = require('assert');

const API_BASE = 'http://localhost:5000/api';

async function request(url, options = {}) {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

async function runBudgetVerification() {
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('  TEST SUITE: LUXURY WEDDING BUDGET MANAGEMENT VERIFICATION  ');
  console.log('═══════════════════════════════════════════════════════════════\n');

  // STEP 0: Log in as couple
  console.log('▶ STEP 0: Authenticating couple (couple@heritageharmony.com)...');
  const loginRes = await request(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'couple@heritageharmony.com', password: 'Password123!' })
  });

  assert.strictEqual(loginRes.status, 200, `Login failed: ${JSON.stringify(loginRes.data)}`);
  const token = loginRes.data.token;
  assert.ok(token, 'Token must be provided in login response');
  const authHeaders = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
  console.log('✔ Authenticated successfully as Aria & Kabir.\n');

  // STEP 1: Load budget
  console.log('▶ STEP 1: Loading budget ledger (GET /api/budget)...');
  const budgetRes = await request(`${API_BASE}/budget`, { headers: authHeaders });
  assert.strictEqual(budgetRes.status, 200, `Failed to fetch budget: ${JSON.stringify(budgetRes.data)}`);
  assert.strictEqual(budgetRes.data.success, true, 'Budget response should be successful');
  const budget = budgetRes.data.budget;
  assert.ok(budget, 'Budget data object must exist');
  assert.ok(typeof budget.totalBudget === 'number' && budget.totalBudget > 0, 'Total budget must be a positive number');
  assert.ok(Array.isArray(budget.expenses), 'Budget expenses must be an array');
  
  console.log(`✔ Budget loaded: Total Capital: ₹${budget.totalBudget.toLocaleString('en-IN')}`);
  console.log(`  - Total Planned: ₹${budget.totalPlanned.toLocaleString('en-IN')}`);
  console.log(`  - Total Actual Spent: ₹${budget.totalActual.toLocaleString('en-IN')}`);
  console.log(`  - Remaining Reserve: ₹${budget.remainingBudget.toLocaleString('en-IN')}`);
  console.log(`  - Active Line Items: ${budget.expenseCount}\n`);

  // STEP 2: Add expense
  console.log('▶ STEP 2: Adding new expense (POST /api/budget/expense)...');
  const newExpenseData = {
    title: 'Palace Royal Guest Suites & Lakeside Pavilions',
    category: 'Accommodation',
    plannedAmount: 350000,
    actualAmount: 320000,
    paid: false,
    notes: 'Advance room block reserved for overseas elders.',
    dueDate: '2026-10-15'
  };

  const addRes = await request(`${API_BASE}/budget/expense`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify(newExpenseData)
  });

  assert.strictEqual(addRes.status, 201, `Failed to add expense: ${JSON.stringify(addRes.data)}`);
  assert.strictEqual(addRes.data.success, true, 'Add expense response should be success');
  const createdExpense = addRes.data.expense;
  assert.ok(createdExpense && createdExpense.id, 'Created expense must have an id');
  assert.strictEqual(createdExpense.title, newExpenseData.title);
  assert.strictEqual(createdExpense.category, newExpenseData.category);
  assert.strictEqual(createdExpense.plannedAmount, newExpenseData.plannedAmount);
  assert.strictEqual(createdExpense.actualAmount, newExpenseData.actualAmount);
  assert.strictEqual(createdExpense.paid, false);
  const createdId = createdExpense.id;
  console.log(`✔ Expense successfully added with ID: ${createdId}\n`);

  // STEP 3: Update expense
  console.log(`▶ STEP 3: Updating expense (PUT /api/budget/expense/${createdId})...`);
  const updatePayload = {
    actualAmount: 340000,
    paid: true,
    notes: 'Advance deposit wired; balance settled in full.'
  };

  const updateRes = await request(`${API_BASE}/budget/expense/${createdId}`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify(updatePayload)
  });

  assert.strictEqual(updateRes.status, 200, `Failed to update expense: ${JSON.stringify(updateRes.data)}`);
  assert.strictEqual(updateRes.data.success, true, 'Update expense response should be success');
  const updatedExpense = updateRes.data.expense;
  assert.strictEqual(updatedExpense.actualAmount, 340000, 'Actual amount must be updated');
  assert.strictEqual(updatedExpense.paid, true, 'Paid status must be updated');
  assert.strictEqual(updatedExpense.notes, updatePayload.notes, 'Notes must be updated');
  console.log(`✔ Expense successfully updated: Actual committed is now ₹${updatedExpense.actualAmount.toLocaleString('en-IN')} (Paid: ${updatedExpense.paid})\n`);

  // STEP 4: Delete expense
  console.log(`▶ STEP 4: Deleting expense (DELETE /api/budget/expense/${createdId})...`);
  const deleteRes = await request(`${API_BASE}/budget/expense/${createdId}`, {
    method: 'DELETE',
    headers: authHeaders
  });

  assert.strictEqual(deleteRes.status, 200, `Failed to delete expense: ${JSON.stringify(deleteRes.data)}`);
  assert.strictEqual(deleteRes.data.success, true, 'Delete expense response should be success');

  // Verify deletion from ledger
  const verifyRes = await request(`${API_BASE}/budget`, { headers: authHeaders });
  const exists = verifyRes.data.budget.expenses.some(e => e.id === createdId);
  assert.strictEqual(exists, false, 'Deleted expense must not appear in budget expenses');
  console.log('✔ Expense successfully deleted and removed from ledger.\n');

  // STEP 5: AI Optimization
  console.log('▶ STEP 5: Testing AI Budget & Timeline Optimizer APIs...');
  
  // Test 5A: POST /api/ai/budget-timeline-optimizer
  console.log('  Testing POST /api/ai/budget-timeline-optimizer...');
  const aiRes = await request(`${API_BASE}/ai/budget-timeline-optimizer`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      totalBudget: budget.totalBudget,
      currentExpenses: budget.expenses,
      guestCount: 350
    })
  });

  assert.strictEqual(aiRes.status, 200, `AI Optimizer failed: ${JSON.stringify(aiRes.data)}`);
  assert.strictEqual(aiRes.data.success, true, 'AI Optimizer response should be success');
  const result = aiRes.data.result;
  assert.ok(result, 'AI Optimizer result object must exist');
  assert.ok(result.budgetHealthScore, 'Health score must exist');
  assert.ok(result.perGuestCost > 0, 'Per guest cost must be positive');
  assert.ok(Array.isArray(result.optimizationsIdentified) && result.optimizationsIdentified.length > 0, 'Optimizations identified must have items');
  assert.ok(result.projectedTotalSavings, 'Projected savings must exist');
  assert.ok(result.recommendedAllocations && typeof result.recommendedAllocations === 'object', 'Recommended allocations must exist');

  console.log(`  ✔ AI Budget Optimizer verified:`);
  console.log(`    - Health Score: ${result.budgetHealthScore}`);
  console.log(`    - Per-Guest Cost: ₹${result.perGuestCost.toLocaleString('en-IN')}`);
  console.log(`    - Projected Total Savings: ${result.projectedTotalSavings}`);
  console.log(`    - Optimizations Count: ${result.optimizationsIdentified.length}`);

  // Test 5B: GET /api/budget/ai-recommendations
  console.log('\n  Testing GET /api/budget/ai-recommendations...');
  const recRes = await request(`${API_BASE}/budget/ai-recommendations`, { headers: authHeaders });
  assert.strictEqual(recRes.status, 200, `AI Recommendations failed: ${JSON.stringify(recRes.data)}`);
  assert.strictEqual(recRes.data.success, true, 'AI Recommendations response should be success');
  assert.ok(recRes.data.aiPlan, 'aiPlan must exist');
  console.log(`  ✔ AI Budget Recommendations verified (Plan Engine: ${recRes.data.aiPlan.engine})\n`);

  console.log('═══════════════════════════════════════════════════════════════');
  console.log('  ALL 5 BUDGET WORKFLOW TESTS PASSED PERFECTLY (15/15 CHECKS) ');
  console.log('═══════════════════════════════════════════════════════════════');
}

runBudgetVerification().catch(err => {
  console.error('\n❌ VERIFICATION FAILED:', err.message);
  process.exit(1);
});
