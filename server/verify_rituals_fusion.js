// Automated Verification: Rituals & Cultural Fusion Page Test Suite
const http = require('http');

function request(method, path, data = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(`http://localhost:5000${path}`);
    const reqHeaders = { 'Content-Type': 'application/json', ...headers };
    const bodyStr = data ? JSON.stringify(data) : null;
    if (bodyStr) {
      reqHeaders['Content-Length'] = Buffer.byteLength(bodyStr);
    }

    const req = http.request({
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers: reqHeaders
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = body ? JSON.parse(body) : {};
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, raw: body });
        }
      });
    });

    req.on('error', reject);
    if (bodyStr) req.write(bodyStr);
    req.end();
  });
}

async function runRitualsVerification() {
  console.log('\n=================================================================');
  console.log('✦ VERIFYING RITUALS & CULTURAL FUSION ATELIER FLOW & AI ENGINE');
  console.log('=================================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`[PASS] ✓ ${message}`);
      passed++;
    } else {
      console.error(`[FAIL] ✗ ${message}`);
      failed++;
    }
  }

  try {
    // 1. Authenticate as couple
    const loginRes = await request('POST', '/api/auth/login', {
      email: 'couple@heritageharmony.com',
      password: 'Password123!'
    });
    assert(loginRes.status === 200 && loginRes.data.token, '1. Couple Authentication (POST /api/auth/login)');
    const token = loginRes.data.token;
    const authHeaders = { 'Authorization': `Bearer ${token}` };

    // 2. Fetch all rituals catalog
    const ritualsRes = await request('GET', '/api/rituals');
    assert(ritualsRes.status === 200 && ritualsRes.data.rituals?.length >= 10, '2. Fetch Rituals Catalog (GET /api/rituals)');
    console.log(`       Available Rituals: ${ritualsRes.data.rituals.length} sacred rites in knowledge base`);

    // 3. Test Ritual Selection
    const testRitualName = 'Shubho Drishti & Mala Badal';
    const selectRes = await request('POST', '/api/rituals/select', { ritualName: testRitualName }, authHeaders);
    assert(selectRes.status === 200 && selectRes.data.success, '3. Select Ritual Endpoint (POST /api/rituals/select)');
    assert(selectRes.data.selectedRituals.includes(testRitualName), `4. Ritual "${testRitualName}" Confirmed in Selected Array`);

    // 4. Verify in Wedding Profile
    const profRes = await request('GET', '/api/wedding/profile', null, authHeaders);
    assert(profRes.status === 200 && profRes.data.profile.selectedRituals.includes(testRitualName), '5. Verification of Selected Ritual in Profile Record');

    // 5. Test Ritual Removal
    const removeRes = await request('DELETE', `/api/rituals/select/${encodeURIComponent(testRitualName)}`, null, authHeaders);
    assert(removeRes.status === 200 && removeRes.data.success, '6. Remove Ritual Endpoint (DELETE /api/rituals/select/:name)');
    assert(!removeRes.data.selectedRituals.includes(testRitualName), `7. Ritual "${testRitualName}" Successfully Excluded from Plan`);

    // 6. Test AI Cultural Fusion Engine Execution
    const fusionPayload = {
      partner1: {
        name: 'Aria Davar',
        religion: 'Parsi (Zoroastrian)',
        community: 'Parsi'
      },
      partner2: {
        name: 'Kabir Oberoi',
        religion: 'Sikh',
        community: 'Punjabi'
      },
      budget: '₹1.5 Crore (Luxury)',
      guestCount: 350,
      venueType: 'Heritage Palace',
      selectedRituals: ['Anand Karaj', 'Ashirvad', 'Achu Michu', 'The Royal Baraat']
    };

    const aiRes = await request('POST', '/api/ai/cultural-fusion-engine', fusionPayload, authHeaders);
    assert(aiRes.status === 200 && aiRes.data.success, '8. Generate Cultural Fusion Plan (POST /api/ai/cultural-fusion-engine)');
    
    const result = aiRes.data.result;
    assert(result.analysis && result.analysis.compatibilityScore >= 95, '9. Analysis Compatibility Score Verified (>= 95%)');
    assert(result.ceremonyStrategy && result.ceremonyStrategy.morningCeremony && result.ceremonyStrategy.afternoonEveningCeremony, '10. Ceremony Strategy Generated with Morning & Twilight Sequences');
    assert(result.ceremonyStrategy.transitionProtocol && result.ceremonyStrategy.transitionProtocol.length > 20, '11. Transition Protocol & Attire Hiatus Generated');
    assert(result.aestheticDesign && result.aestheticDesign.colorPalette?.length >= 2, '12. Aesthetic Color Palette & Botanical Mandap Blueprint Generated');
    assert(result.gastronomyConcept && result.gastronomyConcept.mainCourse, '13. Gastronomy Dual-Banquet Concept Generated');

    console.log(`       Archetype: ${result.analysis.fusionArchetype}`);
    console.log(`       Morning Ceremony: ${result.ceremonyStrategy.morningCeremony.name} (${result.ceremonyStrategy.morningCeremony.recommendedHours})`);
    console.log(`       Twilight Ceremony: ${result.ceremonyStrategy.afternoonEveningCeremony.name} (${result.ceremonyStrategy.afternoonEveningCeremony.recommendedHours})`);

  } catch (err) {
    console.error('Error during rituals verification:', err);
    failed++;
  }

  console.log('\n=================================================================');
  console.log(`FINAL RESULT: ${passed} PASSED | ${failed} FAILED`);
  console.log('=================================================================\n');

  if (failed > 0) process.exit(1);
}

runRitualsVerification();
