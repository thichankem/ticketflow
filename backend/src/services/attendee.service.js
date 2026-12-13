import crypto from 'node:crypto';
import { query } from '../config/db.js';
import { generateTicketBarcode, httpError, requireEventOwner } from '../utils/http.js';
import ticketsService from './tickets.service.js';

function splitFullName(name, first_name, last_name, fallbackFirst, fallbackLast) {
  const fullName = name ? name.trim() : first_name || last_name ? `${first_name || ''} ${last_name || ''}`.trim() : undefined;
  const parts = fullName ? fullName.split(' ') : [];
  const firstName = first_name || parts[0] || fallbackFirst;
  const lastName = last_name || (parts.length > 1 ? parts.slice(1).join(' ') : fallbackLast);
  return { firstName, lastName };
}

function formatAttendeeRow(row, tierName = '') {
  return {
    id: Number(row.id),
    short_id: row.short_id,
    first_name: row.first_name,
    last_name: row.last_name,
    name: `${row.first_name || ''} ${row.last_name || ''}`.trim(),
    email: row.email,
    barcode: row.barcode,
    status: row.status,
    checked_in_at: row.checked_in_at || null,
    created_at: row.created_at,
    ticket_tier_id: row.ticket_tier_id ? Number(row.ticket_tier_id) : null,
    tier_name: row.tier_name ?? tierName,
    event_id: row.event_id ? Number(row.event_id) : undefined,
    order_id: row.order_id ? Number(row.order_id) : undefined,
  };
}

class AttendeeService {
  async getAttendeesByEvent(eventId, user) {
    const numEventId = Number(eventId);
    await requireEventOwner(numEventId, user);

    const res = await query(
      `SELECT a.id, a.short_id, a.first_name, a.last_name, a.email, a.barcode,
              a.status, a.checked_in_at, a.created_at, a.ticket_tier_id,
              COALESCE(t.title, '') AS tier_name
       FROM attendees a
       LEFT JOIN ticket_tiers t ON a.ticket_tier_id = t.id
       WHERE a.event_id = $1
       ORDER BY a.id ASC`,
      [numEventId]
    );
    return (res.rows || []).map((r) => formatAttendeeRow(r));
  }

  async createGuestAttendee(eventId, data, user) {
    const numEventId = Number(eventId);
    await requireEventOwner(numEventId, user);

    const { first_name, last_name, name, email, ticket_tier_id } = data;
    if (!email || (!name && !first_name)) {
      throw httpError(400, 'Guest full name and email are required');
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const { firstName, lastName } = splitFullName(name, first_name, last_name, 'Guest', 'VIP');

    const tiers = await ticketsService.listByEventId(numEventId, true);
    const chosenTier = tiers.find((t) => Number(t.id) === Number(ticket_tier_id)) || tiers[0];
    if (!chosenTier) throw httpError(400, 'Event has no ticket tier configured for guest passes');
    const tierId = Number(chosenTier.id);

    const orderRes = await query(
      `INSERT INTO orders (
         short_id, public_id, event_id, user_id, first_name, last_name, email,
         status, payment_status, payment_gateway, currency, subtotal,
         total_before_additions, discount_amount, total_tax, total_fee, total_gross,
         total_refunded, created_at, updated_at
       ) VALUES (
         $1, $2, $3, $4, $5, $6, $7,
         'COMPLETED', 'NO_PAYMENT_REQUIRED', 'COMPLIMENTARY', 'VND', 0,
         0, 0, 0, 0, 0,
         0, NOW(), NOW()
       ) RETURNING id`,
      [
        `ord_guest_${crypto.randomBytes(6).toString('hex')}`,
        `pub_guest_${crypto.randomBytes(6).toString('hex')}`,
        numEventId,
        user ? Number(user.id) : null,
        firstName,
        lastName,
        cleanEmail,
      ]
    );

    const orderId = Number(orderRes.rows[0].id);
    const attRes = await query(
      `INSERT INTO attendees (
         short_id, public_id, order_id, ticket_tier_id, event_id,
         first_name, last_name, email, status, barcode, created_at, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'ACTIVE', $9, NOW(), NOW())
       RETURNING *`,
      [
        `att_${crypto.randomBytes(6).toString('hex')}`,
        `guest_${crypto.randomBytes(6).toString('hex')}`,
        orderId,
        tierId,
        numEventId,
        firstName,
        lastName,
        cleanEmail,
        generateTicketBarcode(),
      ]
    );

    return formatAttendeeRow(attRes.rows[0], chosenTier.title || chosenTier.name || 'VIP Guest');
  }

  async updateAttendee(eventId, attendeeId, data, user) {
    const numEventId = Number(eventId);
    const numAttendeeId = Number(attendeeId);
    await requireEventOwner(numEventId, user);

    const { first_name, last_name, name, email, ticket_tier_id, status } = data;
    const cleanEmail = email ? String(email).trim().toLowerCase() : undefined;
    const { firstName, lastName } = splitFullName(name, first_name, last_name);

    const res = await query(
      `UPDATE attendees
       SET first_name = COALESCE($1, first_name),
           last_name = COALESCE($2, last_name),
           email = COALESCE($3, email),
           ticket_tier_id = COALESCE($4, ticket_tier_id),
           status = COALESCE($5, status),
           updated_at = NOW()
       WHERE id = $6 AND event_id = $7
       RETURNING *`,
      [firstName ?? null, lastName ?? null, cleanEmail ?? null, ticket_tier_id ? Number(ticket_tier_id) : null, status ?? null, numAttendeeId, numEventId]
    );
    if (res.rowCount === 0) throw httpError(404, 'Attendee not found');

    const row = res.rows[0];
    const tier = row.ticket_tier_id ? await ticketsService.getTierById(row.ticket_tier_id) : null;
    return formatAttendeeRow(row, tier?.title || tier?.name || '');
  }

  async deleteAttendee(eventId, attendeeId, user) {
    const numEventId = Number(eventId);
    const numAttendeeId = Number(attendeeId);
    await requireEventOwner(numEventId, user);

    const res = await query(
      "UPDATE attendees SET status = 'CANCELLED', updated_at = NOW() WHERE id = $1 AND event_id = $2 RETURNING id",
      [numAttendeeId, numEventId]
    );
    if (res.rowCount === 0) throw httpError(404, 'Attendee not found');

    return {
      success: true,
      message: `Ticket for attendee #${numAttendeeId} cancelled successfully`,
    };
  }
}

export default new AttendeeService();
