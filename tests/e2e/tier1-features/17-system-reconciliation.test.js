import { test, describe, after } from 'node:test';
import assert from 'node:assert';
import { createTestClient, teardownTestEnv } from '../helpers/test-env.js';
import { assertStatus, assertOk } from '../helpers/assertions.js';

describe('Tier 1: Feature 17 - System Reconciliation & Remediated Capabilities', () => {
  after(async () => {
    await teardownTestEnv();
  });
  let organizerClient;
  let attendeeClient;
  let adminClient;
  let eventId;
  let tierId;

  test('17.0: Setup test clients, event, and ticket tiers', async () => {
    organizerClient = await createTestClient();
    const orgLogin = await organizerClient.post('/auth/login', {
      email: 'organizer@ticketflow.local',
      password: 'password123',
    });
    organizerClient.setToken(orgLogin.body.token);

    adminClient = await createTestClient();
    const admLogin = await adminClient.post('/auth/login', {
      email: 'admin@ticketflow.local',
      password: 'password123',
    });
    adminClient.setToken(admLogin.body.token);

    attendeeClient = await createTestClient();
    const attReg = await attendeeClient.post('/auth/register', {
      name: 'Verify Attendee',
      email: `attendee_rec_${Date.now()}@test.local`,
      password: 'password123',
    });
    attendeeClient.setToken(attReg.body.token);

    // Create event
    const evRes = await organizerClient.post('/events', {
      title: 'Checkin & Transfer Verification Event',
      status: 'LIVE',
    });
    assertStatus(evRes, 201);
    eventId = evRes.body.event.id;

    // Create tier
    const tierRes = await organizerClient.post(`/events/${eventId}/tiers`, {
      name: 'VIP Admission',
      price: 150000,
      total_quantity: 50,
    });
    assertStatus(tierRes, 201);
    tierId = tierRes.body.tier.id;
  });

  let orderId;
  let attendeeTicket;

  test('17.1: Checkout order, generate attendee tickets and barcodes', async () => {
    const resRes = await attendeeClient.post('/orders/reserve', {
      event_id: eventId,
      items: [{ ticket_tier_id: tierId, quantity: 1 }],
    });
    assertStatus(resRes, 201);
    orderId = resRes.body.orderId || resRes.body.order_id;

    const chkRes = await attendeeClient.post(`/orders/${orderId}/checkout`, {
      buyer: { name: 'Verify Attendee', email: 'verify@test.local' },
      attendees: [{ name: 'Ticket Holder 1', email: 'holder1@test.local', ticket_tier_id: tierId }],
      payment_method: 'OFFLINE',
      payment_intent_id: `PI-TEST-${Date.now()}`,
    });
    assertStatus(chkRes, 200);
    assert.strictEqual(chkRes.body.order.status, 'COMPLETED');
    assert.ok(chkRes.body.attendees.length > 0);
    attendeeTicket = chkRes.body.attendees[0];
    assert.ok(attendeeTicket.barcode);
    assert.strictEqual(attendeeTicket.status, 'ACTIVE');
  });

  test('17.2: QR Check-in verifies ACTIVE ticket and rejects duplicate check-in (REQ-ORG-11)', async () => {
    // 1. Organizer checks in attendee
    const checkinRes = await organizerClient.post(`/events/${eventId}/checkin`, {
      barcode: attendeeTicket.barcode,
    });
    assertStatus(checkinRes, 200);
    assert.strictEqual(checkinRes.body.success, true);
    assert.strictEqual(checkinRes.body.attendee.status, 'CHECKED_IN');
    assert.ok(checkinRes.body.attendee.checked_in_at);

    // 2. Duplicate check-in is rejected with 400
    const dupRes = await organizerClient.post(`/events/${eventId}/checkin`, {
      barcode: attendeeTicket.barcode,
    });
    assertStatus(dupRes, 400);

    // 3. Attendee attempting check-in is rejected with 403 Forbidden
    const unauthCheckin = await attendeeClient.post(`/events/${eventId}/checkin`, {
      barcode: attendeeTicket.barcode,
    });
    assertStatus(unauthCheckin, 403);
  });

  test('17.3: Helpdesk & Dispute Mediation APIs are eradicated and inaccessible (404)', async () => {
    // 1. Helpdesk tickets endpoint is not found
    const ticketRes = await attendeeClient.post('/helpdesk/tickets', {
      subject: 'Yêu cầu hoàn tiền sự kiện',
      description: 'Tôi cần hoàn lại tiền do sự kiện trùng lịch',
      category: 'PAYMENT',
      priority: 'HIGH',
      order_id: orderId,
    });
    assertStatus(ticketRes, 404);

    // 2. Helpdesk message route is not found
    const msgRes = await attendeeClient.post('/helpdesk/tickets/1/messages', {
      message: 'Kính gửi BTC, nhờ hỗ trợ sớm giúp tôi.',
    });
    assertStatus(msgRes, 404);

    // 3. Admin Helpdesk dispute refund route is not found
    const disputeRes = await adminClient.post('/admin/helpdesk/tickets/1/dispute-refund', {
      reason: 'arbitration test',
    });
    assertStatus(disputeRes, 404);
  });
});
