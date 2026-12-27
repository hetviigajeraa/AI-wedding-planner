/**
 * Comprehensive Verification Suite for Admin Dashboard & Role Enforcement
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
  console.log('✦ VERIFYING ADMIN ATELIER DASHBOARD APIS & ROLE SECURITY GUARDS');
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

  let adminToken = '';
  let coupleToken = '';

  // 1. Admin Login
  await test('1. Admin Login & Token Verification (POST /api/auth/login)', async () => {
    const res = await makeRequest('POST', '/api/auth/login', {
      email: 'admin@heritageharmony.com',
      password: 'AdminSecret2026!'
    });
    if (res.status !== 200 || !res.data.token || res.data.user.role !== 'admin') {
      throw new Error(`Admin login failed: ${JSON.stringify(res.data)}`);
    }
    adminToken = res.data.token;
    console.log(`       Admin Authenticated: ${res.data.user.name} (Role: ${res.data.user.role})`);
  });

  // 2. Couple Login for security comparison
  await test('2. Couple Login for Security Testing (POST /api/auth/login)', async () => {
    const res = await makeRequest('POST', '/api/auth/login', {
      email: 'couple@heritageharmony.com',
      password: 'Password123!'
    });
    if (res.status !== 200 || !res.data.token || res.data.user.role !== 'user') {
      throw new Error(`Couple login failed: ${JSON.stringify(res.data)}`);
    }
    coupleToken = res.data.token;
    console.log(`       Couple Authenticated: ${res.data.user.name} (Role: ${res.data.user.role})`);
  });

  // 3. Admin Stats (Dashboard Overview)
  await test('3. Admin Overview Statistics (GET /api/admin/stats)', async () => {
    const res = await makeRequest('GET', '/api/admin/stats', null, adminToken);
    if (res.status !== 200 || !res.data.stats) {
      throw new Error(`Failed to retrieve admin stats: ${JSON.stringify(res.data)}`);
    }
    const s = res.data.stats;
    console.log(`       Users: ${s.totalUsers} | Weddings: ${s.totalWeddings} | Vendors: ${s.totalVendors} | Guests: ${s.totalGuests}`);
    console.log(`       Enquiries: ${s.totalEnquiries} | Consultations: ${s.totalConsultations} | Budget: ₹${s.totalBudgetTracked}`);
  });

  // 4. Admin Users Directory
  await test('4. Users Directory Fetch (GET /api/admin/users)', async () => {
    const res = await makeRequest('GET', '/api/admin/users', null, adminToken);
    if (res.status !== 200 || !res.data.users || !Array.isArray(res.data.users)) {
      throw new Error(`Failed to fetch users: ${JSON.stringify(res.data)}`);
    }
    console.log(`       Users Retrieved: ${res.data.count} registered accounts`);
  });

  // 5. Enquiries Management
  await test('5. Enquiries Registry Fetch (GET /api/enquiries)', async () => {
    const res = await makeRequest('GET', '/api/enquiries', null, adminToken);
    if (res.status !== 200 || !res.data.enquiries) {
      throw new Error(`Failed to fetch enquiries: ${JSON.stringify(res.data)}`);
    }
    console.log(`       Enquiries Retrieved: ${res.data.count} client inquiries`);
  });

  // 6. Consultations Management
  await test('6. Consultation Bookings Fetch (GET /api/enquiries/consultations)', async () => {
    const res = await makeRequest('GET', '/api/enquiries/consultations', null, adminToken);
    if (res.status !== 200 || !res.data.consultations) {
      throw new Error(`Failed to fetch consultations: ${JSON.stringify(res.data)}`);
    }
    console.log(`       Consultations Retrieved: ${res.data.count} booked appointments`);
  });

  // 7. Vendors Catalog
  await test('7. Vendors Atelier Catalog Fetch (GET /api/vendors)', async () => {
    const res = await makeRequest('GET', '/api/vendors', null, adminToken);
    if (res.status !== 200 || !res.data.vendors) {
      throw new Error(`Failed to fetch vendors: ${JSON.stringify(res.data)}`);
    }
    console.log(`       Vendors Retrieved: ${res.data.count} ateliers`);
  });

  // 8. Rituals Catalog
  await test('8. Rituals Knowledge Base Fetch (GET /api/rituals)', async () => {
    const res = await makeRequest('GET', '/api/rituals', null, adminToken);
    if (res.status !== 200 || !res.data.rituals) {
      throw new Error(`Failed to fetch rituals: ${JSON.stringify(res.data)}`);
    }
    console.log(`       Rituals Retrieved: ${res.data.count} sacred ceremonies`);
  });

  // 9. Destinations Catalog
  await test('9. Destinations Catalog Fetch (GET /api/destinations)', async () => {
    const res = await makeRequest('GET', '/api/destinations', null, adminToken);
    if (res.status !== 200 || !res.data.destinations) {
      throw new Error(`Failed to fetch destinations: ${JSON.stringify(res.data)}`);
    }
    console.log(`       Destinations Retrieved: ${res.data.count} royal venues`);
  });

  // 10. Role Security Enforcement: Non-admin couple trying to access admin stats
  await test('10. Security Guard: Reject Couple Access to Admin Stats (403 Forbidden)', async () => {
    const res = await makeRequest('GET', '/api/admin/stats', null, coupleToken);
    if (res.status !== 403) {
      throw new Error(`Expected 403 Forbidden, got status ${res.status}`);
    }
    console.log(`       Correctly Blocked: 403 Forbidden for role 'user'`);
  });

  // 11. Role Security Enforcement: Non-admin couple trying to access users directory
  await test('11. Security Guard: Reject Couple Access to Users Directory (403 Forbidden)', async () => {
    const res = await makeRequest('GET', '/api/admin/users', null, coupleToken);
    if (res.status !== 403) {
      throw new Error(`Expected 403 Forbidden, got status ${res.status}`);
    }
    console.log(`       Correctly Blocked: 403 Forbidden for role 'user'`);
  });

  // 12. Role Security Enforcement: Non-admin couple trying to access enquiries
  await test('12. Security Guard: Reject Couple Access to Enquiries (403 Forbidden)', async () => {
    const res = await makeRequest('GET', '/api/enquiries', null, coupleToken);
    if (res.status !== 403) {
      throw new Error(`Expected 403 Forbidden, got status ${res.status}`);
    }
    console.log(`       Correctly Blocked: 403 Forbidden for role 'user'`);
  });

  // 13. Role Security Enforcement: Non-admin couple trying to access consultations
  await test('13. Security Guard: Reject Couple Access to Consultations (403 Forbidden)', async () => {
    const res = await makeRequest('GET', '/api/enquiries/consultations', null, coupleToken);
    if (res.status !== 403) {
      throw new Error(`Expected 403 Forbidden, got status ${res.status}`);
    }
    console.log(`       Correctly Blocked: 403 Forbidden for role 'user'`);
  });

  // 14. Unauthenticated Access Blocked
  await test('14. Security Guard: Reject Unauthenticated Access (401 Unauthorized)', async () => {
    const res = await makeRequest('GET', '/api/admin/stats', null, null);
    if (res.status !== 401) {
      throw new Error(`Expected 401 Unauthorized, got status ${res.status}`);
    }
    console.log(`       Correctly Blocked: 401 Unauthorized with no token`);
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
