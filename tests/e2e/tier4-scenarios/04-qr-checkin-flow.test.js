import { test, describe, after } from 'node:test';
import assert from 'node:assert';
import { createTestClient, teardownTestEnv } from '../helpers/test-env.js';
import { assertStatus, assertError } from '../helpers/assertions.js';

describe('Tier 4: Scenario 04 - Attendee Ticket Delivery & Roster Management Flow', () => {
  after(async () => {
    await teardownTestEnv();
  });

  test('Full attendee lifecycle: order placement -> QR code issuance -> roster retrieval -> update info -> cancel ticket', async () => {
    const client = await createTestClient();

    // Step 1: Attendee places order for 2 tickets
    const reserveRes = await client.post('/public/events/1/order', {
      items: [{ ticket_tier_id: 1, quantity: 2 }],
    });
    assertStatus(reserveRes, 201);
    const orderId = reserveRes.body.orderId;

    // Step 2: Complete order with 2 distinct attendees
    const checkoutRes = await client.post(`/orders/${orderId}/checkout`, {
      buyer: { name: 'VIP Guest', email: 'guest@vip.local' },
      attendees: [
        { name: 'VIP Guest Alpha', email: 'alpha@vip.local', ticket_tier_id: 1 },
        { name: 'VIP Guest Beta', email: 'beta@vip.local', ticket_tier_id: 1 },
      ],
      payment_method: 'CARD',
    });
    assertStatus(checkoutRes, 200);
    const [attendeeAlpha, attendeeBeta] = checkoutRes.body.attendees;

    assert.ok(attendeeAlpha.barcode, 'Attendee Alpha must have barcode/ticket code');
    assert.ok(attendeeBeta.barcode, 'Attendee Beta must have barcode/ticket code');
    assert.strictEqual(attendeeAlpha.status, 'ACTIVE');
    assert.strictEqual(attendeeBeta.status, 'ACTIVE');

    // Step 3: Event Organizer logs in to manage event roster
    const clientOrganizer = await createTestClient();
    const loginOrg = await clientOrganizer.post('/auth/login', {
      email: 'organizer@ticketflow.local',
      password: 'password123',
    });
    clientOrganizer.setToken(loginOrg.body.token);

    // Step 4: Organizer retrieves attendee roster for Event 1
    const rosterRes = await clientOrganizer.get('/events/1/attendees');
    assertStatus(rosterRes, 200);
    const roster = rosterRes.body.attendees || [];
    const foundAlpha = roster.find(a => a.id === attendeeAlpha.id);
    const foundBeta = roster.find(a => a.id === attendeeBeta.id);
    assert.ok(foundAlpha, 'Attendee Alpha must be listed in roster');
    assert.ok(foundBeta, 'Attendee Beta must be listed in roster');

    // Step 5: Organizer updates Attendee Alpha details
    const updateAlphaRes = await clientOrganizer.put(`/events/1/attendees/${attendeeAlpha.id}`, {
      name: 'VIP Guest Alpha Updated',
      email: 'alpha.updated@vip.local',
    });
    assertStatus(updateAlphaRes, 200);

    // Step 6: Organizer cancels Attendee Beta ticket
    const deleteBetaRes = await clientOrganizer.delete(`/events/1/attendees/${attendeeBeta.id}`);
    assertStatus(deleteBetaRes, 200);
  });
});
