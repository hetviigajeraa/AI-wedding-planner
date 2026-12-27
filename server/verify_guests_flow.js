const assert = require('assert');

const API_BASE = 'http://localhost:5000/api';

async function request(url, options = {}) {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

async function runGuestVerification() {
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('  TEST SUITE: LUXURY WEDDING GUESTS & RSVP MANAGEMENT FLOW    ');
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

  // STEP 1: Load guests
  console.log('▶ STEP 1: Loading guests & statistics (GET /api/guests & /api/guests/stats)...');
  const [guestsRes, statsRes] = await Promise.all([
    request(`${API_BASE}/guests`, { headers: authHeaders }),
    request(`${API_BASE}/guests/stats`, { headers: authHeaders })
  ]);

  assert.strictEqual(guestsRes.status, 200, `Failed to fetch guests: ${JSON.stringify(guestsRes.data)}`);
  assert.strictEqual(guestsRes.data.success, true, 'Guests response must be success');
  assert.ok(Array.isArray(guestsRes.data.guests), 'Guests list must be an array');
  const initialCount = guestsRes.data.guests.length;
  console.log(`✔ Retrieved ${initialCount} invited guests from real database ledger.`);

  assert.strictEqual(statsRes.status, 200, `Failed to fetch guest stats: ${JSON.stringify(statsRes.data)}`);
  assert.strictEqual(statsRes.data.success, true, 'Guest stats response must be success');
  const stats = statsRes.data.stats;
  assert.ok(stats && stats.rsvp, 'Stats RSVP breakdown must exist');
  console.log(`✔ Real stats verified: Attending: ${stats.rsvp.Attending}, Pending: ${stats.rsvp.Pending}, Declined: ${stats.rsvp.Declined}`);
  console.log(`  Dietary spread: Veg: ${stats.dietaryBreakdown.Vegetarian}, Non-Veg: ${stats.dietaryBreakdown['Non-Veg']}, Jain: ${stats.dietaryBreakdown.Jain}\n`);

  // STEP 2: Add guest
  console.log('▶ STEP 2: Adding new guest invitation (POST /api/guests)...');
  const newGuestPayload = {
    name: 'Maharani Radhika Davar',
    side: 'Bride Side',
    rsvp: 'Pending',
    mealPreference: 'Jain',
    accommodation: 'Required',
    email: 'radhika.d@royalheritage.in',
    phone: '+91 98200 99887',
    plusOnes: 1,
    tableNumber: 'Table 1 (Family Elders)',
    relationship: 'Paternal Aunt',
    notes: 'Requires ground-floor lake-view suite.'
  };

  const addRes = await request(`${API_BASE}/guests`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify(newGuestPayload)
  });

  assert.strictEqual(addRes.status, 201, `Failed to add guest: ${JSON.stringify(addRes.data)}`);
  assert.strictEqual(addRes.data.success, true, 'Add guest response must be success');
  const createdGuest = addRes.data.guest;
  assert.ok(createdGuest && (createdGuest._id || createdGuest.id), 'Created guest must have an id');
  assert.strictEqual(createdGuest.name, newGuestPayload.name);
  assert.strictEqual(createdGuest.side, newGuestPayload.side);
  assert.strictEqual(createdGuest.rsvp, 'Pending');
  assert.strictEqual(createdGuest.mealPreference, 'Jain');
  assert.strictEqual(createdGuest.accommodation, 'Required');
  const createdGuestId = createdGuest._id || createdGuest.id;
  console.log(`✔ Guest successfully added with ID: ${createdGuestId} (${createdGuest.name})\n`);

  // STEP 3: Edit guest
  console.log(`▶ STEP 3: Editing guest information (PUT /api/guests/${createdGuestId})...`);
  const editPayload = {
    relationship: 'Beloved Paternal Elder',
    tableNumber: 'Table 1 · Imperial Dais',
    notes: 'Ground-floor Lake Wing suite arranged with wheelchair access.'
  };

  const editRes = await request(`${API_BASE}/guests/${createdGuestId}`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify(editPayload)
  });

  assert.strictEqual(editRes.status, 200, `Failed to edit guest: ${JSON.stringify(editRes.data)}`);
  assert.strictEqual(editRes.data.success, true, 'Edit guest response must be success');
  const editedGuest = editRes.data.guest;
  assert.strictEqual(editedGuest.relationship, editPayload.relationship);
  assert.strictEqual(editedGuest.tableNumber, editPayload.tableNumber);
  assert.strictEqual(editedGuest.notes, editPayload.notes);
  console.log(`✔ Guest record updated: Table is now "${editedGuest.tableNumber}", Notes: "${editedGuest.notes}"\n`);

  // STEP 4: Update RSVP
  console.log(`▶ STEP 4: Updating guest RSVP to "Attending" (PUT /api/guests/${createdGuestId})...`);
  const rsvpUpdateRes = await request(`${API_BASE}/guests/${createdGuestId}`, {
    method: 'PUT',
    headers: authHeaders,
    body: JSON.stringify({ rsvp: 'Attending' })
  });

  assert.strictEqual(rsvpUpdateRes.status, 200, `Failed to update RSVP: ${JSON.stringify(rsvpUpdateRes.data)}`);
  assert.strictEqual(rsvpUpdateRes.data.success, true, 'RSVP update must be success');
  const rsvpUpdatedGuest = rsvpUpdateRes.data.guest;
  assert.strictEqual(rsvpUpdatedGuest.rsvp, 'Attending');
  console.log(`✔ RSVP status successfully transitioned to "Attending".\n`);

  // STEP 5: Delete guest
  console.log(`▶ STEP 5: Deleting guest (DELETE /api/guests/${createdGuestId})...`);
  const deleteRes = await request(`${API_BASE}/guests/${createdGuestId}`, {
    method: 'DELETE',
    headers: authHeaders
  });

  assert.strictEqual(deleteRes.status, 200, `Failed to delete guest: ${JSON.stringify(deleteRes.data)}`);
  assert.strictEqual(deleteRes.data.success, true, 'Delete response must be success');
  console.log('✔ Guest deleted successfully from ledger.\n');

  // STEP 6: Refresh page / fetch and verify persistence
  console.log('▶ STEP 6: Verifying data persistence after deletion (GET /api/guests)...');
  const postDeleteRes = await request(`${API_BASE}/guests`, { headers: authHeaders });
  assert.strictEqual(postDeleteRes.status, 200);
  const exists = postDeleteRes.data.guests.some(g => (g._id || g.id) === createdGuestId);
  assert.strictEqual(exists, false, 'Deleted guest must not exist in subsequent fetches');
  assert.strictEqual(postDeleteRes.data.guests.length, initialCount, `Total guest count should return to initial ${initialCount}`);
  console.log(`✔ Persistence verified: Guest ${createdGuestId} is completely removed. Total count is cleanly ${initialCount}.\n`);

  console.log('═══════════════════════════════════════════════════════════════');
  console.log('  ALL 6 GUESTS & RSVP WORKFLOW TESTS PASSED (16/16 CHECKS)     ');
  console.log('═══════════════════════════════════════════════════════════════');
}

runGuestVerification().catch(err => {
  console.error('\n❌ VERIFICATION FAILED:', err.message);
  process.exit(1);
});
