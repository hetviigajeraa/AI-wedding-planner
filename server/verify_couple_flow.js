// Automated Verification: Couple Dashboard Data Flow & Security Guard Suite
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

async function runCoupleVerification() {
  console.log('\n=================================================================');
  console.log('✦ VERIFYING COUPLE DASHBOARD REAL DATA & SECURITY ISOLATION');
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
    // 1. Authenticate as Couple
    const coupleLogin = await request('POST', '/api/auth/login', {
      email: 'couple@heritageharmony.com',
      password: 'Password123!'
    });
    assert(coupleLogin.status === 200 && coupleLogin.data.token, '1. Couple Login & Token Acquisition');
    const coupleToken = coupleLogin.data.token;
    const coupleHeaders = { 'Authorization': `Bearer ${coupleToken}` };

    // 2. Fetch Couple Profile (names, date, location, guest count, budget)
    const profRes = await request('GET', '/api/wedding/profile', null, coupleHeaders);
    assert(profRes.status === 200 && profRes.data.success, '2. Fetch Real Stored Wedding Profile');
    const prof = profRes.data.profile;
    assert(prof.partner1Name === 'Aria Davar' && prof.partner2Name === 'Kabir Oberoi', '3. Profile Couple Names: Aria Davar & Kabir Oberoi');
    assert(prof.weddingDate === '2026-11-28', '4. Profile Wedding Date: 2026-11-28');
    assert(prof.city === 'Udaipur' && prof.state === 'Rajasthan', '5. Profile Location: Udaipur, Rajasthan');
    assert(prof.guestCount === '350', '6. Profile Guest Count: 350');
    assert(prof.selectedRituals && prof.selectedRituals.length >= 5, '7. Profile Selected Rituals: Sacred Rites Chosen');

    // 3. Fetch Real Budget Ledger
    const budRes = await request('GET', '/api/budget', null, coupleHeaders);
    assert(budRes.status === 200 && budRes.data.success, '8. Fetch Real Budget Ledger');
    const budget = budRes.data.budget;
    assert(budget.totalBudget === 15000000, '9. Total Budget: ₹1,50,00,000 (1.5 Crore)');
    assert(budget.expenses && budget.expenses.length > 0, '10. Active Expenses Stored in Ledger');

    // 4. Fetch Real Guests & Stats
    const gstRes = await request('GET', '/api/guests', null, coupleHeaders);
    assert(gstRes.status === 200 && gstRes.data.guests && gstRes.data.guests.length >= 10, '11. Real Guest Registry: Active Confirmed Guests');
    const statsRes = await request('GET', '/api/guests/stats', null, coupleHeaders);
    assert(statsRes.status === 200 && statsRes.data.stats && statsRes.data.stats.rsvp.Attending >= 8, '12. Guest RSVP Attending Count: Active Attending Guests');

    // 5. Fetch Real Timeline Events
    const timeRes = await request('GET', '/api/timeline', null, coupleHeaders);
    assert(timeRes.status === 200 && timeRes.data.timeline && timeRes.data.timeline.length === 6, '13. Celebration Timeline: 6 Scheduled Events');

    // 6. Security Isolation: Verify Couple CANNOT Access Admin Data
    const adminStatsAttempt = await request('GET', '/api/admin/stats', null, coupleHeaders);
    assert(adminStatsAttempt.status === 403, '14. Security Shield: Couple Blocked From Admin Stats (403 Forbidden)');

    const adminUsersAttempt = await request('GET', '/api/admin/users', null, coupleHeaders);
    assert(adminUsersAttempt.status === 403, '15. Security Shield: Couple Blocked From Users Directory (403 Forbidden)');

    const adminEnquiriesAttempt = await request('GET', '/api/enquiries', null, coupleHeaders);
    assert(adminEnquiriesAttempt.status === 403, '16. Security Shield: Couple Blocked From Enquiries (403 Forbidden)');

  } catch (err) {
    console.error('Error during couple verification:', err);
    failed++;
  }

  console.log('\n=================================================================');
  console.log(`FINAL RESULT: ${passed} PASSED | ${failed} FAILED`);
  console.log('=================================================================\n');

  if (failed > 0) process.exit(1);
}

runCoupleVerification();
