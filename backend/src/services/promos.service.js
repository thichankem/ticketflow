import { query } from '../config/db.js';
import { httpError, requireEventOwner } from '../utils/http.js';

const stripHtml = (str) => (typeof str === 'string' ? str.replace(/<[^>]*>/g, '') : str);

const mapPromoRow = (r, ev) => {
  const defaultExp = ev?.start_date || new Date(new Date(r.created_at || Date.now()).getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();
  const finalExp = r.expiry || r.expiry_date || r.expires_at || defaultExp;
  const discount = Number(r.discount_amount ?? r.discount ?? 0);
  const usages = Number(r.usages ?? r.used_count ?? r.order_usage_count ?? 0);
  const maxUsesRaw = r.max_uses ?? r.max_allowed_usages;
  return {
    ...r,
    id: Number(r.id),
    event_id: Number(r.event_id),
    code: r.code,
    discount_type: r.discount_type,
    discount,
    discount_amount: discount,
    usages,
    used_count: usages,
    max_uses: maxUsesRaw != null ? Number(maxUsesRaw) : null,
    expiry: finalExp,
    expires_at: finalExp,
    is_active: true,
    created_at: r.created_at || new Date().toISOString(),
  };
};

class PromosService {
  async createPromo(eventId, data, user = null) {
    const numEventId = Number(eventId);
    const ev = await requireEventOwner(numEventId, user, true);
    const { code, discount_type = 'PERCENTAGE', discount_amount = 10, max_uses = 100, expires_at = null, expiry = null, expiry_date = null } = data;

    if (!code) throw httpError(400, 'Code is required');
    const cleanCode = stripHtml(code).toUpperCase().trim();
    if (discount_amount <= 0 || (discount_type === 'PERCENTAGE' && discount_amount > 100)) {
      throw httpError(400, 'Invalid discount amount');
    }

    const eventTargetDate = ev.end_date || ev.start_date;
    const isFuture = eventTargetDate && new Date(eventTargetDate).getTime() > Date.now();
    const defaultExpiry = isFuture ? eventTargetDate : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    const cleanExpiry = expires_at || expiry || expiry_date || defaultExpiry;

    const res = await query(
      `INSERT INTO promo_codes (
         event_id, code, discount_type, discount, max_allowed_usages, order_usage_count, expiry_date,
         created_at, updated_at
       ) VALUES ($1, $2, $3, $4, $5, 0, $6, NOW(), NOW())
       RETURNING *`,
      [numEventId, cleanCode, discount_type, discount_amount, max_uses, cleanExpiry]
    );
    return mapPromoRow(res.rows[0], ev);
  }

  async validatePromo(eventId, code, subtotal = 0) {
    const res = await query(
      'SELECT * FROM promo_codes WHERE event_id = $1 AND UPPER(code) = $2 AND deleted_at IS NULL LIMIT 1',
      [Number(eventId), code.toUpperCase().trim()]
    );
    if (res.rowCount === 0) throw httpError(404, 'Invalid or inactive promo code');

    const promo = mapPromoRow(res.rows[0]);
    const maxUses = promo.max_uses ?? 1000;
    const expiry = promo.expiry_date || promo.expiry;
    if (expiry && new Date(expiry).getTime() < Date.now()) throw httpError(422, 'Promo code has expired');
    if (promo.used_count >= maxUses) throw httpError(422, 'Promo code usage limit reached');

    const discount =
      promo.discount_type === 'PERCENTAGE'
        ? Math.floor((subtotal * promo.discount) / 100)
        : Math.min(subtotal, promo.discount);

    return { valid: true, promo, discount, new_total: Math.max(0, subtotal - discount) };
  }

  async decrementUsage(eventId, code) {
    await query(
      'UPDATE promo_codes SET order_usage_count = GREATEST(0, order_usage_count - 1) WHERE event_id = $1 AND UPPER(code) = $2',
      [Number(eventId), code.toUpperCase().trim()]
    );
  }

  async listPromos(eventId, user = null) {
    const numEventId = Number(eventId);
    const ev = await requireEventOwner(numEventId, user, false);
    const res = await query(
      `SELECT id, event_id, code, discount_type, discount,
              order_usage_count AS usages, order_usage_count AS used_count,
              max_allowed_usages AS max_uses, expiry_date AS expiry, created_at
       FROM promo_codes
       WHERE event_id = $1 AND deleted_at IS NULL
       ORDER BY id ASC`,
      [numEventId]
    );
    return (res.rows || []).map((r) => mapPromoRow(r, ev));
  }

  async updatePromo(eventId, promoId, data, user = null) {
    const numEventId = Number(eventId);
    const numPromoId = Number(promoId);
    const ev = await requireEventOwner(numEventId, user, true);

    const checkRes = await query('SELECT * FROM promo_codes WHERE id = $1 AND event_id = $2 AND deleted_at IS NULL', [numPromoId, numEventId]);
    if (checkRes.rowCount === 0) throw httpError(404, 'Promo code not found');
    const existing = checkRes.rows[0];

    const { code, discount_type, discount_amount, discount, max_uses, expires_at, expiry } = data;
    const newCode = code ? stripHtml(code).toUpperCase().trim() : existing.code;
    const newType = discount_type || existing.discount_type;
    const newDiscount = Number(discount_amount ?? discount ?? existing.discount);
    if (newDiscount <= 0 || (newType === 'PERCENTAGE' && newDiscount > 100)) {
      throw httpError(400, 'Invalid discount amount');
    }

    const newMaxUses = max_uses !== undefined ? (max_uses === null ? null : Number(max_uses)) : (existing.max_allowed_usages ?? null);
    const defaultExpiry = ev?.start_date || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
    const newExpiry = expires_at || expiry || data.expiry_date || existing.expiry_date || defaultExpiry;

    const res = await query(
      `UPDATE promo_codes
       SET code = $1, discount_type = $2, discount = $3, max_allowed_usages = $4, expiry_date = $5, updated_at = NOW()
       WHERE id = $6 AND event_id = $7
       RETURNING *`,
      [newCode, newType, newDiscount, newMaxUses, newExpiry, numPromoId, numEventId]
    );
    return mapPromoRow(res.rows[0], ev);
  }

  async deletePromo(eventId, promoId, user = null) {
    const numEventId = Number(eventId);
    const numPromoId = Number(promoId);
    await requireEventOwner(numEventId, user, false);

    try {
      const res = await query('UPDATE promo_codes SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1 AND event_id = $2 RETURNING id', [numPromoId, numEventId]);
      if (res.rowCount > 0) return true;
    } catch {
      const resDel = await query('DELETE FROM promo_codes WHERE id = $1 AND event_id = $2 RETURNING id', [numPromoId, numEventId]);
      if (resDel.rowCount > 0) return true;
    }

    throw httpError(404, 'Promo code not found');
  }
}

export default new PromosService();
