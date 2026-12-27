/**
 * HERITAGE & HARMONY — COMPLETE REST API VERIFICATION SUITE
 * Automatically verifies all 12 modules, authentication, AI systems, and admin flows.
 */

const http = require('http');
const { app, startServer } = require('./index');

let userToken = '';
let adminToken = '';

function request(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, raw: body });
        }
      });
    });
    req.on('error', reject);
    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

function makeReq(method, path, body = null, token = null) {
  const headers = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return request({
    host: 'localhost',
    port: 5000,
    path,
    method,
    headers
  }, body);
}

async function runTests() {
  console.log('========================================================');
  console.log('STARTING COMPLETE HERITAGE & HARMONY API TEST SUITE');
  console.log('========================================================\n');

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

  // 1. Health
  await test('System Health Endpoint (GET /api/health)', async () => {
    const res = await makeReq('GET', '/api/health');
    if (res.status !== 200 || res.data.status !== 'ONLINE') {
      throw new Error(`Expected status 200 ONLINE, got ${res.status}`);
    }
  });

  // 2. Authentication
  await test('User Login (POST /api/auth/login)', async () => {
    const res = await makeReq('POST', '/api/auth/login', {
      email: 'couple@heritageharmony.com',
      password: 'Password123!'
    });
    if (res.status !== 200 || !res.data.token) {
      throw new Error(`Login failed with status ${res.status}`);
    }
    userToken = res.data.token;
  });

  await test('Admin Login (POST /api/auth/login)', async () => {
    const res = await makeReq('POST', '/api/auth/login', {
      email: 'admin@heritageharmony.com',
      password: 'AdminSecret2026!'
    });
    if (res.status !== 200 || res.data.user.role !== 'admin') {
      throw new Error(`Admin login failed: ${JSON.stringify(res.data)}`);
    }
    adminToken = res.data.token;
  });

  await test('User Profile Verification (GET /api/auth/me)', async () => {
    const res = await makeReq('GET', '/api/auth/me', null, userToken);
    if (res.status !== 200 || !res.data.user.email) {
      throw new Error(`Profile check failed with status ${res.status}`);
    }
  });

  // 3. Wedding Profile
  await test('Wedding Profile (GET /api/wedding/profile)', async () => {
    const res = await makeReq('GET', '/api/wedding/profile', null, userToken);
    if (res.status !== 200 || !res.data.profile.partner1Name) {
      throw new Error(`Failed to load wedding profile: ${res.status}`);
    }
  });

  // 4. Rituals
  await test('Rituals Knowledge Base (GET /api/rituals)', async () => {
    const res = await makeReq('GET', '/api/rituals');
    if (res.status !== 200 || !res.data.rituals.length) {
      throw new Error(`Failed to retrieve rituals`);
    }
  });

  await test('Combined Ritual Fusion Plan (POST /api/rituals/fusion-plan)', async () => {
    const res = await makeReq('POST', '/api/rituals/fusion-plan', {
      partner1Community: 'Parsi',
      partner2Community: 'Punjabi'
    });
    if (res.status !== 200 || !res.data.plan) {
      throw new Error(`Failed to generate fusion ritual plan`);
    }
  });

  // 5. Vendors
  await test('Vendors Catalog (GET /api/vendors)', async () => {
    const res = await makeReq('GET', '/api/vendors');
    if (res.status !== 200 || !res.data.vendors.length) {
      throw new Error(`Failed to load vendors catalog`);
    }
  });

  await test('Smart Vendor Recommendations (GET /api/vendors/recommendations)', async () => {
    const res = await makeReq('GET', '/api/vendors/recommendations?culture1=Parsi&culture2=Punjabi');
    if (res.status !== 200 || !res.data.recommendations) {
      throw new Error(`Failed to get vendor recommendations`);
    }
  });

  // 6. Budget
  await test('Budget & Expenses Ledger (GET /api/budget)', async () => {
    const res = await makeReq('GET', '/api/budget', null, userToken);
    if (res.status !== 200 || !res.data.budget.expenses) {
      throw new Error(`Failed to retrieve budget ledger`);
    }
  });

  await test('Add Budget Expense (POST /api/budget/expense)', async () => {
    const res = await makeReq('POST', '/api/budget/expense', {
      title: 'Royal Vintage Car Transport',
      category: 'Logistics',
      plannedAmount: 85000,
      actualAmount: 80000,
      paid: true
    }, userToken);
    if (res.status !== 201 || !res.data.expense) {
      throw new Error(`Failed to add expense`);
    }
  });

  // 7. Guests
  await test('Guests Ledger & RSVP Stats (GET /api/guests & /api/guests/stats)', async () => {
    const res1 = await makeReq('GET', '/api/guests', null, userToken);
    const res2 = await makeReq('GET', '/api/guests/stats');
    if (res1.status !== 200 || res2.status !== 200 || !res2.data.stats) {
      throw new Error(`Failed to retrieve guests or stats`);
    }
  });

  await test('Public RSVP Lookup (POST /api/guests/rsvp)', async () => {
    const res = await makeReq('POST', '/api/guests/rsvp', {
      name: 'Ratan Davar'
    });
    if (res.status !== 200 || !res.data.guest) {
      throw new Error(`Failed public RSVP lookup`);
    }
  });

  // 8. Timeline
  await test('Timeline Schedule (GET /api/timeline & POST /api/timeline/generate)', async () => {
    const res = await makeReq('POST', '/api/timeline/generate', {
      partner1Community: 'Parsi',
      partner2Community: 'Punjabi'
    }, userToken);
    if (res.status !== 200 || !res.data.timeline.length) {
      throw new Error(`Failed to generate timeline schedule`);
    }
  });

  // 9. Destinations
  await test('Destinations Catalog (GET /api/destinations)', async () => {
    const res = await makeReq('GET', '/api/destinations');
    if (res.status !== 200 || !res.data.destinations.length) {
      throw new Error(`Failed to fetch destinations`);
    }
  });

  // 10. Enquiries & Consultations
  await test('Submit Contact Enquiry (POST /api/enquiries)', async () => {
    const res = await makeReq('POST', '/api/enquiries', {
      name: 'Aaditya Rao',
      email: 'aaditya@example.com',
      tradition: 'Kannada + Bengali',
      message: 'Looking to organize our wedding in Kumarakom backwaters.'
    });
    if (res.status !== 201 || !res.data.enquiry) {
      throw new Error(`Failed to submit enquiry`);
    }
  });

  await test('Book Consultation (POST /api/enquiries/consultations)', async () => {
    const res = await makeReq('POST', '/api/enquiries/consultations', {
      name: 'Aaditya Rao',
      email: 'aaditya@example.com',
      phone: '+91 99887 76655',
      preferredDate: '2026-10-05',
      traditions: 'Kannada + Bengali'
    });
    if (res.status !== 201 || !res.data.consultation) {
      throw new Error(`Failed to book consultation`);
    }
  });

  // 11. Admin Statistics
  await test('Admin Statistics Guard & Summary (GET /api/admin/stats)', async () => {
    const res = await makeReq('GET', '/api/admin/stats', null, adminToken);
    if (res.status !== 200 || !res.data.stats.totalUsers) {
      throw new Error(`Failed to retrieve admin stats`);
    }
  });

  // 12. 6 Cognitive Heritage Systems
  await test('AI Cultural Fusion Engine (POST /api/ai/cultural-fusion-engine)', async () => {
    const res = await makeReq('POST', '/api/ai/cultural-fusion-engine', {});
    if (res.status !== 200 || !res.data.result.ceremonyStrategy) {
      throw new Error(`Fusion engine failed`);
    }
  });

  await test('AI Ritual Intelligence (POST /api/ai/ritual-intelligence)', async () => {
    const res = await makeReq('POST', '/api/ai/ritual-intelligence', {});
    if (res.status !== 200 || !res.data.result.conflictResolutionReport) {
      throw new Error(`Ritual intelligence failed`);
    }
  });

  await test('AI Family Harmony (POST /api/ai/family-harmony)', async () => {
    const res = await makeReq('POST', '/api/ai/family-harmony', {});
    if (res.status !== 200 || !res.data.result.familyDiplomacyPlan) {
      throw new Error(`Family harmony failed`);
    }
  });

  await test('AI Smart Vendor Intelligence (POST /api/ai/smart-vendor-intelligence)', async () => {
    const res = await makeReq('POST', '/api/ai/smart-vendor-intelligence', {});
    if (res.status !== 200 || !res.data.result.topRecommendations) {
      throw new Error(`Vendor intelligence failed`);
    }
  });

  await test('AI Budget & Timeline Optimizer (POST /api/ai/budget-timeline-optimizer)', async () => {
    const res = await makeReq('POST', '/api/ai/budget-timeline-optimizer', {});
    if (res.status !== 200 || !res.data.result.optimizationsIdentified) {
      throw new Error(`Budget optimizer failed`);
    }
  });

  await test('AI Digital Wedding Twin (POST /api/ai/digital-wedding-twin)', async () => {
    const res = await makeReq('POST', '/api/ai/digital-wedding-twin', {});
    if (res.status !== 200 || !res.data.result.riskAssessment) {
      throw new Error(`Digital twin failed`);
    }
  });

  // 13. AI Concierge
  await test('AI Concierge Chatbot (POST /api/concierge/chat)', async () => {
    const res = await makeReq('POST', '/api/concierge/chat', {
      message: 'How do we coordinate sacred rituals for both Punjabi and Tamil traditions?'
    });
    if (res.status !== 200 || !res.data.message) {
      throw new Error(`AI Concierge failed`);
    }
  });

  console.log('\n========================================================');
  console.log(`TEST RESULTS: ${passed} PASSED | ${failed} FAILED`);
  console.log('========================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

// Start backend server in-process and run tests
startServer().then(() => {
  setTimeout(() => {
    runTests().then(() => {
      console.log('All backend API tests finished successfully!');
      process.exit(0);
    }).catch(err => {
      console.error('Fatal test runner error:', err);
      process.exit(1);
    });
  }, 1000);
});
