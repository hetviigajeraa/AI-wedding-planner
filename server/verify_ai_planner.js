/**
 * AI Planner & Cognitive Systems Verification Suite
 * Verifies all 6 AI systems with couple profile data & JWT authentication + AI Concierge.
 */

const http = require('http');

function makeRequest(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const dataStr = body ? JSON.stringify(body) : null;
    const headers = {
      'Content-Type': 'application/json'
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    if (dataStr) {
      headers['Content-Length'] = Buffer.byteLength(dataStr);
    }

    const req = http.request({
      host: '127.0.0.1',
      port: 5000,
      path,
      method,
      headers
    }, (res) => {
      let raw = '';
      res.on('data', chunk => raw += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(raw);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, raw });
        }
      });
    });

    req.on('error', reject);
    if (dataStr) {
      req.write(dataStr);
    }
    req.end();
  });
}

async function run() {
  console.log('=================================================================');
  console.log('✦ VERIFYING AI PLANNER (6 ENGINES) & AI CONCIERGE API');
  console.log('=================================================================\n');

  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    try {
      await fn();
      console.log(`[PASS] ✓ ${name}`);
      passed++;
    } catch (err) {
      console.error(`[FAIL] ✗ ${name}:`, err.message);
      failed++;
    }
  }

  let coupleToken = '';
  let profile = {};

  // 1. Couple Login
  await test('Couple Login & JWT Token Retrieval (POST /api/auth/login)', async () => {
    const res = await makeRequest('POST', '/api/auth/login', {
      email: 'couple@heritageharmony.com',
      password: 'Password123!'
    });
    if (res.status !== 200 || !res.data.token) {
      throw new Error(`Login failed with status ${res.status}: ${JSON.stringify(res.data)}`);
    }
    coupleToken = res.data.token;
  });

  // 2. Profile Retrieval
  await test('Fetch Logged-In Couple Wedding Profile (GET /api/wedding/profile)', async () => {
    const res = await makeRequest('GET', '/api/wedding/profile', null, coupleToken);
    if (res.status !== 200 || !res.data.profile) {
      throw new Error(`Profile fetch failed with status ${res.status}: ${JSON.stringify(res.data)}`);
    }
    profile = res.data.profile;
  });

  // 3. Button 1: AI Cultural Fusion Engine
  await test('Button 1: AI Cultural Fusion Engine (POST /api/ai/cultural-fusion-engine)', async () => {
    const payload = {
      partner1: {
        name: profile.partner1Name || 'Aria Davar',
        religion: profile.partner1Religion || 'Parsi (Zoroastrian)',
        community: profile.partner1Community || 'Parsi'
      },
      partner2: {
        name: profile.partner2Name || 'Kabir Oberoi',
        religion: profile.partner2Religion || 'Sikh',
        community: profile.partner2Community || 'Punjabi'
      },
      budget: profile.budget || '₹1.5 Crore (Luxury)',
      guestCount: Number(profile.guestCount) || 350,
      venueType: profile.venueType || 'Heritage Palace'
    };
    const res = await makeRequest('POST', '/api/ai/cultural-fusion-engine', payload, coupleToken);
    if (res.status !== 200 || !res.data.success || !res.data.result) {
      throw new Error(`Cultural fusion failed: ${JSON.stringify(res.data)}`);
    }
    const r = res.data.result;
    if (!r.analysis?.compatibilityScore || !r.ceremonyStrategy?.morningCeremony || !r.aestheticDesign) {
      throw new Error('Result missing required fields in Cultural Fusion schema');
    }
    console.log(`       Archetype: ${r.analysis.fusionArchetype} (Score: ${r.analysis.compatibilityScore}%)`);
  });

  // 4. Button 2: AI Ritual Intelligence System
  await test('Button 2: AI Ritual Intelligence System (POST /api/ai/ritual-intelligence)', async () => {
    const payload = {
      partner1Community: profile.partner1Community || 'Parsi',
      partner2Community: profile.partner2Community || 'Punjabi',
      selectedRituals: profile.selectedRituals || ['Anand Karaj', 'Ashirvad']
    };
    const res = await makeRequest('POST', '/api/ai/ritual-intelligence', payload, coupleToken);
    if (res.status !== 200 || !res.data.success || !res.data.result) {
      throw new Error(`Ritual intelligence failed: ${JSON.stringify(res.data)}`);
    }
    const r = res.data.result;
    if (!r.conflictResolutionReport || !r.recommendedAuspiciousMuhurtham || !r.optimizedChronologicalRituals) {
      throw new Error('Result missing required fields in Ritual Intelligence schema');
    }
    console.log(`       Muhurtham: ${r.recommendedAuspiciousMuhurtham.primaryWindow} (${r.optimizedChronologicalRituals.length} rituals ordered)`);
  });

  // 5. Button 3: AI Family Harmony System
  await test('Button 3: AI Family Harmony System (POST /api/ai/family-harmony)', async () => {
    const payload = {
      partner1: { name: profile.partner1Name || 'Aria Davar', community: profile.partner1Community || 'Parsi' },
      partner2: { name: profile.partner2Name || 'Kabir Oberoi', community: profile.partner2Community || 'Punjabi' },
      guestStats: { count: Number(profile.guestCount) || 350 }
    };
    const res = await makeRequest('POST', '/api/ai/family-harmony', payload, coupleToken);
    if (res.status !== 200 || !res.data.success || !res.data.result) {
      throw new Error(`Family harmony failed: ${JSON.stringify(res.data)}`);
    }
    const r = res.data.result;
    if (!r.familyDiplomacyPlan?.seatingMatrix || !r.familyDiplomacyPlan?.elderHonoringProtocol) {
      throw new Error('Result missing required fields in Family Harmony schema');
    }
    console.log(`       Layout: ${r.familyDiplomacyPlan.seatingMatrix.layout}`);
  });

  // 6. Button 4: AI Smart Vendor Intelligence
  await test('Button 4: AI Smart Vendor Intelligence (POST /api/ai/smart-vendor-intelligence)', async () => {
    const payload = {
      targetCultures: [profile.partner1Community || 'Parsi', profile.partner2Community || 'Punjabi'],
      budget: 15000000
    };
    const res = await makeRequest('POST', '/api/ai/smart-vendor-intelligence', payload, coupleToken);
    if (res.status !== 200 || !res.data.success || !res.data.result) {
      throw new Error(`Vendor intelligence failed: ${JSON.stringify(res.data)}`);
    }
    const r = res.data.result;
    if (!r.topRecommendations || !Array.isArray(r.topRecommendations) || r.topRecommendations.length === 0) {
      throw new Error('Result missing topRecommendations array');
    }
    console.log(`       Evaluated: ${r.evaluatedCount} vendors, Top: ${r.topRecommendations[0].name} (${r.topRecommendations[0].suitabilityScore}%)`);
  });

  // 7. Button 5: AI Budget & Timeline Optimizer
  await test('Button 5: AI Budget & Timeline Optimizer (POST /api/ai/budget-timeline-optimizer)', async () => {
    const payload = {
      totalBudget: 15000000,
      currentExpenses: [],
      guestCount: Number(profile.guestCount) || 350
    };
    const res = await makeRequest('POST', '/api/ai/budget-timeline-optimizer', payload, coupleToken);
    if (res.status !== 200 || !res.data.success || !res.data.result) {
      throw new Error(`Budget optimizer failed: ${JSON.stringify(res.data)}`);
    }
    const r = res.data.result;
    if (!r.projectedTotalSavings || !r.recommendedAllocations || !r.optimizationsIdentified) {
      throw new Error('Result missing required fields in Budget Optimizer schema');
    }
    console.log(`       Projected Savings: ${r.projectedTotalSavings}, Efficiency: ${r.budgetHealthScore}`);
  });

  // 8. Button 6: AI Digital Wedding Twin
  await test('Button 6: AI Digital Wedding Twin (POST /api/ai/digital-wedding-twin)', async () => {
    const payload = {
      weddingProfile: profile,
      timelineEvents: [],
      guests: []
    };
    const res = await makeRequest('POST', '/api/ai/digital-wedding-twin', payload, coupleToken);
    if (res.status !== 200 || !res.data.success || !res.data.result) {
      throw new Error(`Digital wedding twin failed: ${JSON.stringify(res.data)}`);
    }
    const r = res.data.result;
    if (!r.overallReliabilityIndex || !r.riskAssessment || !r.simulatedFlowMetrics) {
      throw new Error('Result missing required fields in Digital Twin schema');
    }
    console.log(`       Reliability Index: ${r.overallReliabilityIndex}, Status: ${r.simulationStatus}`);
  });

  // 9. Existing AI Concierge API Verification
  await test('Verify AI Concierge Chatbot API (POST /api/concierge/chat)', async () => {
    const payload = {
      message: 'What are the sacred rituals for Parsi and Punjabi weddings?',
      context: {
        coupleName: 'Aria & Kabir',
        partner1Community: 'Parsi',
        partner2Community: 'Punjabi'
      }
    };
    const res = await makeRequest('POST', '/api/concierge/chat', payload, coupleToken);
    if (res.status !== 200 || !res.data.success || !res.data.message) {
      throw new Error(`AI Concierge failed: ${JSON.stringify(res.data)}`);
    }
    console.log(`       Concierge Response: "${res.data.message.substring(0, 80)}..."`);
  });

  console.log('\n=================================================================');
  console.log(`FINAL RESULT: ${passed} PASSED | ${failed} FAILED`);
  console.log('=================================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

run().catch(err => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
