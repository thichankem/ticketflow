import { query } from '../config/db.js';
import { httpError, requireEventOwner } from '../utils/http.js';

const normalizeTier = (r) => ({
  ...r,
  id: Number(r.id),
  event_id: Number(r.event_id),
  price: Number(r.price),
  initial_quantity: Number(r.initial_quantity),
  remaining_quantity: Number(r.remaining_quantity),
  min_per_order: Number(r.min_per_order ?? 1),
  max_per_order: Number(r.max_per_order ?? 10),
  name: r.title,
  title: r.title,
  type: r.type,
  tier_type: r.type,
  total_quantity: Number(r.initial_quantity),
  is_hidden: Boolean(r.is_hidden),
});

class TicketsService {
  async listByEventId(eventId, includeHidden = false) {
    const sql = `SELECT * FROM ticket_tiers WHERE event_id = $1${includeHidden ? '' : ' AND is_hidden = false'} ORDER BY sort_order ASC, id ASC`;
    const res = await query(sql, [Number(eventId)]);
    return (res.rows || []).map(normalizeTier);
  }

  async getTierById(id) {
    const res = await query('SELECT * FROM ticket_tiers WHERE id = $1 LIMIT 1', [Number(id)]);
    return res.rowCount > 0 ? normalizeTier(res.rows[0]) : null;
  }

  async createTier(eventId, data, user = null) {
    const numEventId = Number(eventId);
    const {
      name,
      title = name,
      type = 'PAID',
      tier_type = type,
      price = 0,
      total_quantity = 10,
      min_per_order = 1,
      max_per_order = 10,
      is_hidden = false,
    } = data;

    const tierName = name || title;
    if (!tierName) throw httpError(400, 'Tier name is required');
    if (price < 0) throw httpError(400, 'Price cannot be negative');
    if (total_quantity <= 0) throw httpError(400, 'Total quantity must be greater than zero');
    if (min_per_order > max_per_order) throw httpError(400, 'min_per_order cannot exceed max_per_order');

    const calculatedPrice = tier_type.toUpperCase() === 'FREE' ? 0 : price;
    await requireEventOwner(numEventId, user, true);

    const res = await query(
      `INSERT INTO ticket_tiers (
         event_id, title, type, price, initial_quantity, remaining_quantity,
         min_per_order, max_per_order, is_hidden, created_at, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $5, $6, $7, $8, NOW(), NOW())
       RETURNING *`,
      [numEventId, tierName, tier_type.toUpperCase(), calculatedPrice, total_quantity, min_per_order, max_per_order, Boolean(is_hidden)]
    );
    return normalizeTier(res.rows[0]);
  }

  async updateTier(eventId, tierId, { title, name, price, quantity, total_quantity, initial_quantity, is_hidden }, user = null) {
    const numEventId = Number(eventId);
    const numTierId = Number(tierId);
    const tierName = title || name;
    const newQty = quantity ?? total_quantity ?? initial_quantity;

    await requireEventOwner(numEventId, user, false);

    const existing = await this.getTierById(numTierId);
    if (!existing || Number(existing.event_id) !== numEventId) {
      throw httpError(404, 'Ticket tier not found for this event');
    }
    if (price !== undefined && Number(price) < 0) throw httpError(400, 'Price cannot be negative');
    if (newQty !== undefined && Number(newQty) <= 0) throw httpError(400, 'Total quantity must be greater than zero');

    const oldQty = existing.initial_quantity || existing.total_quantity || 0;
    const qtyDiff = (newQty !== undefined ? Number(newQty) : oldQty) - oldQty;
    const res = await query(
      `UPDATE ticket_tiers
       SET title = COALESCE($1, title), price = COALESCE($2, price),
           initial_quantity = COALESCE($3, initial_quantity),
           remaining_quantity = GREATEST(0, remaining_quantity + $4),
           is_hidden = COALESCE($5, is_hidden), updated_at = NOW()
       WHERE id = $6 AND event_id = $7
       RETURNING *`,
      [
        tierName || null,
        price !== undefined ? Number(price) : null,
        newQty !== undefined ? Number(newQty) : null,
        qtyDiff,
        is_hidden !== undefined ? Boolean(is_hidden) : null,
        numTierId,
        numEventId,
      ]
    );
    if (res.rowCount === 0) throw httpError(404, 'Ticket tier not found for this event');
    return normalizeTier(res.rows[0]);
  }

  async deleteTier(eventId, tierId, user = null) {
    const numEventId = Number(eventId);
    const numTierId = Number(tierId);
    await requireEventOwner(numEventId, user, false);

    const [orderCheck, attCheck] = await Promise.all([
      query('SELECT count(*) FROM order_items WHERE ticket_tier_id = $1', [numTierId]),
      query('SELECT count(*) FROM attendees WHERE ticket_tier_id = $1', [numTierId]),
    ]);
    if (parseInt(orderCheck.rows?.[0]?.count || '0', 10) > 0 || parseInt(attCheck.rows?.[0]?.count || '0', 10) > 0) {
      throw httpError(409, 'Cannot delete ticket tier with existing orders or issued tickets (TIER_DELETION_LOCKED)', 'TIER_DELETION_LOCKED');
    }

    try {
      const res = await query('DELETE FROM ticket_tiers WHERE id = $1 AND event_id = $2 RETURNING id', [numTierId, numEventId]);
      if (res.rowCount > 0) return true;
    } catch {
      const resSoft = await query(
        'UPDATE ticket_tiers SET deleted_at = NOW(), is_hidden = true, updated_at = NOW() WHERE id = $1 AND event_id = $2 RETURNING id',
        [numTierId, numEventId]
      );
      if (resSoft.rowCount > 0) return true;
    }

    throw httpError(404, 'Ticket tier not found');
  }
}

export default new TicketsService();
