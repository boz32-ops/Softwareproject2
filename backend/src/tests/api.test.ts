import test, { describe, before, after } from 'node:test';
import assert from 'node:assert';
import http from 'http';

let createApp: typeof import('../app.js').createApp;
let connectDB: typeof import('../config/db.js').connectDB;
let disconnectDB: typeof import('../config/db.js').disconnectDB;
let User: typeof import('../models/User.js').User;
let Report: typeof import('../models/Report.js').Report;
let Vote: typeof import('../models/Vote.js').Vote;
let AuditLog: typeof import('../models/AuditLog.js').AuditLog;
let Notification: typeof import('../models/Notification.js').Notification;

let server: http.Server;
let baseUrl: string;

let adminToken: string;
let residentToken: string;
let otherResidentToken: string;
let testReportId: string;
let testReportObjectId: string;

before(async () => {
  process.env.USE_MEMORY_DB = 'true';
  process.env.PORT = '5055';

  const [appModule, dbModule, userModule, reportModule, voteModule, auditLogModule, notificationModule] =
    await Promise.all([
      import('../app.js'),
      import('../config/db.js'),
      import('../models/User.js'),
      import('../models/Report.js'),
      import('../models/Vote.js'),
      import('../models/AuditLog.js'),
      import('../models/Notification.js'),
    ]);

  createApp = appModule.createApp;
  connectDB = dbModule.connectDB;
  disconnectDB = dbModule.disconnectDB;
  User = userModule.User;
  Report = reportModule.Report;
  Vote = voteModule.Vote;
  AuditLog = auditLogModule.AuditLog;
  Notification = notificationModule.Notification;

  await connectDB();

  // Clear collections for test isolation
  await Promise.all([
    User.deleteMany({}),
    Report.deleteMany({}),
    Vote.deleteMany({}),
    AuditLog.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  const app = createApp();
  server = app.listen(5055);
  baseUrl = 'http://localhost:5055/api';
});

after(async () => {
  if (server) {
    server.close();
  }
  await disconnectDB();
});

describe('1. Authentication & Security Tests', () => {
  test('POST /auth/register - Resident registration succeeds', async () => {
    const res = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Resident',
        email: 'resident_test@example.com',
        password: 'Password123!',
        area: 'Mirpur-2',
        district: 'Dhaka',
      }),
    });

    const data: any = await res.json();
    assert.strictEqual(res.status, 201);
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.user.role, 'resident');
    assert.ok(data.token);
    residentToken = data.token;
  });

  test('POST /auth/register - Privilege Escalation Prevention: cannot register as admin', async () => {
    const res = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Hacker Attempt',
        email: 'hacker@example.com',
        password: 'Password123!',
        area: 'Gulshan',
        role: 'administrator', // Disallowed in registration schema
      }),
    });

    // Zod schema defines role as undefined/optional, so either rejects or ignores
    assert.strictEqual(res.status, 400);
  });

  test('POST /auth/register - Rejects duplicate email', async () => {
    const res = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Duplicate Resident',
        email: 'resident_test@example.com',
        password: 'Password123!',
        area: 'Mirpur-2',
      }),
    });

    assert.strictEqual(res.status, 409);
  });

  test('POST /auth/login - Valid login returns JWT token', async () => {
    const res = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'resident_test@example.com',
        password: 'Password123!',
      }),
    });

    const data: any = await res.json();
    assert.strictEqual(res.status, 200);
    assert.ok(data.token);
  });

  test('Setup Admin and Second Resident Accounts', async () => {
    // Directly create admin and second resident in DB for test fixture
    const adminUser = await User.create({
      name: 'System Administrator',
      email: 'admin_test@example.com',
      password: 'AdminPassword123!',
      role: 'administrator',
      area: 'Gulshan-1',
    });

    const secondUser = await User.create({
      name: 'Second Resident',
      email: 'resident2_test@example.com',
      password: 'Password123!',
      role: 'resident',
      area: 'Dhanmondi',
    });

    // Login admin
    const adminRes = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'admin_test@example.com',
        password: 'AdminPassword123!',
      }),
    });
    const adminData: any = await adminRes.json();
    adminToken = adminData.token;

    // Login second resident
    const resident2Res = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'resident2_test@example.com',
        password: 'Password123!',
      }),
    });
    const resident2Data: any = await resident2Res.json();
    otherResidentToken = resident2Data.token;

    assert.ok(adminToken);
    assert.ok(otherResidentToken);
  });
});

describe('2. Report Creation & Validation Tests', () => {
  test('POST /reports - Validation fails if required fields are missing', async () => {
    const res = await fetch(`${baseUrl}/reports`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${residentToken}`,
      },
      body: JSON.stringify({
        title: 'Too short',
      }),
    });

    assert.strictEqual(res.status, 400);
  });

  test('POST /reports - Successfully creates report with unique reportId', async () => {
    const res = await fetch(`${baseUrl}/reports`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${residentToken}`,
      },
      body: JSON.stringify({
        title: 'Dangerous open manhole in Road 4',
        description: 'Deep uncovered manhole right in front of primary school gate. Serious hazard.',
        category: 'Drainage',
        priority: 'High',
        area: 'Mirpur-2',
        address: 'Road 4, Block B, Mirpur-2',
        latitude: 23.8055,
        longitude: 90.3644,
      }),
    });

    const data: any = await res.json();
    assert.strictEqual(res.status, 201);
    assert.strictEqual(data.success, true);
    assert.ok(data.report.reportId.startsWith('AE-'));
    assert.strictEqual(data.report.status, 'Submitted');
    assert.strictEqual(data.report.statusHistory.length, 1);

    testReportId = data.report.reportId;
    testReportObjectId = data.report._id;
  });

  test('POST /reports - Successfully creates report without optional coordinates', async () => {
    const res = await fetch(`${baseUrl}/reports`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${residentToken}`,
      },
      body: JSON.stringify({
        title: 'Broken street sign near park',
        description: 'The street sign has fallen down near the neighborhood park.',
        category: 'Other',
        area: 'Dhanmondi',
        address: 'Near the neighborhood park',
      }),
    });

    const data: any = await res.json();
    assert.strictEqual(res.status, 201);
    assert.strictEqual(data.success, true);
    assert.strictEqual(data.report.location, undefined);
  });

  test('POST /reports/check-duplicate - Detects potential duplicate report', async () => {
    const res = await fetch(`${baseUrl}/reports/check-duplicate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Open manhole danger near school',
        category: 'Drainage',
        area: 'Mirpur-2',
        latitude: 23.8056, // almost same coordinates
        longitude: 90.3645,
      }),
    });

    const data: any = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.hasPotentialDuplicates, true);
    assert.ok(data.duplicates.length >= 1);
  });
});

describe('3. Community Voting & Engagement Tests', () => {
  test('POST /reports/:id/vote - Resident can support a report (upvote)', async () => {
    const res = await fetch(`${baseUrl}/reports/${testReportObjectId}/vote`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${otherResidentToken}`,
      },
    });

    const data: any = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.hasUpvoted, true);
    assert.strictEqual(data.upvotesCount, 1);
  });

  test('POST /reports/:id/vote - Repeated vote unvotes (prevents multiple votes)', async () => {
    const res = await fetch(`${baseUrl}/reports/${testReportObjectId}/vote`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${otherResidentToken}`,
      },
    });

    const data: any = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.hasUpvoted, false);
    assert.strictEqual(data.upvotesCount, 0);
  });

  test('POST /reports/:id/comments - Can add comment and mark official status correctly', async () => {
    // Resident comment
    const resRes = await fetch(`${baseUrl}/reports/${testReportObjectId}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${otherResidentToken}`,
      },
      body: JSON.stringify({ content: 'I live nearby and saw an elder trip here yesterday.' }),
    });
    const resData: any = await resRes.json();
    assert.strictEqual(resRes.status, 201);
    assert.strictEqual(resData.comment.isOfficial, false);

    // Admin comment
    const adminRes = await fetch(`${baseUrl}/reports/${testReportObjectId}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ content: 'A maintenance barrier is being placed immediately.' }),
    });
    const adminData: any = await adminRes.json();
    assert.strictEqual(adminRes.status, 201);
    assert.strictEqual(adminData.comment.isOfficial, true);
  });
});

describe('4. Role-Based Access Control (RBAC) & Status Updates', () => {
  test('PATCH /reports/:id/status - Forbidden (403) for residents', async () => {
    const res = await fetch(`${baseUrl}/reports/${testReportObjectId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${residentToken}`,
      },
      body: JSON.stringify({
        status: 'Resolved',
        note: 'Trying to mark resolved as resident',
      }),
    });

    assert.strictEqual(res.status, 403);
  });

  test('GET /admin/analytics - Forbidden (403) for residents', async () => {
    const res = await fetch(`${baseUrl}/admin/analytics`, {
      headers: {
        Authorization: `Bearer ${residentToken}`,
      },
    });

    assert.strictEqual(res.status, 403);
  });

  test('PATCH /reports/:id/status - Administrator can accept and update status with audit log', async () => {
    const res = await fetch(`${baseUrl}/reports/${testReportObjectId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        status: 'In Progress',
        note: 'Repair crew dispatched with replacement concrete cover.',
      }),
    });

    const data: any = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.report.status, 'In Progress');
    assert.strictEqual(data.report.statusHistory.length, 2);

    // Verify audit log was recorded
    const auditLog = await AuditLog.findOne({ targetId: testReportId });
    assert.ok(auditLog);
    assert.strictEqual(auditLog.action, 'UPDATE_REPORT_STATUS');

    // Verify resident received notification
    const notification = await Notification.findOne({ reportId: testReportId, type: 'STATUS_CHANGE' });
    assert.ok(notification);
    assert.strictEqual(notification.type, 'STATUS_CHANGE');
  });

  test('GET /admin/analytics - Administrator can access analytics', async () => {
    const res = await fetch(`${baseUrl}/admin/analytics`, {
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
    });

    const data: any = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.success, true);
    assert.ok(data.analytics.totalReports >= 1);
  });
});
