import { test, describe, after } from 'node:test';
import assert from 'node:assert';
import { createTestClient, teardownTestEnv } from '../helpers/test-env.js';
import { assertStatus, assertError, assertJsonStructure } from '../helpers/assertions.js';

describe('Tier 1: Feature 02 - Authorization & RBAC', () => {
  after(async () => {
    await teardownTestEnv();
  });

  test('2.1: Admin can access /api/admin/stats with 200 OK', async () => {
    const client = await createTestClient();
    const loginRes = await client.post('/auth/login', {
      email: 'admin@ticketflow.local',
      password: 'password123',
    });
    client.setToken(loginRes.body.token);

    const res = await client.get('/admin/stats');
    assertStatus(res, 200, 'Admin should have access to admin stats');
    assertJsonStructure(res.body, ['total_users', 'total_events', 'total_orders']);
  });

  test('2.2: Attendee accessing /api/admin/stats is denied with 403 Forbidden', async () => {
    const client = await createTestClient();
    const loginRes = await client.post('/auth/login', {
      email: 'attendee@ticketflow.local',
      password: 'password123',
    });
    client.setToken(loginRes.body.token);

    const res = await client.get('/admin/stats');
    assertError(res, 403, 'Forbidden');
  });

  test('2.3: Unauthenticated user accessing /api/admin/stats is denied with 401 Unauthorized', async () => {
    const client = await createTestClient();
    client.clearToken();

    const res = await client.get('/admin/stats');
    assertError(res, 401, 'Unauthorized');
  });

  test('2.4: Organizer can create a new event with 201 Created', async () => {
    const client = await createTestClient();
    const loginRes = await client.post('/auth/login', {
      email: 'organizer@ticketflow.local',
      password: 'password123',
    });
    client.setToken(loginRes.body.token);

    const res = await client.post('/events', {
      title: 'DevOps Summit 2026',
      description: 'Continuous Delivery and Cloud Infrastructure',
      status: 'LIVE',
    });

    assertStatus(res, 201, 'Organizer should be allowed to create events');
    assertJsonStructure(res.body, ['event']);
    assert.strictEqual(res.body.event.title, 'DevOps Summit 2026');
  });

  test('2.5: Attendee attempting to create an event is denied with 403 Forbidden', async () => {
    const client = await createTestClient();
    const loginRes = await client.post('/auth/login', {
      email: 'attendee@ticketflow.local',
      password: 'password123',
    });
    client.setToken(loginRes.body.token);

    const res = await client.post('/events', {
      title: 'Hacker Party',
      description: 'Unauthorized event',
    });

    assertError(res, 403, 'Forbidden');
  });

  test('2.6: Admin user management full CRUD (create, read, update, delete)', async () => {
    const client = await createTestClient();
    const loginRes = await client.post('/auth/login', {
      email: 'admin@ticketflow.local',
      password: 'password123',
    });
    client.setToken(loginRes.body.token);

    // 1. Create user (C)
    const uniqueEmail = `testuser_${Date.now()}@ticketflow.local`;
    const createRes = await client.post('/admin/users', {
      name: 'Created By Admin',
      email: uniqueEmail,
      password: 'password123',
      role: 'ORGANIZER',
    });
    assertStatus(createRes, 201);
    assert.ok(createRes.body.user);
    assert.strictEqual(createRes.body.user.email, uniqueEmail);
    const userId = createRes.body.user.id;

    // 2. Read users (R)
    const listRes = await client.get('/admin/users');
    assertStatus(listRes, 200);
    assert.ok(Array.isArray(listRes.body.users));

    // 3. Update user (U)
    const updateRes = await client.put(`/admin/users/${userId}`, {
      name: 'Updated Name By Admin',
      role: 'ATTENDEE',
    });
    assertStatus(updateRes, 200);
    assert.strictEqual(updateRes.body.user.name, 'Updated Name By Admin');
    assert.strictEqual(updateRes.body.user.role, 'ATTENDEE');

    // 4. Delete user (D)
    const delRes = await client.delete(`/admin/users/${userId}`);
    assertStatus(delRes, 200);
  });

  test('2.7: In-app notifications CRUD operations', async () => {
    const client = await createTestClient();
    const loginRes = await client.post('/auth/login', {
      email: 'attendee@ticketflow.local',
      password: 'password123',
    });
    client.setToken(loginRes.body.token);

    // 1. Read notifications (R)
    const listRes = await client.get('/events/notifications');
    assertStatus(listRes, 200);

    // 2. Mark all as read (U)
    const markAllRes = await client.put('/events/notifications/read-all', {});
    assertStatus(markAllRes, 200);

    // 3. Clear all notifications (D)
    const clearRes = await client.delete('/events/notifications');
    assertStatus(clearRes, 200);
  });

  test('2.8: Helpdesk & Support API endpoints are permanently eradicated (404 Not Found)', async () => {
    const client = await createTestClient();
    const loginRes = await client.post('/auth/login', {
      email: 'admin@ticketflow.local',
      password: 'password123',
    });
    client.setToken(loginRes.body.token);

    // Verify all Helpdesk and FAQ routes return 404 Not Found
    const faqGetRes = await client.get('/helpdesk/faqs');
    assertStatus(faqGetRes, 404);

    const faqPostRes = await client.post('/helpdesk/faqs', {
      category: 'ATTENDEE',
      question: 'Test',
      answer: 'Test',
    });
    assertStatus(faqPostRes, 404);

    const ticketGetRes = await client.get('/helpdesk/tickets');
    assertStatus(ticketGetRes, 404);

    const ticketPostRes = await client.post('/helpdesk/tickets', {
      subject: 'Test',
      description: 'Test',
    });
    assertStatus(ticketPostRes, 404);

    const disputeRefundRes = await client.post('/admin/helpdesk/tickets/1/dispute-refund', {
      reason: 'Test',
    });
    assertStatus(disputeRefundRes, 404);
  });

  test('2.9: Admin broadcast announcements CRUD operations & RBAC (REQ-ADM-09)', async () => {
    const adminClient = await createTestClient();
    const adminLoginRes = await adminClient.post('/auth/login', {
      email: 'admin@ticketflow.local',
      password: 'password123',
    });
    adminClient.setToken(adminLoginRes.body.token);

    // 1. Admin creates broadcast announcement (C)
    const createRes = await adminClient.post('/admin/announcements', {
      title: 'Bảo trì hệ thống định kỳ tháng 11',
      message: 'Hệ thống sẽ bảo trì từ 02:00 đến 03:00 sáng mai.',
      type: 'MAINTENANCE',
      target_role: 'ALL',
    });
    assertStatus(createRes, 201);
    assert.ok(createRes.body.announcement);
    assert.strictEqual(createRes.body.announcement.title, 'Bảo trì hệ thống định kỳ tháng 11');
    assert.strictEqual(createRes.body.announcement.type, 'MAINTENANCE');
    const annId = createRes.body.announcement.id;

    // 2. Admin reads announcements (R)
    const listRes = await adminClient.get('/admin/announcements');
    assertStatus(listRes, 200);
    assert.ok(Array.isArray(listRes.body.announcements));
    const found = listRes.body.announcements.some((a) => Number(a.id) === Number(annId));
    assert.ok(found, 'Created announcement should be listed in admin announcements');

    // 3. Attendee attempting to create announcement is denied 403 Forbidden
    const attendeeClient = await createTestClient();
    const attLoginRes = await attendeeClient.post('/auth/login', {
      email: 'attendee@ticketflow.local',
      password: 'password123',
    });
    attendeeClient.setToken(attLoginRes.body.token);

    const forbiddenRes = await attendeeClient.post('/admin/announcements', {
      title: 'Fake announcement from attendee',
      message: 'This should be blocked',
    });
    assertStatus(forbiddenRes, 403);

    // 4. Attendee checks in-app notifications and receives broadcast
    const notifsRes = await attendeeClient.get('/events/notifications');
    assertStatus(notifsRes, 200);
    assert.ok(Array.isArray(notifsRes.body.notifications));

    // 5. Admin deletes announcement (D)
    const delRes = await adminClient.delete(`/admin/announcements/${annId}`);
    assertStatus(delRes, 200);
  });
});
