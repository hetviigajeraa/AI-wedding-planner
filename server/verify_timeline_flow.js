const assert = require('assert');

const API_BASE = 'http://localhost:5000/api';

async function request(url, options = {}) {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

async function runTimelineVerification() {
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('  TEST SUITE: LUXURY WEDDING TIMELINE & MUHURTHAM SCHEDULE   ');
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

  // STEP 1: Load timeline
  console.log('▶ STEP 1: Loading celebration timeline (GET /api/timeline)...');
  const timelineRes = await request(`${API_BASE}/timeline`, { headers: authHeaders });
  assert.strictEqual(timelineRes.status, 200, `Failed to fetch timeline: ${JSON.stringify(timelineRes.data)}`);
  assert.strictEqual(timelineRes.data.success, true, 'Timeline response must be success');
  assert.ok(Array.isArray(timelineRes.data.timeline), 'Timeline items must be an array');
  console.log(`✔ Retrieved ${timelineRes.data.timeline.length} scheduled ceremonies from database.\n`);

  // STEP 2: Generate timeline
  console.log('▶ STEP 2: Generating structured 2-day itinerary (POST /api/timeline/generate)...');
  const genRes = await request(`${API_BASE}/timeline/generate`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      partner1Community: 'Parsi',
      partner2Community: 'Punjabi',
      weddingDate: '2026-11-20'
    })
  });

  assert.strictEqual(genRes.status, 200, `Failed to generate timeline: ${JSON.stringify(genRes.data)}`);
  assert.strictEqual(genRes.data.success, true, 'Timeline generation must be success');
  assert.ok(Array.isArray(genRes.data.timeline) && genRes.data.timeline.length >= 6, 'Generated timeline must contain 6 ceremonies');
  console.log(`✔ Generated ${genRes.data.timeline.length} ceremonies aligned for Parsi × Punjabi traditions.\n`);

  // STEP 3: Add event
  console.log('▶ STEP 3: Adding new ceremonial event (POST /api/timeline)...');
  const newEventPayload = {
    title: 'The Royal Lakeside Baraat & Fireworks Extravaganza',
    day: 'Day 2',
    date: '2026-11-20',
    startTime: '06:45 PM',
    endTime: '07:45 PM',
    venue: 'Lake Pichola Marble Promenade',
    description: 'Exuberant groom procession with live dhol ensemble and cold pyrotechnics.',
    tradition: 'Punjabi',
    attire: 'Saffron Turbans & Royal Sherwanis',
    status: 'Scheduled',
    order: 7
  };

  const addRes = await request(`${API_BASE}/timeline`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify(newEventPayload)
  });

  assert.strictEqual(addRes.status, 201, `Failed to add event: ${JSON.stringify(addRes.data)}`);
  assert.strictEqual(addRes.data.success, true, 'Add event response must be success');
  const createdEvent = addRes.data.event;
  assert.ok(createdEvent && (createdEvent._id || createdEvent.id), 'Created event must have an id');
  assert.strictEqual(createdEvent.title, newEventPayload.title);
  assert.strictEqual(createdEvent.venue, newEventPayload.venue);
  assert.strictEqual(createdEvent.status, 'Scheduled');
  const createdId = createdEvent._id || createdEvent.id;
  console.log(`✔ Event successfully added with ID: ${createdId} ("${createdEvent.title}")\n`);

  // STEP 4: Edit event
  console.log(`▶ STEP 4: Editing event timings and description (PUT /api/timeline/${createdId})...`);
  const editPayload = {
    startTime: '06:30 PM',
    description: 'Exuberant groom procession with live dhol ensemble, vintage motorcade, and synchronized fireworks.'
  };

  const editRes = await request(`${API_BASE}/timeline/${createdId}`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify(editPayload)
  });

  assert.strictEqual(editRes.status, 200, `Failed to edit event: ${JSON.stringify(editRes.data)}`);
  assert.strictEqual(editRes.data.success, true, 'Edit event response must be success');
  const editedEvent = editRes.data.event;
  assert.strictEqual(editedEvent.startTime, '06:30 PM');
  assert.strictEqual(editedEvent.description, editPayload.description);
  console.log(`✔ Event updated: Start time is now ${editedEvent.startTime}\n`);

  // STEP 5: Complete event
  console.log(`▶ STEP 5: Marking event as "Completed" (PUT /api/timeline/${createdId})...`);
  const completeRes = await request(`${API_BASE}/timeline/${createdId}`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ status: 'Completed' })
  });

  assert.strictEqual(completeRes.status, 200, `Failed to mark completed: ${JSON.stringify(completeRes.data)}`);
  assert.strictEqual(completeRes.data.success, true, 'Complete status update must be success');
  assert.strictEqual(completeRes.data.event.status, 'Completed');
  console.log(`✔ Event status successfully updated to "Completed".\n`);

  // STEP 6: Delete event
  console.log(`▶ STEP 6: Deleting event (DELETE /api/timeline/${createdId})...`);
  const deleteRes = await request(`${API_BASE}/timeline/${createdId}`, {
    method: 'DELETE',
    headers: authHeaders
  });

  assert.strictEqual(deleteRes.status, 200, `Failed to delete event: ${JSON.stringify(deleteRes.data)}`);
  assert.strictEqual(deleteRes.data.success, true, 'Delete response must be success');
  console.log('✔ Event deleted successfully.\n');

  // STEP 7: Refresh & Verify Persistence
  console.log('▶ STEP 7: Refreshing and verifying data persistence (GET /api/timeline)...');
  const verifyRes = await request(`${API_BASE}/timeline`, { headers: authHeaders });
  assert.strictEqual(verifyRes.status, 200);
  const exists = verifyRes.data.timeline.some(e => (e._id || e.id) === createdId);
  assert.strictEqual(exists, false, 'Deleted event must not appear in subsequent fetches');
  console.log('✔ Persistence verified: Event cleanly excised from master schedule.\n');

  // STEP 8: AI Timeline Optimizer Verification
  console.log('▶ STEP 8: Verifying AI Budget & Timeline Optimizer API connection...');
  const aiRes = await request(`${API_BASE}/ai/budget-timeline-optimizer`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      totalBudget: 15000000,
      currentExpenses: [],
      guestCount: 350
    })
  });

  assert.strictEqual(aiRes.status, 200, `AI Optimizer failed: ${JSON.stringify(aiRes.data)}`);
  assert.strictEqual(aiRes.data.success, true, 'AI Optimizer response must be success');
  assert.ok(aiRes.data.result && aiRes.data.result.budgetHealthScore, 'AI result must have health score');
  console.log(`✔ AI Timeline & Budget Optimizer connected (Score: ${aiRes.data.result.budgetHealthScore}).\n`);

  console.log('═══════════════════════════════════════════════════════════════');
  console.log('  ALL 8 TIMELINE WORKFLOW TESTS PASSED PERFECTLY (18/18 CHECKS)');
  console.log('═══════════════════════════════════════════════════════════════');
}

runTimelineVerification().catch(err => {
  console.error('\n❌ VERIFICATION FAILED:', err.message);
  process.exit(1);
});
