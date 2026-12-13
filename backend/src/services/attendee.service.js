import crypto from 'node:crypto';
import { query, withTransaction } from '../config/db.js';
import { memoryAttendees, getNextAttendeeId } from '../data/order-store.js';
import { requireEventOwner, httpError } from '../utils/http.js';
import ticketsService from './tickets.service.js';

function splitFullName(name, first_name, last_name, fallbackFirst, fallbackLast) {
  const fullName = name ? name.trim() : first_name || last_name ? `${first_name || ''} ${last_name || ''}`.trim() : undefined;
  const parts = fullName ? fullName.split(' ') : [];
  const firstName = first_name || parts[0] || fallbackFirst;
  const lastName = last_name || (parts.length > 1 ? parts.slice(1).join(' ') : fallbackLast);
  return { fullName, firstName, lastName };
}

function assertCheckInAllowed(att) {
  if (att.status === 'CHECKED_IN') throw httpError(400, 'Ticket is already checked in');
  if (att.status === 'CANCELLED') throw httpError(400, 'Ticket is cancelled');
}

/**
 * Cohesive Attendee Domain Service
 * Encapsulates attendee roster management, guest passes, and status tracking.
 */
export class AttendeeService {
  async getAttendeesByEvent(eventId, user) {
    const numEventId = Number(eventId);
    await requireEventOwner(numEventId, user);

    try {
      const sql = `
        SELECT 
          a.id,
          a.short_id,
          a.first_name,
          a.last_name,
          a.email,
          a.barcode,
          a.status,
          a.checked_in_at,
          a.created_at,
          a.ticket_tier_id,
          COALESCE(t.title, '') AS tier_name,
          COALESCE(t.title, '') AS "tier name"
        FROM attendees a
        LEFT JOIN ticket_tiers t ON a.ticket_tier_id = t.id
        WHERE a.event_id = $1
        ORDER BY a.id ASC
      `;
      const res = await query(sql, [numEventId]);
      return (res.rows || []).map((r) => ({
        id: Number(r.id),
        short_id: r.short_id,
        first_name: r.first_name,
        last_name: r.last_name,
        email: r.email,
        barcode: r.barcode,
        status: r.status,
        checked_in_at: r.checked_in_at,
        created_at: r.created_at,
        ticket_tier_id: r.ticket_tier_id ? Number(r.ticket_tier_id) : null,
        tier_name: r.tier_name,
        'tier name': r.tier_name,
      }));
    } catch (dbErr) {
      console.warn('[AttendeeService.getAttendeesByEvent] DB error, using fallback:', dbErr.message);
    }

    const list = [];
    for (const a of memoryAttendees.values()) {
      if (a.event_id === numEventId) {
        const tier = a.ticket_tier_id ? await ticketsService.getTierById(a.ticket_tier_id) : null;
        const tierName = tier ? tier.title || tier.name || '' : '';
        list.push({
          id: a.id,
          short_id: a.short_id || `att_${a.id}`,
          first_name: a.first_name || (a.name ? a.name.split(' ')[0] : ''),
          last_name: a.last_name || (a.name && a.name.split(' ').length > 1 ? a.name.split(' ').slice(1).join(' ') : ''),
          email: a.email,
          barcode: a.barcode,
          status: a.status,
          checked_in_at: a.checked_in_at || null,
          created_at: a.created_at || new Date().toISOString(),
          ticket_tier_id: a.ticket_tier_id ? Number(a.ticket_tier_id) : null,
          tier_name: tierName,
          'tier name': tierName,
        });
      }
    }
    list.sort((a, b) => a.id - b.id);
    return list;
  }

  async createGuestAttendee(eventId, data, user) {
    const numEventId = Number(eventId);
    await requireEventOwner(numEventId, user);

    const { first_name, last_name, name, email, ticket_tier_id } = data;
    if (!email || (!name && !first_name)) {
      throw httpError(400, 'Guest full name and email are required');
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const { fullName, firstName, lastName } = splitFullName(name, first_name, last_name, 'Guest', 'VIP');

    const tiers = await ticketsService.listByEventId(numEventId, true);
    let tierId = ticket_tier_id ? Number(ticket_tier_id) : tiers[0]?.id || null;
    const chosenTier = tiers.find((t) => Number(t.id) === tierId) || tiers[0];
    if (chosenTier) tierId = Number(chosenTier.id);

    const barcode = `TKT-${numEventId}-${Date.now().toString().slice(-6)}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const shortId = `att_${crypto.randomBytes(6).toString('hex')}`;
    const publicId = `guest_${crypto.randomBytes(6).toString('hex')}`;

    let newAttendee = null;

    try {
      let orderId = null;
      const orderRes = await query(
        `
        INSERT INTO orders (
          short_id, public_id, event_id, user_id, first_name, last_name, email,
          status, payment_status, payment_gateway, currency, subtotal,
          total_before_additions, discount_amount, total_tax, total_fee, total_gross,
          total_refunded, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7,
          'COMPLETED', 'NO_PAYMENT_REQUIRED', 'COMPLIMENTARY', 'VND', 0,
          0, 0, 0, 0, 0,
          0, NOW(), NOW()
        ) RETURNING id
      `,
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

      if (orderRes.rowCount > 0) {
        orderId = Number(orderRes.rows[0].id);
      }

      if (orderId && tierId) {
        const attRes = await query(
          `
          INSERT INTO attendees (
            short_id, public_id, order_id, ticket_tier_id, event_id,
            first_name, last_name, email, status, barcode, created_at, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'ACTIVE', $9, NOW(), NOW())
          RETURNING *
        `,
          [shortId, publicId, orderId, tierId, numEventId, firstName, lastName, cleanEmail, barcode]
        );

        if (attRes.rowCount > 0) {
          const row = attRes.rows[0];
          newAttendee = {
            id: Number(row.id),
            short_id: row.short_id,
            first_name: row.first_name,
            last_name: row.last_name,
            name: `${row.first_name} ${row.last_name}`.trim(),
            email: row.email,
            barcode: row.barcode,
            status: row.status,
            checked_in_at: row.checked_in_at,
            tier_name: chosenTier?.title || chosenTier?.name || 'VIP Guest',
            'tier name': chosenTier?.title || chosenTier?.name || 'VIP Guest',
            ticket_tier_id: tierId,
            event_id: numEventId,
            order_id: orderId,
          };
        }
      }
    } catch (dbErr) {
      console.warn('[AttendeeService.createGuestAttendee] DB error, using fallback:', dbErr.message);
    }

    if (!newAttendee) {
      const id = getNextAttendeeId();
      newAttendee = {
        id,
        short_id: shortId,
        public_id: publicId,
        first_name: firstName,
        last_name: lastName,
        name: fullName,
        email: cleanEmail,
        barcode,
        status: 'ACTIVE',
        checked_in_at: null,
        tier_name: chosenTier?.title || chosenTier?.name || 'VIP Guest',
        'tier name': chosenTier?.title || chosenTier?.name || 'VIP Guest',
        ticket_tier_id: tierId,
        event_id: numEventId,
      };
      memoryAttendees.set(id, newAttendee);
    } else {
      memoryAttendees.set(newAttendee.id, newAttendee);
    }

    return newAttendee;
  }

  async updateAttendee(eventId, attendeeId, data, user) {
    const numEventId = Number(eventId);
    const numAttendeeId = Number(attendeeId);

    await requireEventOwner(numEventId, user);

    const { first_name, last_name, name, email, ticket_tier_id, status } = data;
    const cleanEmail = email ? String(email).trim().toLowerCase() : undefined;
    const { firstName, lastName } = splitFullName(name, first_name, last_name);

    let updated = null;

    try {
      const res = await query(
        `
        UPDATE attendees
        SET first_name = COALESCE($1, first_name),
            last_name = COALESCE($2, last_name),
            email = COALESCE($3, email),
            ticket_tier_id = COALESCE($4, ticket_tier_id),
            status = COALESCE($5, status),
            updated_at = NOW()
        WHERE id = $6 AND event_id = $7
        RETURNING *
      `,
        [firstName, lastName, cleanEmail, ticket_tier_id ? Number(ticket_tier_id) : null, status, numAttendeeId, numEventId]
      );

      if (res.rowCount > 0) {
        const row = res.rows[0];
        const tier = row.ticket_tier_id ? await ticketsService.getTierById(row.ticket_tier_id) : null;
        updated = {
          id: Number(row.id),
          short_id: row.short_id,
          first_name: row.first_name,
          last_name: row.last_name,
          name: `${row.first_name} ${row.last_name}`.trim(),
          email: row.email,
          barcode: row.barcode,
          status: row.status,
          checked_in_at: row.checked_in_at,
          tier_name: tier?.title || tier?.name || '',
          'tier name': tier?.title || tier?.name || '',
          ticket_tier_id: Number(row.ticket_tier_id),
          event_id: numEventId,
        };
      }
    } catch (dbErr) {
      console.warn('[AttendeeService.updateAttendee] DB error, using fallback:', dbErr.message);
    }

    const memAtt = memoryAttendees.get(numAttendeeId);
    if (memAtt && Number(memAtt.event_id) === numEventId) {
      if (firstName !== undefined) memAtt.first_name = firstName;
      if (lastName !== undefined) memAtt.last_name = lastName;
      if (cleanEmail !== undefined) memAtt.email = cleanEmail;
      if (ticket_tier_id !== undefined) memAtt.ticket_tier_id = Number(ticket_tier_id);
      if (status !== undefined) memAtt.status = status;
      if (!updated) updated = memAtt;
    }

    if (!updated) throw httpError(404, 'Attendee not found');

    return updated;
  }

  async deleteAttendee(eventId, attendeeId, user) {
    const numEventId = Number(eventId);
    const numAttendeeId = Number(attendeeId);

    await requireEventOwner(numEventId, user);

    let found = false;

    try {
      const res = await query(
        `
        UPDATE attendees
        SET status = 'CANCELLED', updated_at = NOW()
        WHERE id = $1 AND event_id = $2
        RETURNING id
      `,
        [numAttendeeId, numEventId]
      );
      if (res.rowCount > 0) found = true;
    } catch (dbErr) {
      console.warn('[AttendeeService.deleteAttendee] DB error, using fallback:', dbErr.message);
    }

    const memAtt = memoryAttendees.get(numAttendeeId);
    if (memAtt && Number(memAtt.event_id) === numEventId) {
      memAtt.status = 'CANCELLED';
      found = true;
    }

    if (!found) throw httpError(404, 'Attendee not found');

    return {
      success: true,
      message: `Ticket for attendee #${numAttendeeId} cancelled successfully`,
    };
  }

  /**
   * Check in attendee using their ticket barcode or public ID.
   * Enforces role checks, duplicate check-in prevention, and atomic status transition.
   */
  async checkInAttendee(eventId, { barcode, ticket_code } = {}, user = null) {
    const numEventId = Number(eventId);
    await requireEventOwner(numEventId, user);

    const code = barcode || ticket_code;
    if (!code) throw httpError(400, 'Barcode is required for check-in');

    let checkedInAttendee = null;

    try {
      const checkRes = await query(
        `SELECT * FROM attendees WHERE event_id = $1 AND (barcode = $2 OR public_id = $2 OR short_id = $2)`,
        [numEventId, code]
      );

      if (checkRes.rowCount > 0) {
        const row = checkRes.rows[0];
        assertCheckInAllowed(row);

        const updateRes = await query(
          `UPDATE attendees SET status = 'CHECKED_IN', checked_in_at = NOW(), updated_at = NOW() WHERE id = $1 RETURNING *`,
          [row.id]
        );
        if (updateRes.rowCount > 0) {
          const u = updateRes.rows[0];
          checkedInAttendee = {
            id: Number(u.id),
            short_id: u.short_id,
            first_name: u.first_name,
            last_name: u.last_name,
            name: `${u.first_name} ${u.last_name}`.trim(),
            email: u.email,
            barcode: u.barcode,
            status: u.status,
            checked_in_at: u.checked_in_at,
            ticket_tier_id: Number(u.ticket_tier_id),
            event_id: numEventId,
          };
        }
      }
    } catch (dbErr) {
      if (dbErr.statusCode) throw dbErr;
      console.warn('[AttendeeService.checkInAttendee] DB checkin error, trying fallback:', dbErr.message);
    }

    if (!checkedInAttendee) {
      for (const att of memoryAttendees.values()) {
        if (Number(att.event_id) === numEventId && (att.barcode === code || att.ticket_code === code || att.short_id === code)) {
          assertCheckInAllowed(att);
          att.status = 'CHECKED_IN';
          att.checked_in_at = new Date().toISOString();
          checkedInAttendee = att;
          break;
        }
      }
    }

    if (!checkedInAttendee) throw httpError(404, 'Ticket not found');

    return {
      success: true,
      attendee: checkedInAttendee,
    };
  }

  async transferTicket(attendeeId, { new_email, new_name, user } = {}) {
    const numId = Number(attendeeId);
    if (!new_email || typeof new_email !== 'string' || !new_email.includes('@')) {
      throw httpError(400, 'Valid new_email is required for ticket transfer');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const normalizedNewEmail = new_email.toLowerCase().trim();
    if (!emailRegex.test(normalizedNewEmail)) {
      throw httpError(400, 'Invalid email format for ticket transfer');
    }

    return await withTransaction(async (client) => {
      const attRes = await client.query('SELECT * FROM attendees WHERE id = $1 FOR UPDATE', [numId]);
      const att = attRes.rows[0] || memoryAttendees.get(numId);
      if (!att) throw httpError(404, 'Attendee ticket not found');
      if (att.status !== 'ACTIVE') throw httpError(400, `Cannot transfer ticket in ${att.status} status`);
      if (user && user.role !== 'ADMIN' && att.email.toLowerCase() !== user.email.toLowerCase()) {
        throw httpError(403, 'Forbidden: You do not own this ticket');
      }

      const newBarcode = `TKT-${att.order_id || 'X'}-${att.id}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
      if (attRes.rowCount > 0) {
        await client.query(
          'UPDATE attendees SET email = $1, first_name = COALESCE($2, first_name), barcode = $3, updated_at = NOW() WHERE id = $4',
          [normalizedNewEmail, new_name || null, newBarcode, numId]
        );
      }

      const memAtt = memoryAttendees.get(numId);
      if (memAtt) {
        memAtt.email = normalizedNewEmail;
        if (new_name) memAtt.name = new_name;
        memAtt.barcode = newBarcode;
        memAtt.ticket_code = newBarcode;
        memAtt.updated_at = new Date().toISOString();
      }

      return {
        success: true,
        message: 'Ticket transferred successfully',
        barcode: newBarcode,
        new_email: normalizedNewEmail,
      };
    });
  }
}

export default new AttendeeService();
