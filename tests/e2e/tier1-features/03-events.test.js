import { test, describe, after } from 'node:test';
import assert from 'node:assert';
import { createTestClient, teardownTestEnv } from '../helpers/test-env.js';
import { assertStatus, assertOk, assertJsonStructure } from '../helpers/assertions.js';

describe('Tier 1: Feature 03 - Events CRUD & Listing', () => {
  after(async () => {
    await teardownTestEnv();
  });

  test('3.1: Public event listing returns 200 OK with live events', async () => {
    const client = await createTestClient();
    const res = await client.get('/events');

    assertStatus(res, 200, 'Public events listing should return 200 OK');
    assert.ok(Array.isArray(res.body.events), 'Events should be an array');
    assert.ok(res.body.events.length > 0, 'Should return at least one event');
  });

  test('3.2: Single event lookup returns 200 OK with embedded ticket tiers (N+1 query elimination)', async () => {
    const client = await createTestClient();
    const res = await client.get('/events/1');

    assertStatus(res, 200, 'Single event lookup should return 200 OK');
    assertJsonStructure(res.body, ['event']);
    assert.strictEqual(res.body.event.id, 1);
    assert.ok(Array.isArray(res.body.event.ticket_tiers), 'Ticket tiers must be aggregated in single response');
    assert.ok(res.body.event.ticket_tiers.length > 0, 'Should contain associated ticket tiers');
  });

  test('3.3: Organizer creates event with title and description returning 201 Created', async () => {
    const client = await createTestClient();
    const loginRes = await client.post('/auth/login', {
      email: 'organizer@ticketflow.local',
      password: 'password123',
    });
    client.setToken(loginRes.body.token);

    const res = await client.post('/events', {
      title: 'React & AI Conf 2026',
      description: 'The future of frontend and generative interfaces.',
      status: 'LIVE',
    });

    assertStatus(res, 201, 'Organizer should be able to create event');
    assert.strictEqual(res.body.event.title, 'React & AI Conf 2026');
  });

  test('3.4: Organizer updates event details returning 200 OK with updated fields', async () => {
    const client = await createTestClient();
    const loginRes = await client.post('/auth/login', {
      email: 'organizer@ticketflow.local',
      password: 'password123',
    });
    client.setToken(loginRes.body.token);

    const res = await client.put('/events/1', {
      title: 'Global Tech Summit 2026 - Extended Edition',
    });

    assertStatus(res, 200, 'Update should return 200 OK');
    assert.strictEqual(res.body.event.title, 'Global Tech Summit 2026 - Extended Edition');
  });

  test('3.5: Organizer deletes event returning 200 OK', async () => {
    const client = await createTestClient();
    const loginRes = await client.post('/auth/login', {
      email: 'organizer@ticketflow.local',
      password: 'password123',
    });
    client.setToken(loginRes.body.token);

    // Create a temporary event to delete
    const createRes = await client.post('/events', {
      title: 'Temporary Event to Delete',
      description: 'Will be removed',
    });
    const eventId = createRes.body.event.id;

    const delRes = await client.delete(`/events/${eventId}`);
    assertStatus(delRes, 200, 'Deletion should return 200 OK');

    // Confirm it is gone
    const fetchRes = await client.get(`/events/${eventId}`);
    assertStatus(fetchRes, 404, 'Deleted event should return 404');
  });

  test('3.6: Organizer deletes event with active orders: triggers 100% mass refund and invalidates tickets', async () => {
    const client = await createTestClient();
    const loginRes = await client.post('/auth/login', {
      email: 'organizer@ticketflow.local',
      password: 'password123',
    });
    client.setToken(loginRes.body.token);

    // Create an event with a ticket tier
    const createRes = await client.post('/events', {
      title: 'Event to Delete with Orders',
      description: 'Will be refunded and deleted',
    });
    const eventId = createRes.body.event.id;

    const tierRes = await client.post(`/events/${eventId}/tiers`, {
      name: 'VIP Delete Tier',
      price: 150000,
      total_quantity: 50,
      type: 'PAID',
    });
    const tierId = tierRes.body.tier.id;

    // Buyer places and completes an order
    const buyerEmail = 'delete.refund.buyer@ticketflow.local';
    const reserveRes = await client.post(`/public/events/${eventId}/order`, {
      items: [{ ticket_tier_id: tierId, quantity: 1 }],
      event_id: eventId,
    });
    assertStatus(reserveRes, 201);
    const orderId = reserveRes.body.orderId;

    const checkoutRes = await client.post(`/orders/${orderId}/checkout`, {
      buyer: { name: 'Delete Refund Test Buyer', email: buyerEmail },
      attendees: [{ name: 'Delete Refund Test Buyer', email: buyerEmail, ticket_tier_id: tierId }],
      payment_method: 'CARD',
      payment_intent_id: 'pi_test_delete_refund',
    });
    assertStatus(checkoutRes, 200);
    assert.strictEqual(checkoutRes.body.order.status, 'COMPLETED');

    // Organizer deletes the event
    const delRes = await client.delete(`/events/${eventId}`);
    assertStatus(delRes, 200, 'Deletion should return 200 OK');
    assert.ok(delRes.body.refunded_orders_count >= 1, 'Should record at least 1 refunded order');
    assert.ok(delRes.body.refunded_amount >= 150000, 'Refunded amount should equal or exceed 150000');

    // Confirm event is gone (404)
    const fetchRes = await client.get(`/events/${eventId}`);
    assertStatus(fetchRes, 404, 'Deleted event must return 404');

    // Confirm the order is now REFUNDED and attendee ticket CANCELLED
    const orderCheckRes = await client.get(`/orders/${orderId}`);
    assertStatus(orderCheckRes, 200);
    assert.strictEqual(orderCheckRes.body.order.status, 'REFUNDED');
    assert.strictEqual(Number(orderCheckRes.body.order.total_refunded), Number(orderCheckRes.body.order.total || orderCheckRes.body.order.total_gross));
    const attendeeTicket = orderCheckRes.body.order.attendees[0];
    assert.strictEqual(attendeeTicket.status, 'CANCELLED');
  });

  test('3.7: Organizer manages attendees: create guest pass (C), update details (U), and delete/cancel (D)', async () => {
    const client = await createTestClient();
    const loginRes = await client.post('/auth/login', {
      email: 'organizer@ticketflow.local',
      password: 'password123',
    });
    client.setToken(loginRes.body.token);

    // 1. Create complimentary guest attendee (C)
    const createRes = await client.post('/events/1/attendees', {
      name: 'VIP Guest Speaker',
      email: 'vipguest@example.com',
      ticket_tier_id: 1,
    });
    assertStatus(createRes, 201);
    assert.ok(createRes.body.attendee);
    assert.strictEqual(createRes.body.attendee.name, 'VIP Guest Speaker');
    const attendeeId = createRes.body.attendee.id;

    // 2. Update attendee (U)
    const updateRes = await client.put(`/events/1/attendees/${attendeeId}`, {
      name: 'VIP Keynote Speaker Dr. Smith',
      email: 'dr.smith@example.com',
    });
    assertStatus(updateRes, 200);
    assert.strictEqual(updateRes.body.attendee.name, 'VIP Keynote Speaker Dr. Smith');
    assert.strictEqual(updateRes.body.attendee.email, 'dr.smith@example.com');

    // 3. Delete / cancel attendee pass (D)
    const delRes = await client.delete(`/events/1/attendees/${attendeeId}`);
    assertStatus(delRes, 200);
    assert.strictEqual(delRes.body.success, true);
  });
});
