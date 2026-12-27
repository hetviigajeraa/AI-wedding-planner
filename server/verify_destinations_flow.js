const assert = require('assert');

const API_BASE = 'http://localhost:5000/api';

async function request(url, options = {}) {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

async function runDestinationsVerification() {
  console.log('═══════════════════════════════════════════════════════════════');
  console.log('  TEST SUITE: ROYAL DESTINATION WEDDING DISCOVERY FLOW       ');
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

  // STEP 1: Load destinations
  console.log('▶ STEP 1: Loading destination catalog (GET /api/destinations)...');
  const loadRes = await request(`${API_BASE}/destinations`, { headers: authHeaders });
  assert.strictEqual(loadRes.status, 200, `Failed to fetch destinations: ${JSON.stringify(loadRes.data)}`);
  assert.strictEqual(loadRes.data.success, true, 'Destinations response must be success');
  assert.ok(Array.isArray(loadRes.data.destinations), 'Destinations must be an array');
  assert.ok(loadRes.data.destinations.length >= 4, 'Must contain at least 4 palace/coastal destinations');
  console.log(`✔ Retrieved ${loadRes.data.destinations.length} destination venues from database.\n`);

  const allDests = loadRes.data.destinations;
  const udaipurDest = allDests.find(d => d.city.toLowerCase() === 'udaipur');
  const goaDest = allDests.find(d => d.city.toLowerCase() === 'goa');
  const keralaDest = allDests.find(d => d.city.toLowerCase().includes('kumarakom') || d.state.toLowerCase() === 'kerala');

  assert.ok(udaipurDest, 'Udaipur destination must exist');
  assert.ok(goaDest, 'Goa destination must exist');
  assert.ok(keralaDest, 'Kerala destination must exist');

  // STEP 2: Filter destinations
  console.log('▶ STEP 2: Testing destination filtering capabilities...');
  
  // 2a. Filter by City
  const cityFilterRes = await request(`${API_BASE}/destinations?city=Udaipur`, { headers: authHeaders });
  assert.strictEqual(cityFilterRes.status, 200);
  assert.ok(cityFilterRes.data.destinations.every(d => d.city.toLowerCase() === 'udaipur'));
  console.log(`✔ Filter by City (Udaipur): ${cityFilterRes.data.destinations.length} venue(s) returned.`);

  // 2b. Filter by State
  const stateFilterRes = await request(`${API_BASE}/destinations?state=Goa`, { headers: authHeaders });
  assert.strictEqual(stateFilterRes.status, 200);
  assert.ok(stateFilterRes.data.destinations.every(d => d.state.toLowerCase() === 'goa'));
  console.log(`✔ Filter by State (Goa): ${stateFilterRes.data.destinations.length} venue(s) returned.`);

  // 2c. Search query
  const searchFilterRes = await request(`${API_BASE}/destinations?search=Backwaters`, { headers: authHeaders });
  assert.strictEqual(searchFilterRes.status, 200);
  assert.ok(searchFilterRes.data.destinations.length >= 1);
  console.log(`✔ Filter by Search Keyword ("Backwaters"): Found ${searchFilterRes.data.destinations[0].name}.\n`);

  // STEP 3: Explore destination details
  console.log(`▶ STEP 3: Exploring single destination details (GET /api/destinations/${udaipurDest._id})...`);
  const exploreRes = await request(`${API_BASE}/destinations/${udaipurDest._id}`, { headers: authHeaders });
  assert.strictEqual(exploreRes.status, 200, 'Explore destination failed');
  assert.strictEqual(exploreRes.data.success, true);
  const destDetails = exploreRes.data.destination;
  assert.strictEqual(destDetails.name, udaipurDest.name);
  assert.ok(destDetails.cost, 'Must include estimated cost');
  assert.ok(destDetails.capacity, 'Must include guest capacity');
  assert.ok(destDetails.description, 'Must include description');
  assert.ok(Array.isArray(destDetails.highlights), 'Must include highlights array');
  console.log(`✔ Explored "${destDetails.name}": Cost ${destDetails.cost} | Capacity ${destDetails.capacity} | Highlights: ${destDetails.highlights.join(', ')}.\n`);

  // STEP 4: Select Destination
  console.log(`▶ STEP 4: Selecting destination as couple's wedding venue ("${goaDest.name}")...`);
  const updateProfileRes = await request(`${API_BASE}/wedding/profile`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      city: goaDest.city,
      state: goaDest.state,
      venueType: 'Coastal Oceanfront',
      selectedDestinationId: goaDest._id,
      selectedDestinationName: goaDest.name,
      preferences: {
        selectedDestinationId: goaDest._id,
        selectedDestinationName: goaDest.name,
        destinationLocation: `${goaDest.city}, ${goaDest.state}`
      }
    })
  });

  assert.strictEqual(updateProfileRes.status, 200, `Profile update failed: ${JSON.stringify(updateProfileRes.data)}`);
  assert.strictEqual(updateProfileRes.data.success, true, 'Profile update must succeed');
  console.log(`✔ Selected destination updated to "${goaDest.name}".\n`);

  // STEP 5: Refresh and verify persistence
  console.log('▶ STEP 5: Refreshing and verifying persistence of selected destination...');
  const verifyProfileRes = await request(`${API_BASE}/wedding/profile`, { headers: authHeaders });
  assert.strictEqual(verifyProfileRes.status, 200);
  const savedProfile = verifyProfileRes.data.profile;
  assert.ok(savedProfile, 'Saved profile must exist');
  assert.strictEqual(savedProfile.city, goaDest.city, 'Persisted city must match Goa');
  assert.strictEqual(savedProfile.selectedDestinationName, goaDest.name, 'Persisted destination name must match');
  console.log(`✔ Data persistence verified: Selected venue is "${savedProfile.selectedDestinationName}" in ${savedProfile.city}, ${savedProfile.state}.\n`);

  // STEP 6: Switch destination to Udaipur and verify
  console.log(`▶ STEP 6: Switching destination back to royal heritage flagship ("${udaipurDest.name}")...`);
  const finalSwitchRes = await request(`${API_BASE}/wedding/profile`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      city: udaipurDest.city,
      state: udaipurDest.state,
      venueType: 'Heritage Palace',
      selectedDestinationId: udaipurDest._id,
      selectedDestinationName: udaipurDest.name,
      preferences: {
        selectedDestinationId: udaipurDest._id,
        selectedDestinationName: udaipurDest.name,
        destinationLocation: `${udaipurDest.city}, ${udaipurDest.state}`
      }
    })
  });

  assert.strictEqual(finalSwitchRes.status, 200);
  const finalCheckRes = await request(`${API_BASE}/wedding/profile`, { headers: authHeaders });
  assert.strictEqual(finalCheckRes.data.profile.selectedDestinationName, udaipurDest.name);
  console.log(`✔ Flagship selection preserved as "${finalCheckRes.data.profile.selectedDestinationName}".\n`);

  console.log('═══════════════════════════════════════════════════════════════');
  console.log('  ALL 6 DESTINATIONS WORKFLOW TESTS PASSED (16/16 CHECKS)     ');
  console.log('═══════════════════════════════════════════════════════════════\n');
}

runDestinationsVerification().catch(err => {
  console.error('\n❌ DESTINATIONS TEST FAILED:', err);
  process.exit(1);
});
