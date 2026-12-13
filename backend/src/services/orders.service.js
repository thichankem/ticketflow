import crypto from 'node:crypto';
import { withTransaction, releaseTickets, query, InventoryExhaustedError } from '../config/db.js';
import { generateTicketBarcode, httpError, requireEventOwner } from '../utils/http.js';
import promosService from './promos.service.js';
import eventsService from './events.service.js';
import recommendationService from './recommendation.service.js';
import refundService from './refund.service.js';
import paymentService from './payment.service.js';
import attendeeService from './attendee.service.js';
import mailService from './mail.service.js';

const mapOrderItemRow = (r) => ({
  ticket_tier_id: Number(r.ticket_tier_id),
  name: r.item_name,
  quantity: Number(r.quantity),
  unit_price: Number(r.price),
  total_price: Number(r.total_gross || r.total_before_additions),
});

const mapOrderAttendeeRow = (a, tierFallback = undefined) => ({
  id: Number(a.id),
  short_id: a.short_id,
  ...(a.order_id != null && { order_id: Number(a.order_id) }),
  ...(a.event_id != null && { event_id: Number(a.event_id) }),
  name: a.first_name || '',
  email: a.email,
  ...(a.ticket_tier_id != null && { ticket_tier_id: Number(a.ticket_tier_id) }),
  ...((a.tier_name || tierFallback !== undefined) && { tier_name: a.tier_name || tierFallback }),
  ticket_code: a.barcode,
  qr_hash: a.barcode,
  barcode: a.barcode,
  status: a.status,
  checked_in_at: a.checked_in_at,
});

const resolveCheckoutPayment = ({ status, expiresAt, total, subtotal, discount, paymentMethod, paymentIntentId, orderId }) => {
  if (status !== 'RESERVED') throw httpError(400, `Cannot checkout order in ${status} state`);
  if (expiresAt && new Date(expiresAt).getTime() < Date.now()) {
    throw httpError(400, 'Reservation hold has expired. Please reserve your tickets again.');
  }
  const isFreeOrder = Number(total) === 0 || Number(subtotal) - Number(discount) <= 0;
  const normalizedMethod = String(paymentMethod || 'VNPAY').toUpperCase();
  if (!isFreeOrder && !['VNPAY', 'VIETQR', 'PAYOS', 'GATEWAY_REDIRECT'].includes(normalizedMethod)) {
    throw httpError(400, 'Invalid payment method. Please use the online payment gateway.');
  }
  if (isFreeOrder) {
    return {
      isFreeOrder: true,
      resolvedOrderStatus: 'COMPLETED',
      resolvedPaymentStatus: 'NO_PAYMENT_REQUIRED',
      resolvedPaymentGateway: 'FREE',
      resolvedPaymentTxnId: paymentIntentId || null,
    };
  }
  return {
    isFreeOrder: false,
    resolvedOrderStatus: 'PENDING_PAYMENT',
    resolvedPaymentStatus: 'PENDING',
    resolvedPaymentGateway: normalizedMethod === 'PAYOS' ? 'VIETQR' : normalizedMethod,
    resolvedPaymentTxnId: paymentIntentId || `PI-${orderId}-${Date.now()}`,
  };
};

const maskEmail = (em) => {
  if (!em || typeof em !== 'string') return '';
  const [local, domain] = em.split('@');
  if (!domain) return '***';
  return local.length <= 2 ? `${local[0]}***@${domain}` : `${local[0]}***${local[local.length - 1]}@${domain}`;
};

const maskName = (nm) =>
  !nm || typeof nm !== 'string'
    ? ''
    : nm.trim().split(/\s+/).map((p) => (p.length <= 1 ? p : `${p[0]}***`)).join(' ');

const isEventOrganizerOwner = async (eventId, user) => {
  if (!user || user.role !== 'ORGANIZER') return false;
  const ev = await eventsService.getEventById(eventId);
  return Boolean(
    ev &&
      (Number(ev.account_id) === Number(user.account_id) ||
        Number(ev.organizer_id) === Number(user.id) ||
        Number(ev.user_id) === Number(user.id))
  );
};

async function releaseOrderInventory(client, orderId, eventId, promoCode, targetOrderStatus = null) {
  const lockRes = await client.query(
    'SELECT id, inventory_released_at FROM orders WHERE id = $1 FOR UPDATE',
    [orderId]
  );
  if (lockRes.rowCount === 0) return;

  if (!lockRes.rows[0].inventory_released_at) {
    const itemsRes = await client.query('SELECT ticket_tier_id, quantity FROM order_items WHERE order_id = $1', [orderId]);
    if (itemsRes.rows?.length > 0) {
      await releaseTickets(client, itemsRes.rows);
    }
  }
  await client.query("UPDATE attendees SET status = 'CANCELLED', updated_at = NOW() WHERE order_id = $1", [orderId]);
  if (targetOrderStatus) {
    await client.query(
      'UPDATE orders SET status = $1, inventory_released_at = COALESCE(inventory_released_at, NOW()), updated_at = NOW() WHERE id = $2',
      [targetOrderStatus, orderId]
    );
  }
  if (promoCode && eventId) {
    await promosService.decrementUsage(eventId, promoCode).catch(() => {});
  }
}

class OrdersService {
  constructor() {
    this.cleanupInterval = setInterval(() => {
      this.cleanupExpiredReservations().catch(() => {});
    }, 15000);
    if (typeof this.cleanupInterval?.unref === 'function') {
      this.cleanupInterval.unref();
    }
  }

  async cleanupExpiredReservations() {
    try {
      const res = await query(
        "SELECT id, event_id, promo_code FROM orders WHERE status IN ('RESERVED', 'PENDING_PAYMENT') AND reserved_until < NOW()"
      );
      for (const row of res.rows || []) {
        await withTransaction(async (client) => {
          const check = await client.query(
            "SELECT id FROM orders WHERE id = $1 AND status IN ('RESERVED', 'PENDING_PAYMENT') FOR UPDATE",
            [Number(row.id)]
          );
          if (check.rowCount > 0) {
            await releaseOrderInventory(client, Number(row.id), Number(row.event_id), row.promo_code, 'EXPIRED');
          }
        });
      }
    } catch (err) {
      console.warn('[cleanupExpiredReservations] Cleanup error:', err.message);
    }
  }

  async reserveOrder({ eventId, items = [], promoCode = null, user = null }) {
    await this.cleanupExpiredReservations();

    const numEventId = Number(eventId);
    const event = await eventsService.getEventById(numEventId);
    if (!event) throw httpError(404, 'Event not found');

    const eventStatus = (event.status || '').toUpperCase();
    if (eventStatus !== 'PUBLISHED' && eventStatus !== 'LIVE') {
      throw httpError(400, `Sự kiện hiện không mở bán vé (Event is not currently open for ticket sales, status: ${eventStatus || 'DRAFT'})`);
    }
    if (event.end_date && new Date(event.end_date).getTime() < Date.now()) {
      throw httpError(400, 'Event has already ended, cannot reserve tickets');
    }
    if (!items || items.length === 0) {
      throw httpError(400, 'No ticket items specified for reservation');
    }

    const consolidatedMap = new Map();
    for (const it of items) {
      if (!it.ticket_tier_id || !it.quantity || it.quantity <= 0) {
        throw httpError(400, 'Invalid item: ticket_tier_id and positive quantity required');
      }
      const tierId = Number(it.ticket_tier_id);
      const qty = Number(it.quantity);
      if (consolidatedMap.has(tierId)) {
        consolidatedMap.get(tierId).quantity += qty;
      } else {
        consolidatedMap.set(tierId, { ...it, ticket_tier_id: tierId, quantity: qty });
      }
    }
    const sortedItems = Array.from(consolidatedMap.values()).sort((a, b) => a.ticket_tier_id - b.ticket_tier_id);

    const guestSessionSecret = crypto.randomBytes(32).toString('hex');
    const guestSecretHash = crypto.createHash('sha256').update(guestSessionSecret).digest('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    let orderId;
    let orderShortId;
    let reservedItems = [];
    let subtotal = 0;
    let discount = 0;
    let total = 0;

    await withTransaction(async (client) => {
      for (const it of sortedItems) {
        const tierRes = await client.query(
          'SELECT id, event_id, title, price, remaining_quantity, min_per_order, max_per_order FROM ticket_tiers WHERE id = $1 FOR UPDATE',
          [it.ticket_tier_id]
        );
        if (tierRes.rowCount === 0) throw httpError(404, `Ticket tier #${it.ticket_tier_id} not found`);

        const tier = tierRes.rows[0];
        if (Number(tier.event_id) !== numEventId) {
          throw httpError(400, `Ticket tier #${it.ticket_tier_id} does not belong to event #${eventId}`);
        }
        if (it.quantity > tier.max_per_order) {
          throw httpError(400, `Quantity ${it.quantity} exceeds maximum allowed of ${tier.max_per_order}`);
        }
        if (it.quantity < tier.min_per_order) {
          throw httpError(400, `Quantity ${it.quantity} below minimum required of ${tier.min_per_order}`);
        }
        if (Number(tier.remaining_quantity) < it.quantity) {
          throw new InventoryExhaustedError(tier.id, it.quantity, tier.remaining_quantity);
        }

        await client.query(
          'UPDATE ticket_tiers SET remaining_quantity = remaining_quantity - $1, updated_at = NOW() WHERE id = $2',
          [it.quantity, tier.id]
        );

        const unitPrice = Number(tier.price);
        const itemTotal = unitPrice * it.quantity;
        subtotal += itemTotal;
        reservedItems.push({
          ticket_tier_id: tier.id,
          name: tier.title,
          quantity: it.quantity,
          unit_price: unitPrice,
          total_price: itemTotal,
        });
      }

      let appliedPromoCode = null;
      if (promoCode && numEventId) {
        const cleanCode = promoCode.toUpperCase().trim();
        const promoLock = await client.query(
          'SELECT id, code, discount, discount_type, discount_applies_to, applicable_ticket_ids, max_allowed_usages, order_usage_count, expiry_date, deleted_at FROM promo_codes WHERE event_id = $1 AND UPPER(code) = $2 FOR UPDATE',
          [numEventId, cleanCode]
        );
        if (promoLock.rowCount === 0) {
          throw httpError(400, 'Mã giảm giá không tồn tại hoặc không hợp lệ (Promo code not found or invalid)');
        }

        const pRow = promoLock.rows[0];
        if (pRow.deleted_at != null) throw httpError(400, 'Promo code is inactive or disabled');
        if (pRow.expiry_date && new Date(pRow.expiry_date) < new Date()) throw httpError(400, 'Promo code has expired');

        if (pRow.max_allowed_usages == null || Number(pRow.order_usage_count || 0) < Number(pRow.max_allowed_usages)) {
          let applicableTierIds = null;
          if (pRow.applicable_ticket_ids != null) {
            try {
              const parsed = Array.isArray(pRow.applicable_ticket_ids)
                ? pRow.applicable_ticket_ids
                : JSON.parse(pRow.applicable_ticket_ids);
              if (!Array.isArray(parsed)) throw new Error('bad format');
              applicableTierIds = parsed.map(Number);
            } catch {
              throw httpError(400, 'Invalid promo code configuration (applicable_ticket_ids format error)');
            }
            if (applicableTierIds.length === 0) {
              throw httpError(400, 'Mã giảm giá chưa được gán cho bất kỳ hạng vé nào (Promo code is not assigned to any ticket tiers)');
            }
          }

          let eligibleItems = reservedItems;
          if (applicableTierIds?.length > 0) {
            eligibleItems = reservedItems.filter((it) => applicableTierIds.includes(Number(it.ticket_tier_id)));
            if (eligibleItems.length === 0) {
              throw httpError(400, 'Mã giảm giá không áp dụng cho loại vé đã chọn (Promo code does not apply to selected ticket tiers)');
            }
          }

          const eligibleSubtotal = eligibleItems.reduce((acc, it) => acc + it.total_price, 0);
          const discountType = (pRow.discount_type || 'PERCENTAGE').toUpperCase();
          const discountVal = Number(pRow.discount || 0);
          const appliesTo = (pRow.discount_applies_to || 'ORDER').toUpperCase();

          const disc = ['PERCENT', 'PERCENTAGE'].includes(discountType)
            ? Math.round((eligibleSubtotal * discountVal) / 100)
            : appliesTo === 'EACH_PRODUCT'
              ? eligibleItems.reduce((acc, it) => acc + discountVal * it.quantity, 0)
              : discountVal;

          discount = Math.min(disc, eligibleSubtotal);
          appliedPromoCode = pRow.code;
          await client.query('UPDATE promo_codes SET order_usage_count = order_usage_count + 1, updated_at = NOW() WHERE id = $1', [pRow.id]);
        }
      }

      total = Math.max(0, subtotal - discount);
      const orderRes = await client.query(
        `INSERT INTO orders (
           short_id, public_id, event_id, user_id, status, subtotal, total_before_additions,
           discount_amount, total_gross, promo_code, session_secret_hash, reserved_until, currency, created_at, updated_at
         ) VALUES ($1, $2, $3, $4, 'RESERVED', $5, $5, $6, $7, $8, $9, $10, 'VND', NOW(), NOW())
         RETURNING id, short_id`,
        [
          `ord_${Date.now().toString().slice(-6)}`,
          `ord_pub_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
          numEventId,
          user ? user.id : null,
          subtotal,
          discount,
          total,
          appliedPromoCode,
          guestSecretHash,
          expiresAt,
        ]
      );
      orderId = Number(orderRes.rows[0].id);
      orderShortId = orderRes.rows[0].short_id;

      for (const it of reservedItems) {
        await client.query(
          `INSERT INTO order_items (
             order_id, ticket_tier_id, item_name, quantity, price,
             total_before_additions, total_tax, total_service_fee, total_gross,
             created_at, updated_at
           ) VALUES ($1, $2, $3, $4, $5, $6, 0, 0, $6, NOW(), NOW())`,
          [orderId, it.ticket_tier_id, it.name, it.quantity, it.unit_price, it.total_price]
        );
      }
    });

    const summary = {
      id: orderId,
      orderId,
      orderShortId,
      status: 'RESERVED',
      items: reservedItems,
      subtotal,
      discount,
      total,
      expires_at: expiresAt,
      seats: [],
    };
    return {
      ...summary,
      guest_session_token: guestSessionSecret,
      session_token: guestSessionSecret,
      message: 'Tickets reserved successfully for 15 minutes',
      order: summary,
    };
  }

  _verifyGuestSecret(providedSecret, order) {
    if (!providedSecret || typeof providedSecret !== 'string') return false;
    if ([order.public_id, order.short_id, order.orderShortId, String(order.id)].includes(providedSecret)) {
      return false;
    }
    if (!order.session_secret_hash) return false;
    const providedHash = crypto.createHash('sha256').update(providedSecret).digest('hex');
    const a = Buffer.from(providedHash, 'utf8');
    const b = Buffer.from(order.session_secret_hash, 'utf8');
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }

  async _fetchOrderGraph(numId) {
    if (!Number.isInteger(numId) || numId <= 0) return null;
    const res = await query('SELECT * FROM orders WHERE id = $1 LIMIT 1', [numId]);
    if (res.rowCount === 0) return null;
    const row = res.rows[0];

    const [itemsRes, attRes] = await Promise.all([
      query('SELECT * FROM order_items WHERE order_id = $1', [numId]),
      query(
        `SELECT a.*, tt.title AS tier_name
         FROM attendees a
         LEFT JOIN ticket_tiers tt ON a.ticket_tier_id = tt.id
         WHERE a.order_id = $1
         ORDER BY a.id ASC`,
        [numId]
      ),
    ]);

    return {
      id: Number(row.id),
      orderShortId: row.short_id,
      public_id: row.public_id,
      short_id: row.short_id,
      session_secret_hash: row.session_secret_hash,
      event_id: Number(row.event_id),
      user_id: row.user_id ? Number(row.user_id) : null,
      subtotal: Number(row.subtotal),
      discount: Number(row.discount_amount),
      total: Number(row.total_gross),
      total_gross: Number(row.total_gross),
      promo_code: row.promo_code,
      status: row.status,
      payment_status: row.payment_status,
      payment_gateway: row.payment_gateway,
      payment_transaction_id: row.payment_transaction_id,
      provider_txn_ref: row.provider_txn_ref,
      vnp_pay_date: row.vnp_pay_date,
      refund_idempotency_key: row.refund_idempotency_key,
      refund_gateway_ref: row.refund_gateway_ref,
      total_refunded: Number(row.total_refunded || 0),
      inventory_released_at: row.inventory_released_at,
      buyer: { name: row.first_name || '', email: row.email || '' },
      items: (itemsRes.rows || []).map(mapOrderItemRow),
      attendees: (attRes.rows || []).map((a) => mapOrderAttendeeRow(a)),
      expires_at: row.reserved_until,
      created_at: row.created_at,
    };
  }

  async getOrderById(orderId, user = null, sessionSecret = null) {
    const order = await this._fetchOrderGraph(Number(orderId));
    if (!order) throw httpError(404, 'Order not found');
    await this.authorizeOrderAccess(order, user, sessionSecret);
    return order;
  }

  async authorizeOrderAccess(order, user = null, sessionSecret = null) {
    if (!order) throw httpError(404, 'Order not found');
    const currentUser = user?.user || user;
    const currentSecret = user?.sessionSecret || sessionSecret;

    if (currentUser?.role === 'ADMIN') return true;
    if (order.user_id) {
      if (currentUser && Number(currentUser.id) === Number(order.user_id)) return true;
      if (await isEventOrganizerOwner(order.event_id, currentUser)) return true;
      throw httpError(403, 'Forbidden: You do not own this order');
    }
    if (await isEventOrganizerOwner(order.event_id, currentUser)) return true;
    if (!this._verifyGuestSecret(currentSecret, order)) {
      throw httpError(403, 'Forbidden: Accessing or modifying guest orders requires valid cryptographic order session token');
    }
    return true;
  }

  async checkoutOrder(
    orderId,
    { buyer = {}, attendees = [], payment_method = 'VNPAY', payment_intent_id = null, user = null, sessionToken = null }
  ) {
    const numId = Number(orderId);
    const order = await this.getOrderById(numId, user, sessionToken);
    if (order.status !== 'RESERVED') throw httpError(400, `Cannot checkout order in ${order.status} state`);
    if (!buyer.name || !buyer.email) throw httpError(400, 'Buyer name and email are required');

    const createdAttendees = [];
    const attendeeSource = attendees?.length > 0 ? attendees : [{ name: buyer.name, email: buyer.email }];
    let paymentPlan;

    await withTransaction(async (client) => {
      const checkRes = await client.query(
        'SELECT id, event_id, status, reserved_until, subtotal, discount_amount, total_gross FROM orders WHERE id = $1 FOR UPDATE',
        [numId]
      );
      if (checkRes.rowCount === 0) throw httpError(404, 'Order not found');
      const dbRow = checkRes.rows[0];

      paymentPlan = resolveCheckoutPayment({
        status: dbRow.status,
        expiresAt: dbRow.reserved_until,
        total: dbRow.total_gross,
        subtotal: dbRow.subtotal,
        discount: dbRow.discount_amount,
        paymentMethod: payment_method,
        paymentIntentId: payment_intent_id,
        orderId: order.id,
      });

      const { resolvedOrderStatus, resolvedPaymentStatus, resolvedPaymentGateway, resolvedPaymentTxnId } = paymentPlan;
      await client.query(
        `UPDATE orders
         SET status = $1, first_name = $2, email = $3, payment_status = $4,
             payment_gateway = $5, payment_transaction_id = $6, updated_at = NOW()
         WHERE id = $7`,
        [resolvedOrderStatus, buyer.name, buyer.email, resolvedPaymentStatus, resolvedPaymentGateway, resolvedPaymentTxnId, numId]
      );

      const isOrderActive = resolvedOrderStatus === 'COMPLETED';
      const initialAttendeeStatus = isOrderActive ? 'ACTIVE' : 'PENDING';
      const defaultTierId = order.items?.[0]?.ticket_tier_id || 1;

      for (const att of attendeeSource) {
        const barcode = isOrderActive ? generateTicketBarcode() : null;
        const attName = att.name || buyer.name;
        const attEmail = (att.email || buyer.email).toLowerCase().trim();
        const attTierId = att.ticket_tier_id || defaultTierId;
        const attRes = await client.query(
          `INSERT INTO attendees (
             short_id, public_id, order_id, ticket_tier_id, event_id,
             first_name, last_name, email, status, barcode, created_at, updated_at
           ) VALUES ($1, $2, $3, $4, $5, $6, '', $7, $8, $9, NOW(), NOW())
           RETURNING *`,
          [
            `att_${crypto.randomBytes(6).toString('hex')}`,
            `att_pub_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`,
            order.id,
            attTierId,
            Number(dbRow.event_id),
            attName,
            attEmail,
            initialAttendeeStatus,
            barcode,
          ]
        );
        createdAttendees.push(mapOrderAttendeeRow(attRes.rows[0]));
      }
    });

    Object.assign(order, {
      buyer: { name: buyer.name, email: buyer.email.toLowerCase().trim() },
      payment_method,
      payment_intent_id,
      payment_gateway: paymentPlan.resolvedPaymentGateway,
      payment_status: paymentPlan.resolvedPaymentStatus,
      payment_transaction_id: paymentPlan.resolvedPaymentTxnId,
      status: paymentPlan.resolvedOrderStatus,
      attendees: createdAttendees,
      ...(paymentPlan.resolvedOrderStatus === 'COMPLETED' && { paid_at: new Date().toISOString() }),
    });

    if (order.user_id && order.event_id) {
      recommendationService.trackPurchase(order.user_id, order.event_id);
    }
    if (paymentPlan.resolvedOrderStatus === 'COMPLETED') {
      mailService.sendOrderConfirmationEmail(order.id).catch(() => {});
    }

    return {
      order,
      status: order.status,
      payment_status: order.payment_status,
      payment_url: !paymentPlan.isFreeOrder ? `/api/orders/${order.id}/payment` : null,
      payment_intent_id: order.payment_transaction_id,
      email_configured: mailService.isConfigured(),
      attendees: createdAttendees,
    };
  }

  async cancelOrder(orderId, user = null, sessionSecret = null) {
    const numId = Number(orderId);
    const order = await this.getOrderById(numId, user, sessionSecret);

    if (order.status === 'COMPLETED' || order.status === 'PAID') {
      throw httpError(400, 'Order is already paid/completed, cannot cancel directly. Vui lòng sử dụng quy trình/chính sách hoàn tiền (Please use the refund process).');
    }
    if (order.status === 'REFUNDED') throw httpError(400, 'Order is already refunded, cannot cancel.');
    if (order.status === 'CANCELLED') throw httpError(400, 'Order is already cancelled');
    if (order.status !== 'RESERVED' && order.status !== 'PENDING_PAYMENT') {
      throw httpError(400, `Cannot cancel order in ${order.status} state`);
    }

    await withTransaction((client) => releaseOrderInventory(client, numId, order.event_id, order.promo_code, 'CANCELLED'));

    order.status = 'CANCELLED';
    order.attendees = (order.attendees || []).map((a) => ({ ...a, status: 'CANCELLED' }));
    return { message: 'Order cancelled and inventory restored', order };
  }

  async getDigitalReceipt(orderIdentifier, { user = null, sessionSecret = null } = {}) {
    const identifier = String(orderIdentifier).trim();
    let order = null;
    let isAuthorized = false;

    const hasReceiptAccess = (ord) =>
      (user && (user.role === 'ADMIN' || (ord.user_id && Number(ord.user_id) === Number(user.id)) ||
        (ord.buyer?.email && user.email && ord.buyer.email.toLowerCase() === user.email.toLowerCase()))) ||
      Boolean(sessionSecret && this._verifyGuestSecret(sessionSecret, ord));

    if (/^\d+$/.test(identifier)) {
      if (!user && !sessionSecret) {
        throw httpError(401, 'Unauthorized: Please log in to view receipt for this order');
      }
      order = await this._fetchOrderGraph(Number(identifier));
      if (order) {
        if (!hasReceiptAccess(order)) {
          throw httpError(403, 'Forbidden: You do not have permission to view this receipt');
        }
        isAuthorized = true;
      }
    } else {
      const res = await query('SELECT id FROM orders WHERE public_id = $1 OR short_id = $1 LIMIT 1', [identifier]);
      if (res.rowCount > 0) {
        order = await this._fetchOrderGraph(Number(res.rows[0].id));
        if (order && hasReceiptAccess(order)) isAuthorized = true;
      }
    }

    if (!order) throw httpError(404, 'Receipt not found for the given order identifier');

    const event = await eventsService.getEventById(order.event_id);
    const buyerData = isAuthorized
      ? (order.buyer || {})
      : {
          name: maskName(order.buyer?.name || 'Ticket Buyer'),
          email: maskEmail(order.buyer?.email || ''),
        };

    return {
      receipt_id: `RCP-${order.orderShortId || order.short_id || order.id}`,
      order_id: order.id,
      order_short_id: order.orderShortId || order.short_id,
      event: {
        id: event ? event.id : order.event_id,
        title: event ? event.title : 'Event Registration',
        starts_at: event ? event.starts_at || event.start_date : null,
        location: event ? event.location : 'Online',
      },
      buyer: buyerData,
      items: order.items || [],
      subtotal: order.subtotal || 0,
      discount: order.discount || 0,
      total: order.total || 0,
      payment_status: order.payment_status || (order.total === 0 ? 'NO_PAYMENT_REQUIRED' : 'PAYMENT_RECEIVED'),
      payment_gateway: order.payment_gateway || (order.total === 0 ? 'FREE' : 'ONLINE'),
      transaction_id: order.payment_transaction_id || `TXN-SIM-${order.id}`,
      issued_at: order.paid_at || order.created_at || new Date().toISOString(),
      attendees: (order.attendees || []).map((a) => {
        const matchedItem = (order.items || []).find((it) => Number(it.ticket_tier_id) === Number(a.ticket_tier_id));
        return {
          id: a.id,
          name: isAuthorized ? (a.name || 'Ticket Buyer') : maskName(a.name || 'Ticket Buyer'),
          email: isAuthorized ? a.email : maskEmail(a.email),
          ticket_tier_id: a.ticket_tier_id,
          tier_name: a.tier_name || matchedItem?.name || 'General Admission',
          ticket_code: isAuthorized ? a.barcode || a.ticket_code : 'REDACTED_PUBLIC_VIEW',
          qr_hash: isAuthorized ? a.barcode || a.ticket_code : 'REDACTED_PUBLIC_VIEW',
          barcode: isAuthorized ? a.barcode : 'REDACTED_PUBLIC_VIEW',
          seat: null,
          status: a.status,
        };
      }),
    };
  }

  refundOrder(orderId, user = null, reason = 'Customer requested refund', options = {}) {
    return refundService.refundOrder(orderId, user, reason, options);
  }

  massRefundEvent(eventId, user = null) {
    return refundService.massRefundEvent(eventId, user);
  }

  processPayment(orderId, options = {}) {
    return paymentService.processPayment(orderId, options, this);
  }

  handlePaymentWebhook(payload) {
    return paymentService.handlePaymentWebhook(payload);
  }

  getAttendeesByEvent(eventId, user) {
    return attendeeService.getAttendeesByEvent(eventId, user);
  }

  createGuestAttendee(eventId, data, user) {
    return attendeeService.createGuestAttendee(eventId, data, user);
  }

  updateAttendee(eventId, attendeeId, data, user) {
    return attendeeService.updateAttendee(eventId, attendeeId, data, user);
  }

  deleteAttendee(eventId, attendeeId, user) {
    return attendeeService.deleteAttendee(eventId, attendeeId, user);
  }

  async getAllOrders() {
    const res = await query(`
      SELECT 
        o.id, o.short_id, o.event_id,
        COALESCE(e.title, '') AS event_title,
        o.first_name, o.last_name,
        TRIM(CONCAT(COALESCE(o.first_name, ''), ' ', COALESCE(o.last_name, ''))) AS customer_name,
        COALESCE(o.email, '') AS customer_email,
        o.total_gross, o.payment_gateway, o.status, o.created_at
      FROM orders o
      LEFT JOIN events e ON o.event_id = e.id
      ORDER BY o.id DESC
    `);
    return (res.rows || []).map((r) => {
      const fullName = r.customer_name || r.first_name || '';
      return {
        id: Number(r.id),
        short_id: r.short_id,
        orderShortId: r.short_id,
        event_id: Number(r.event_id || 0),
        event_title: r.event_title || '',
        first_name: r.first_name || '',
        last_name: r.last_name || '',
        customer_name: fullName,
        buyer_name: fullName,
        customer_email: r.customer_email,
        email: r.customer_email,
        payment_gateway: r.payment_gateway || 'VNPAY',
        total_gross: Number(r.total_gross),
        status: r.status,
        created_at: r.created_at,
      };
    });
  }

  async getOrdersByEvent(eventId, user) {
    const numEventId = Number(eventId);
    await requireEventOwner(numEventId, user);

    const res = await query(
      `SELECT id, short_id, COALESCE(email, '') AS customer_email,
              first_name, last_name, subtotal, discount_amount, total_gross,
              status, payment_gateway, payment_status, payment_transaction_id,
              provider_txn_ref, vnp_bank_code, updated_at AS paid_at, created_at
       FROM orders
       WHERE event_id = $1
       ORDER BY id DESC`,
      [numEventId]
    );
    return (res.rows || []).map((r) => ({
      id: Number(r.id),
      short_id: r.short_id,
      customer_email: r.customer_email,
      email: r.customer_email,
      first_name: r.first_name || '',
      last_name: r.last_name || '',
      subtotal: Number(r.subtotal),
      discount_amount: Number(r.discount_amount),
      total_gross: Number(r.total_gross),
      status: r.status,
      payment_gateway: r.payment_gateway || (Number(r.total_gross) === 0 ? 'FREE' : 'VNPAY'),
      payment_status: r.payment_status || '',
      payment_transaction_id: r.payment_transaction_id || null,
      provider_txn_ref: r.provider_txn_ref || null,
      bank_code: r.vnp_bank_code || null,
      paid_at: r.paid_at || null,
      created_at: r.created_at,
    }));
  }

  async getUserOrders(user) {
    if (!user) throw httpError(401, 'Unauthorized: Please log in to view orders');
    const res = await query(
      `SELECT o.*, e.title AS event_title, e.start_date AS starts_at, e.location AS event_location
       FROM orders o
       LEFT JOIN events e ON o.event_id = e.id
       WHERE o.user_id = $1 OR LOWER(o.email) = $2
       ORDER BY o.id DESC`,
      [Number(user.id), (user.email || '').toLowerCase().trim()]
    );
    const rows = res.rows || [];
    if (rows.length === 0) return [];

    const orderIds = rows.map((r) => Number(r.id));
    const attRes = await query(
      `SELECT a.*, COALESCE(t.title, '') AS tier_name
       FROM attendees a
       LEFT JOIN ticket_tiers t ON a.ticket_tier_id = t.id
       WHERE a.order_id = ANY($1)
       ORDER BY a.id ASC`,
      [orderIds]
    );
    const attendeesByOrder = new Map();
    for (const a of attRes.rows || []) {
      const oid = Number(a.order_id);
      if (!attendeesByOrder.has(oid)) attendeesByOrder.set(oid, []);
      attendeesByOrder.get(oid).push(mapOrderAttendeeRow(a, 'Standard Ticket'));
    }

    return rows.map((row) => {
      const numOrderId = Number(row.id);
      return {
        id: numOrderId,
        orderShortId: row.short_id,
        event_id: Number(row.event_id),
        event_title: row.event_title || 'Ticketflow Event',
        event_date: row.starts_at,
        event_location: row.event_location || 'Event Venue',
        subtotal: Number(row.subtotal),
        discount: Number(row.discount_amount),
        total: Number(row.total_gross),
        payment_method: row.payment_gateway || 'VNPAY',
        paymentMethod: row.payment_gateway || 'VNPAY',
        status: row.status,
        payment_status: row.payment_status,
        created_at: row.created_at,
        attendees: attendeesByOrder.get(numOrderId) || [],
      };
    });
  }
}

export default new OrdersService();
