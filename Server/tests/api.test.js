import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';

process.env.NODE_ENV = 'test';

const { default: app } = await import('../server.js');
const { default: connectDB } = await import('../config/db.js');

await connectDB();

const server = http.createServer(app);
await new Promise((resolve) => server.listen(0, resolve));
const { port } = server.address();
const BASE = `http://127.0.0.1:${port}/api`;

async function request(method, path, { token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { status: res.status, json, headers: res.headers };
}

let passed = 0;
function check(label, fn) {
  fn();
  passed += 1;
  console.log(`  [PASS ${String(passed).padStart(2, '0')}] ${label}`);
}

try {
  console.log('Running AgriTech End-to-End API Integration Tests...\n');

  // 1. Health check
  const health = await request('GET', '/health');
  check('GET /api/health returns 200 and database=project5', () => {
    assert.equal(health.status, 200);
    assert.equal(health.json.status, 'ok');
    assert.equal(health.json.database, 'project5');
  });

  // 2. Farmer login
  const farmerLogin = await request('POST', '/users/login', {
    body: { email: 'ravi@agritech.demo', password: 'Farmer@123' },
  });
  check('POST /api/users/login authenticates seeded farmer (Ravi Kumar)', () => {
    assert.equal(farmerLogin.status, 200);
    assert.ok(farmerLogin.json.token);
    assert.equal(farmerLogin.json.user.role, 'farmer');
  });
  const farmerToken = farmerLogin.json.token;

  // 3. Expert & Admin logins
  const expertLogin = await request('POST', '/users/login', {
    body: { email: 'expert@agritech.demo', password: 'Expert@123' },
  });
  const adminLogin = await request('POST', '/users/login', {
    body: { email: 'admin@agritech.demo', password: 'Admin@123' },
  });
  check('Expert and Admin demo accounts authenticate with distinct JWT tokens', () => {
    assert.equal(expertLogin.status, 200);
    assert.equal(expertLogin.json.user.role, 'expert');
    assert.equal(adminLogin.status, 200);
    assert.equal(adminLogin.json.user.role, 'admin');
  });
  const expertToken = expertLogin.json.token;
  const adminToken = adminLogin.json.token;

  // 4. Duplicate registration guard (409)
  const dupReg = await request('POST', '/users/register', {
    body: { name: 'Dup Ravi', email: 'ravi@agritech.demo', password: 'Password123' },
  });
  check('POST /api/users/register blocks duplicate email with HTTP 409', () => {
    assert.equal(dupReg.status, 409);
  });

  // 5. Unauthenticated access rejected (401)
  const unauthFarms = await request('GET', '/farms');
  check('GET /api/farms without JWT returns HTTP 401', () => {
    assert.equal(unauthFarms.status, 401);
  });

  // 6. RBAC guard: Farmer cannot access Admin Users endpoint (403)
  const rbacUsers = await request('GET', '/admin/users', { token: farmerToken });
  check('RBAC blocks farmer from GET /api/admin/users with HTTP 403', () => {
    assert.equal(rbacUsers.status, 403);
  });

  // 7. RBAC guard: Farmer cannot create marketplace product (403)
  const rbacProduct = await request('POST', '/products', {
    token: farmerToken,
    body: { name: 'Illegal Item', category: 'Seeds', price: 100, description: 'Blocked' },
  });
  check('RBAC blocks farmer from POST /api/products with HTTP 403', () => {
    assert.equal(rbacProduct.status, 403);
  });

  // 8. Farm CRUD lifecycle
  const newFarm = await request('POST', '/farms', {
    token: farmerToken,
    body: {
      name: 'Integration Test Organic Block',
      location: 'Secunderabad Test Valley',
      areaSize: 4.5,
      soilType: 'Loamy',
      irrigationMethod: 'Drip',
      primaryCrop: 'Wheat',
    },
  });
  check('POST /api/farms creates farm for authenticated farmer', () => {
    assert.equal(newFarm.status, 201);
    assert.equal(newFarm.json.farm.areaSize, 4.5);
  });
  const createdFarmId = newFarm.json.farm._id;

  // 9. Crop creation & treatment logging
  const newCrop = await request('POST', '/crops', {
    token: farmerToken,
    body: {
      farm: createdFarmId,
      cropName: 'Wheat',
      variety: 'Test Sharbati',
      cropType: 'Cereal',
      quantity: 4,
      unit: 'acres',
      growthStage: 'Vegetative',
      plantedDate: '2026-11-01',
      estimatedHarvestDate: '2027-03-15',
    },
  });
  check('POST /api/crops creates crop linked to farm', () => {
    assert.equal(newCrop.status, 201);
    assert.equal(newCrop.json.crop.cropName, 'Wheat');
  });
  const createdCropId = newCrop.json.crop._id;

  const treatment = await request('POST', `/crops/${createdCropId}/treatments`, {
    token: farmerToken,
    body: { type: 'Fertilizer', product: 'Neem Urea', dosage: '35 kg/acre', notes: 'Integration test' },
  });
  check('POST /api/crops/:id/treatments logs field treatment history', () => {
    assert.equal(treatment.status, 201);
    assert.equal(treatment.json.crop.treatmentsApplied.length, 1);
  });

  // 10. Innovation #1: Precision Agro-Advisory Soil Health Engine
  const soilRes = await request('POST', '/soil-reports', {
    token: farmerToken,
    body: {
      farm: createdFarmId,
      cropName: 'Wheat',
      ph: 5.4,
      moisture: 32,
      nitrogen: 55,
      phosphorus: 25,
      potassium: 20,
      organicCarbon: 0.55,
      precipitationMm: 0,
      temperature: 35,
      humidity: 40,
    },
  });
  check('POST /api/soil-reports computes Soil Health Index, NPK dosages, irrigation & ROI', () => {
    assert.equal(soilRes.status, 201);
    const r = soilRes.json.report;
    assert.ok(r.soilHealthScore >= 0 && r.soilHealthScore <= 100);
    assert.ok(r.fertilizerPlan.length >= 3);
    assert.ok(r.irrigationPlan.schedule.length > 5);
    assert.ok(r.roiProjection.estimatedRevenue > 0);
  });
  const soilId = soilRes.json.report._id;

  // 11. Expert reviews farmer soil report
  const soilReview = await request('PATCH', `/soil-reports/${soilId}/review`, {
    token: expertToken,
    body: { expertNote: 'Verified: apply lime 2 weeks prior and increase drip pulse.' },
  });
  check('PATCH /api/soil-reports/:id/review allows Field Expert agronomic sign-off', () => {
    assert.equal(soilReview.status, 200);
    assert.ok(soilReview.json.report.expertNote.includes('lime'));
  });

  // 12. Real-time Weather API endpoint
  const weatherRes = await request('GET', '/weather?city=Hyderabad');
  check('GET /api/weather?city=Hyderabad returns live meteorological + agro advisory payload', () => {
    assert.equal(weatherRes.status, 200);
    assert.ok(typeof weatherRes.json.weather.temperature === 'number');
    assert.ok(Array.isArray(weatherRes.json.weather.forecast5Day));
    assert.ok(weatherRes.json.weather.agroAdvisory.length > 0);
  });

  // 13. Crop Guides catalog
  const guidesRes = await request('GET', '/crop-guides');
  check('GET /api/crop-guides returns seeded crop encyclopedia (>= 6 crops)', () => {
    assert.equal(guidesRes.status, 200);
    assert.ok(guidesRes.json.guides.length >= 6);
  });

  // 14. Marketplace Booking: Authoritative server-side pricing + atomic stock sync
  const productsRes = await request('GET', '/products');
  const testProd = productsRes.json.products[0];
  const initialStock = testProd.stock;

  const bookingRes = await request('POST', '/bookings', {
    token: farmerToken,
    body: {
      productId: testProd._id,
      farmId: createdFarmId,
      quantity: 2,
      totalAmount: 1, // Attempted client-side price tampering — must be ignored by server!
    },
  });
  check('POST /api/bookings enforces server-side pricing (ignores client tamper) & decrements stock', async () => {
    assert.equal(bookingRes.status, 201);
    const expectedTotal = testProd.price * 2 + 45;
    assert.equal(bookingRes.json.booking.totalAmount, expectedTotal);
    assert.ok(bookingRes.json.booking.bookingCode.startsWith('AGR-'));
  });
  const afterBookProd = await request('GET', `/products/${testProd._id}`);
  check('Product stock atomically decremented by booked quantity', () => {
    assert.equal(afterBookProd.json.product.stock, initialStock - 2);
  });

  // 15. Cancel booking restores inventory atomically
  const cancelRes = await request('PATCH', `/bookings/${bookingRes.json.booking._id}/status`, {
    token: farmerToken,
    body: { status: 'cancelled' },
  });
  const afterCancelProd = await request('GET', `/products/${testProd._id}`);
  check('PATCH /api/bookings/:id/status cancellation restores product stock atomically', () => {
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.json.booking.status, 'cancelled');
    assert.equal(afterCancelProd.json.product.stock, initialStock);
  });

  // 16. Pest Alert report & Expert verification
  const alertRes = await request('POST', '/pest-alerts', {
    token: farmerToken,
    body: {
      title: 'Test Aphid Cluster',
      cropAffected: 'Wheat',
      region: 'Secunderabad',
      severity: 'medium',
      symptoms: 'Sticky honeydew on flag leaves',
    },
  });
  const alertVerify = await request('PATCH', `/pest-alerts/${alertRes.json.alert._id}`, {
    token: expertToken,
    body: { status: 'monitoring', recommendedTreatment: 'Spray Neem Oil 1500 PPM' },
  });
  check('Pest Alert reporting by farmer + verification by expert succeeds', () => {
    assert.equal(alertRes.status, 201);
    assert.equal(alertVerify.status, 200);
    assert.equal(alertVerify.json.alert.status, 'monitoring');
  });

  // 17. Community Forum post + expert verified reply
  const forumRes = await request('POST', '/forum', {
    token: farmerToken,
    body: {
      title: 'Integration test soil pH question',
      category: 'Soil Health',
      cropTag: 'Wheat',
      content: 'How soon before sowing should agricultural lime be incorporated?',
    },
  });
  const replyRes = await request('POST', `/forum/${forumRes.json.post._id}/replies`, {
    token: expertToken,
    body: { content: 'Incorporate 14 days before sowing with light irrigation.' },
  });
  check('Forum discussion creation + verified expert reply sets isExpertVerified & isResolved', () => {
    assert.equal(forumRes.status, 201);
    assert.equal(replyRes.status, 201);
    assert.equal(replyRes.json.post.isResolved, true);
    assert.equal(replyRes.json.post.replies[0].isExpertVerified, true);
  });

  // 18. MongoDB Aggregation Analytics + CSV Export + Audit Logs
  const analyticsRes = await request('GET', '/admin/analytics', { token: adminToken });
  const csvRes = await request('GET', '/admin/analytics/export', { token: adminToken });
  const auditRes = await request('GET', '/admin/audit-logs', { token: adminToken });
  check('MongoDB Aggregation Analytics, CSV Export, and Immutable Audit Logs return valid payloads', () => {
    assert.equal(analyticsRes.status, 200);
    assert.ok(analyticsRes.json.summary.totalUsers >= 4);
    assert.ok(Array.isArray(analyticsRes.json.cropYieldByType));
    assert.equal(csvRes.status, 200);
    assert.ok(csvRes.json.raw.includes('Crop Name,Variety'));
    assert.equal(auditRes.status, 200);
    assert.ok(auditRes.json.logs.length > 0);
  });

  // Cleanup test farm/crop
  await request('DELETE', `/crops/${createdCropId}`, { token: farmerToken });
  await request('DELETE', `/farms/${createdFarmId}`, { token: farmerToken });

  console.log(`\nALL ${passed} INTEGRATION ASSERTIONS PASSED (100%)!`);
  server.close();
  await mongoose.connection.close();
  process.exit(0);
} catch (error) {
  console.error('\nTEST FAILURE:', error);
  server.close();
  await mongoose.connection.close();
  process.exit(1);
}

