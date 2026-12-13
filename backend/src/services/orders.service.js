import crypto from 'node:crypto';
import { withTransaction, releaseTickets, query, InventoryExhaustedError } from '../config/db.js';
import { memoryOrders, memoryAttendees, getNextOrderId, getNextAttendeeId } from '../data/order-store.js';
import { requireEventOwner, httpError } from '../utils/http.js';
import promosService from './promos.service.js';
import eventsService from './events.service.js';
import notificationsService from './notifications.service.js';
import recommendationService from './recommendation.service.js';
import refundService from './refund.service.js';
import paymentService from './payment.service.js';
import attendeeService from './attendee.service.js';
import mailService from './mail.service.js';

export { InventoryExhaustedError };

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

const buildCheckoutAttendee = ({ id, orderId, eventId, name, email, ticketTierId, barcode, seat, status }) => ({
  id,
  order_id: orderId,
  event_id: eventId,
  name,
  email,
  ticket_tier_id: ticketTierId,
  ticket_code: barcode,
  qr_hash: barcode,
  barcode,
  seat,
  status,
});

const resolveCheckoutPayment = ({ status, expiresAt, total, subtotal, discount, paymentMethod, paymentIntentId, orderId }) => {
  if (status !== 'RESERVED') throw httpError(400, `Cannot checkout order in ${status} state`);
  if (expiresAt && new Date(expiresAt).getTime() < Date.now()) {
    throw httpError(400, 'Reservation hold has expired. Please reserve your tickets again.');
  }
  const isFreeOrder = Number(total) === 0 || Number(subtotal) - Number(discount) <= 0;
  const normalizedMethod = String(paymentMethod || 'VNPAY').toUpperCase();
  const isGateway = ['VNPAY', 'VIETQR', 'PAYOS', 'GATEWAY_REDIRECT'].includes(normalizedMethod);
  if (!isFreeOrder && !isGateway) {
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

/**
 * OrderDomainModel / OrdersService
 * Authoritative service managing Order lifecycle, atomic inventory reservations,
 * checkout sessions, cancellations, and digital receipts.
 */
class OrdersService {
  constructor() {
    this.cleanupInterval = setInterval(() => {
      this.cleanupExpiredReservations().catch(() => {});
    }, 15000);
    if (this.cleanupInterval && typeof this.cleanupInterval.unref === 'function') {
      this.cleanupInterval.unref();
    }
  }

  async cleanupExpiredReservations() {
    try {
      const res = await query(
        "SELECT id, event_id, promo_code FROM orders WHERE (status = 'RESERVED' OR status = 'PENDING_PAYMENT') AND reserved_until < NOW()"
      );
      if (res.rows && res.rows.length > 0) {
        for (const row of res.rows) {
          const numOrderId = Number(row.id);
          const numEventId = Number(row.event_id);

          await withTransaction(async (client) => {
            const lockRes = await client.query(
              "SELECT id, status, inventory_released_at FROM orders WHERE id = $1 AND (status = 'RESERVED' OR status = 'PENDING_PAYMENT') FOR UPDATE",
              [numOrderId]
            );
            if (lockRes.rowCount === 0) return;

            const alreadyReleased = Boolean(lockRes.rows[0].inventory_released_at);
            if (!alreadyReleased) {
              const itemsRes = await client.query(
                'SELECT ticket_tier_id, quantity FROM order_items WHERE order_id = $1',
                [numOrderId]
              );
              if (itemsRes.rows && itemsRes.rows.length > 0) {
                await releaseTickets(client, itemsRes.rows);
              }
            }
            // Cancel any attendees created in PENDING state
            await client.query("UPDATE attendees SET status = 'CANCELLED', updated_at = NOW() WHERE order_id = $1", [numOrderId]);
            await client.query("UPDATE orders SET status = 'EXPIRED', inventory_released_at = COALESCE(inventory_released_at, NOW()), updated_at = NOW() WHERE id = $1", [numOrderId]);
          });

          if (row.promo_code) {
            await promosService.decrementUsage(numEventId, row.promo_code);
          }

          const memOrder = memoryOrders.get(numOrderId);
          if (memOrder) {
            memOrder.status = 'EXPIRED';
            if (memOrder.attendees && Array.isArray(memOrder.attendees)) {
              for (const a of memOrder.attendees) a.status = 'CANCELLED';
            }
          }
          notificationsService.triggerRestockNotification(numEventId).catch(() => {});
        }
      }
    } catch (err) {
      console.warn('[cleanupExpiredReservations] Cleanup error:', err.message);
    }

    const nowMs = Date.now();
    for (const memOrder of memoryOrders.values()) {
      if ((memOrder.status === 'RESERVED' || memOrder.status === 'PENDING_PAYMENT') && memOrder.expires_at) {
        if (nowMs > new Date(memOrder.expires_at).getTime()) {
          memOrder.status = 'EXPIRED';
          if (memOrder.attendees && Array.isArray(memOrder.attendees)) {
            for (const a of memOrder.attendees) a.status = 'CANCELLED';
          }
          if (memOrder.promo_code) {
            promosService.decrementUsage(memOrder.event_id, memOrder.promo_code);
          }
          notificationsService.triggerRestockNotification(memOrder.event_id).catch(() => {});
        }
      }
    }
  }

  async reserveOrder({ eventId, items = [], promoCode = null, user = null }) {
    await this.cleanupExpiredReservations();

    const numEventId = Number(eventId);
    const event = await eventsService.getEventById(numEventId);
    if (!event) throw httpError(404, 'Event not found');

    // Event Lifecycle & Sales Window Verification (TF-P1-07)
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

    // Consolidate duplicate ticket items by ticket_tier_id before validating order limits (TF-V4-F08)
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
    const consolidatedItems = Array.from(consolidatedMap.values());

    let reservedItems = [];
    let subtotal = 0;
    let discount = 0;
    let total = 0;
    let appliedPromo = null;
    let orderId = getNextOrderId();
    let orderShortId = `ORD-${1000 + orderId}`;
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    // Cryptographically secure guest session secret and hash (TF-V3-P1-02)
    const guestSessionSecret = crypto.randomBytes(32).toString('hex');
    const guestSecretHash = crypto.createHash('sha256').update(guestSessionSecret).digest('hex');

    try {
      await withTransaction(async (client) => {
        // Atomic Tier Price Locking & Inventory Reservation on consolidated items (TF-V4-P1-03, TF-V4-F08)
        const sortedItems = [...consolidatedItems].sort((a, b) => Number(a.ticket_tier_id) - Number(b.ticket_tier_id));
        reservedItems = [];
        subtotal = 0;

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
            name: tier.name || tier.title,
            quantity: it.quantity,
            unit_price: unitPrice,
            total_price: itemTotal,
          });
        }

        // Atomic Voucher Validation & Claim within Database Transaction against real schema (TF-V4-F04, V6-10)
        discount = 0;
        appliedPromo = null;
        if (promoCode && numEventId) {
          const cleanCode = promoCode.toUpperCase().trim();
          const promoLock = await client.query(
            'SELECT id, event_id, code, discount, discount_type, discount_applies_to, applicable_ticket_ids, max_allowed_usages, order_usage_count, expiry_date, deleted_at FROM promo_codes WHERE event_id = $1 AND UPPER(code) = $2 FOR UPDATE',
            [numEventId, cleanCode]
          );

          if (promoLock.rowCount === 0) {
            throw httpError(400, 'Mã giảm giá không tồn tại hoặc không hợp lệ (Promo code not found or invalid)');
          }

          const pRow = promoLock.rows[0];
          if (pRow.deleted_at != null) throw httpError(400, 'Promo code is inactive or disabled');
          if (pRow.expiry_date && new Date(pRow.expiry_date) < new Date()) throw httpError(400, 'Promo code has expired');

          if (pRow.max_allowed_usages != null && Number(pRow.order_usage_count || 0) >= Number(pRow.max_allowed_usages)) {
            discount = 0;
            appliedPromo = null;
          } else {
            let applicableTierIds = null;
            if (pRow.applicable_ticket_ids != null) {
              try {
                const parsed = Array.isArray(pRow.applicable_ticket_ids)
                  ? pRow.applicable_ticket_ids
                  : typeof pRow.applicable_ticket_ids === 'string'
                    ? JSON.parse(pRow.applicable_ticket_ids)
                    : null;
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
            if (applicableTierIds && applicableTierIds.length > 0) {
              eligibleItems = reservedItems.filter((it) => applicableTierIds.includes(Number(it.ticket_tier_id)));
              if (eligibleItems.length === 0) {
                throw httpError(400, 'Mã giảm giá không áp dụng cho loại vé đã chọn (Promo code does not apply to selected ticket tiers)');
              }
            }

            const eligibleSubtotal = eligibleItems.reduce((acc, it) => acc + it.total_price, 0);
            const discountType = (pRow.discount_type || 'PERCENTAGE').toUpperCase();
            const discountVal = Number(pRow.discount || 0);
            const appliesTo = (pRow.discount_applies_to || 'ORDER').toUpperCase();

            const disc = (discountType === 'PERCENT' || discountType === 'PERCENTAGE')
              ? Math.round((eligibleSubtotal * discountVal) / 100)
              : appliesTo === 'EACH_PRODUCT'
                ? eligibleItems.reduce((acc, it) => acc + (discountVal * it.quantity), 0)
                : discountVal;

            discount = Math.min(disc, eligibleSubtotal);
            appliedPromo = pRow;

            await client.query(
              'UPDATE promo_codes SET order_usage_count = order_usage_count + 1, updated_at = NOW() WHERE id = $1',
              [pRow.id]
            );
          }
        }

        total = Math.max(0, subtotal - discount);
        const publicId = `ord_pub_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
        const shortId = `ord_${Date.now().toString().slice(-6)}`;
        const orderInsertSql = `
          INSERT INTO orders (
            short_id, public_id, event_id, user_id, status, subtotal, total_before_additions,
            discount_amount, total_gross, promo_code, session_secret_hash, reserved_until, currency, created_at, updated_at
          ) VALUES ($1, $2, $3, $4, 'RESERVED', $5, $5, $6, $7, $8, $9, $10, 'VND', NOW(), NOW())
          RETURNING id, short_id, public_id, status
        `;
        const orderRes = await client.query(orderInsertSql, [
          shortId,
          publicId,
          numEventId,
          user ? user.id : null,
          subtotal,
          discount,
          total,
          appliedPromo ? appliedPromo.code : null,
          guestSecretHash,
          expiresAt,
        ]);

        if (orderRes.rowCount > 0) {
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
        }
      });
    } catch (err) {
      if (err instanceof InventoryExhaustedError || err.statusCode === 409 || err.statusCode === 400 || err.statusCode === 404) {
        throw err;
      }
      // Fail closed: Never silently fallback to RAM when database operation fails (TF-V3-P0-06)
      console.error('[OrdersService.reserveOrder] DB transaction failed, fail closed:', err.message);
      throw err;
    }

    const reservedOrder = {
      id: orderId,
      orderShortId,
      event_id: numEventId,
      user_id: user ? user.id : null,
      items: reservedItems,
      subtotal,
      discount,
      promo_code: appliedPromo ? appliedPromo.code : null,
      total,
      status: 'RESERVED',
      expires_at: expiresAt,
      session_secret: guestSessionSecret,
      session_secret_hash: guestSecretHash,
      seats: [],
      created_at: new Date().toISOString(),
    };

    memoryOrders.set(orderId, reservedOrder);

    const responsePayload = {
      orderId,
      orderShortId,
      status: 'RESERVED',
      items: reservedItems,
      subtotal,
      discount,
      total,
      expires_at: expiresAt,
      guest_session_token: guestSessionSecret,
      session_token: guestSessionSecret,
      seats: [],
      message: 'Tickets reserved successfully for 15 minutes',
    };
    responsePayload.order = { ...responsePayload };

    return responsePayload;
  }

  _verifyGuestSecret(providedSecret, order) {
    if (!providedSecret || typeof providedSecret !== 'string') return false;
    // Strictly reject public identifiers as secrets (TF-P1-B)
    if (
      providedSecret === order.public_id ||
      providedSecret === order.short_id ||
      providedSecret === order.orderShortId ||
      providedSecret === String(order.id)
    ) {
      return false;
    }
    if (order.session_secret && providedSecret === order.session_secret) {
      return true;
    }
    if (order.session_secret_hash) {
      const providedHash = crypto.createHash('sha256').update(providedSecret).digest('hex');
      const a = Buffer.from(providedHash, 'utf8');
      const b = Buffer.from(order.session_secret_hash, 'utf8');
      return a.length === b.length && crypto.timingSafeEqual(a, b);
    }
    return false;
  }

  async getOrderById(orderId, user = null, sessionSecret = null) {
    const numId = Number(orderId);
    let order = memoryOrders.get(numId);
    if (!order) {
      try {
        const res = await query('SELECT * FROM orders WHERE id = $1 LIMIT 1', [numId]);
        if (res.rowCount > 0) {
          const row = res.rows[0];

          let items = [];
          try {
            const itemsRes = await query('SELECT * FROM order_items WHERE order_id = $1', [numId]);
            items = (itemsRes.rows || []).map(mapOrderItemRow);
          } catch {}

          let attendees = [];
          try {
            const attRes = await query(
              `SELECT a.*, tt.title AS tier_name
               FROM attendees a
               LEFT JOIN ticket_tiers tt ON a.ticket_tier_id = tt.id
               WHERE a.order_id = $1
               ORDER BY a.id ASC`,
              [numId]
            );
            attendees = (attRes.rows || []).map((a) => mapOrderAttendeeRow(a));
          } catch {}

          order = {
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
            status: row.status,
            payment_status: row.payment_status,
            payment_gateway: row.payment_gateway,
            payment_transaction_id: row.payment_transaction_id,
            provider_txn_ref: row.provider_txn_ref,
            refund_idempotency_key: row.refund_idempotency_key,
            refund_gateway_ref: row.refund_gateway_ref,
            total_refunded: Number(row.total_refunded || 0),
            inventory_released_at: row.inventory_released_at,
            buyer: { name: row.first_name || '', email: row.email || '' },
            items,
            attendees,
            expires_at: row.reserved_until,
            created_at: row.created_at,
          };
          memoryOrders.set(numId, order);
        }
      } catch {}
    } else if (order && (!order.items || order.items.length === 0)) {
      try {
        const itemsRes = await query('SELECT * FROM order_items WHERE order_id = $1', [numId]);
        if (itemsRes.rows?.length) order.items = itemsRes.rows.map(mapOrderItemRow);
      } catch {}
    }

    if (!order) throw httpError(404, 'Order not found');

    await this.authorizeOrderAccess(order, user, sessionSecret);
    return order;
  }

  /**
   * Unified authorization function for all order read/modify/cancel endpoints (TF-V3-P0-03).
   */
  async authorizeOrderAccess(order, user = null, sessionSecret = null) {
    if (!order) throw httpError(404, 'Order not found');
    const currentUser = user && user.user ? user.user : user;
    const currentSecret = user && user.sessionSecret ? user.sessionSecret : sessionSecret;

    if (currentUser && currentUser.role === 'ADMIN') return true;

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
    let order = memoryOrders.get(numId);
    if (!order) {
      order = await this.getOrderById(numId, user, sessionToken).catch(() => null);
    }
    if (!order) throw httpError(404, 'Order not found');

    await this.authorizeOrderAccess(order, user, sessionToken);
    if (order.status !== 'RESERVED') throw httpError(400, `Cannot checkout order in ${order.status} state`);
    if (!buyer.name || !buyer.email) throw httpError(400, 'Buyer name and email are required');

    const createdAttendees = [];
    const attendeeSource = attendees?.length > 0 ? attendees : [{ name: buyer.name, email: buyer.email }];
    let resolvedOrderStatus = 'PENDING_PAYMENT';
    let resolvedPaymentStatus = 'PENDING';
    let resolvedPaymentGateway = payment_method || 'VNPAY';
    let resolvedPaymentTxnId = payment_intent_id || `PI-${order.id}-${Date.now()}`;
    let isFreeOrder = false;

    // Atomic Checkout Database Transaction under row lock (TF-V4-P1-02, TF-V4-F07)
    await withTransaction(async (client) => {
      const checkRes = await client.query(
        'SELECT id, event_id, status, reserved_until, subtotal, discount_amount, total_gross FROM orders WHERE id = $1 FOR UPDATE',
        [numId]
      );
      const isInDb = checkRes.rowCount > 0;
      if (!isInDb && process.env.NODE_ENV === 'production') throw httpError(404, 'Order not found');

      const dbRow = isInDb ? checkRes.rows[0] : null;
      const paymentPlan = resolveCheckoutPayment({
        status: isInDb ? dbRow.status : order.status,
        expiresAt: isInDb ? dbRow.reserved_until : order.expires_at,
        total: isInDb ? dbRow.total_gross : order.total,
        subtotal: isInDb ? dbRow.subtotal : order.subtotal,
        discount: isInDb ? dbRow.discount_amount : (order.discount || 0),
        paymentMethod: payment_method,
        paymentIntentId: payment_intent_id,
        orderId: order.id,
      });

      ({ isFreeOrder, resolvedOrderStatus, resolvedPaymentStatus, resolvedPaymentGateway, resolvedPaymentTxnId } = paymentPlan);

      const resolvedEventId = dbRow?.event_id || order.event_id || 1;
      const isOrderActive = resolvedOrderStatus === 'COMPLETED';
      const initialAttendeeStatus = isOrderActive ? 'ACTIVE' : 'PENDING';
      const defaultTierId = order.items?.[0]?.ticket_tier_id || 1;

      if (isInDb) {
        await client.query(
          `UPDATE orders
           SET status = $1, first_name = $2, email = $3, payment_status = $4,
               payment_gateway = $5, payment_transaction_id = $6, updated_at = NOW()
           WHERE id = $7`,
          [resolvedOrderStatus, buyer.name, buyer.email, resolvedPaymentStatus, resolvedPaymentGateway, resolvedPaymentTxnId, numId]
        );
      }

      for (let i = 0; i < attendeeSource.length; i++) {
        const att = attendeeSource[i];
        let attId = getNextAttendeeId();
        const barcode = isOrderActive
          ? `TKT-${order.id}-${attId}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`
          : null;
        const seat = order.seats?.[i] || null;
        const attName = att.name || buyer.name;
        const attEmail = (att.email || buyer.email).toLowerCase().trim();
        const attTierId = att.ticket_tier_id || defaultTierId;

        if (isInDb) {
          const publicId = `att_pub_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
          const shortId = `att_${crypto.randomBytes(6).toString('hex')}`;
          const attRes = await client.query(
            `INSERT INTO attendees (
               short_id, public_id, order_id, ticket_tier_id, event_id,
               first_name, last_name, email, status, barcode, created_at, updated_at
             ) VALUES ($1, $2, $3, $4, $5, $6, '', $7, $8, $9, NOW(), NOW())
             RETURNING id, short_id, public_id, barcode`,
            [shortId, publicId, order.id, attTierId, resolvedEventId, attName, attEmail, initialAttendeeStatus, barcode]
          );
          if (attRes.rowCount > 0) attId = Number(attRes.rows[0].id);
        }

        createdAttendees.push(buildCheckoutAttendee({
          id: attId, orderId: order.id, eventId: resolvedEventId, name: attName,
          email: attEmail, ticketTierId: attTierId, barcode, seat, status: initialAttendeeStatus,
        }));
      }
    });

    // Mutate in-memory state only after successful database commit (TF-V4-F07)
    order.buyer = {
      name: buyer.name,
      email: buyer.email.toLowerCase().trim(),
    };
    order.payment_method = payment_method;
    order.payment_intent_id = payment_intent_id;
    order.payment_gateway = resolvedPaymentGateway;
    order.payment_status = resolvedPaymentStatus;
    order.payment_transaction_id = resolvedPaymentTxnId;
    order.status = resolvedOrderStatus;
    if (resolvedOrderStatus === 'COMPLETED') {
      order.paid_at = new Date().toISOString();
    }

    // Mutate in-memory state only after successful database commit
    order.attendees = createdAttendees;
    for (const a of createdAttendees) {
      memoryAttendees.set(a.id, a);
    }

    if (order.user_id && order.event_id) {
      recommendationService.trackPurchase(order.user_id, order.event_id);
    }

    if (resolvedOrderStatus === 'COMPLETED') {
      mailService.sendOrderConfirmationEmail(order.id).catch(() => {});
    }

    return {
      order,
      status: order.status,
      payment_status: order.payment_status,
      payment_url: !isFreeOrder ? `/api/orders/${order.id}/payment` : null,
      payment_intent_id: order.payment_transaction_id,
      email_configured: mailService.isConfigured(),
      attendees: createdAttendees,
    };
  }

  async _restoreInventoryAndHolds(order) {
    if (!order) return;
    const numId = Number(order.id);

    try {
      if (order.items && order.items.length > 0) {
        await releaseTickets(null, order.items);
      } else if (numId) {
        const itemsRes = await query('SELECT ticket_tier_id, quantity FROM order_items WHERE order_id = $1', [numId]);
        if (itemsRes.rows && itemsRes.rows.length > 0) {
          await releaseTickets(null, itemsRes.rows);
        }
      }
    } catch (relErr) {
      console.warn('[OrdersService._restoreInventoryAndHolds] DB ticket release notice:', relErr.message);
    }

    if (order.promo_code && order.event_id) {
      await promosService.decrementUsage(order.event_id, order.promo_code);
    }

    if (order.event_id) {
      notificationsService.triggerRestockNotification(order.event_id).catch(() => {});
    }
  }

  async cancelOrder(orderId, user = null, sessionSecret = null) {
    const numId = Number(orderId);
    const currentUser = user && user.user ? user.user : user;
    const currentSecret = user && user.sessionSecret ? user.sessionSecret : sessionSecret;

    let order = memoryOrders.get(numId);
    if (!order) {
      order = await this.getOrderById(numId, currentUser, currentSecret).catch(() => null);
    }
    if (!order) throw httpError(404, 'Order not found');

    await this.authorizeOrderAccess(order, currentUser, currentSecret);

    if (order.status === 'COMPLETED' || order.status === 'PAID') {
      throw httpError(400, 'Order is already paid/completed, cannot cancel directly. Vui lòng sử dụng quy trình/chính sách hoàn tiền (Please use the refund process).');
    }
    if (order.status === 'REFUNDED') throw httpError(400, 'Order is already refunded, cannot cancel.');
    if (order.status === 'CANCELLED') throw httpError(400, 'Order is already cancelled');
    if (order.status !== 'RESERVED' && order.status !== 'PENDING_PAYMENT') {
      throw httpError(400, `Cannot cancel order in ${order.status} state`);
    }

    await this._restoreInventoryAndHolds(order);

    order.status = 'CANCELLED';
    if (order.attendees && Array.isArray(order.attendees)) {
      for (const att of order.attendees) {
        att.status = 'CANCELLED';
        const memAtt = memoryAttendees.get(att.id);
        if (memAtt) memAtt.status = 'CANCELLED';
      }
    }
    try {
      await query(`UPDATE orders SET status = 'CANCELLED', updated_at = NOW() WHERE id = $1`, [numId]);
      await query(`UPDATE attendees SET status = 'CANCELLED', updated_at = NOW() WHERE order_id = $1`, [numId]);
    } catch {}
    return {
      message: 'Order cancelled and inventory restored',
      order,
    };
  }

  async getDigitalReceipt(orderIdentifier, { user = null, sessionSecret = null } = {}) {
    let order = null;
    let isAuthorized = false;
    const isNumeric = /^\d+$/.test(String(orderIdentifier).trim());

    const hasReceiptAccess = (ord) =>
      (user && (user.role === 'ADMIN' || (ord.user_id && Number(ord.user_id) === Number(user.id)) ||
        (ord.buyer?.email && user.email && ord.buyer.email.toLowerCase() === user.email.toLowerCase()))) ||
      Boolean(sessionSecret && this._verifyGuestSecret(sessionSecret, ord));

    if (isNumeric) {
      const numId = Number(orderIdentifier);
      if (!user && !sessionSecret) {
        throw httpError(401, 'Unauthorized: Please log in to view receipt for this order');
      }
      order = memoryOrders.get(numId);
      if (!order) {
        try {
          const res = await query('SELECT * FROM orders WHERE id = $1 LIMIT 1', [numId]);
          if (res.rowCount > 0) {
            order = await this.getOrderById(numId, user, sessionSecret).catch(() => null);
          }
        } catch {}
      }
      if (order) {
        if (!hasReceiptAccess(order)) {
          throw httpError(403, 'Forbidden: You do not have permission to view this receipt');
        }
        isAuthorized = true;
      }
    } else {
      const tokenStr = String(orderIdentifier).trim();
      try {
        const res = await query('SELECT id FROM orders WHERE public_id = $1 OR short_id = $1 LIMIT 1', [tokenStr]);
        if (res.rowCount > 0) {
          order = await this.getOrderById(res.rows[0].id, { role: 'ADMIN' }).catch(() => null);
        }
      } catch {}

      if (!order) {
        for (const ord of memoryOrders.values()) {
          if ([ord.public_id, ord.orderShortId, ord.short_id].includes(tokenStr)) {
            order = ord;
            break;
          }
        }
      }

      if (order && hasReceiptAccess(order)) isAuthorized = true;
    }

    if (!order) throw httpError(404, 'Receipt not found for the given order identifier');

    const event = await eventsService.getEventById(order.event_id);

    const buyerData = isAuthorized
      ? (order.buyer || {})
      : {
          name: maskName(order.buyer?.name || order.first_name || 'Ticket Buyer'),
          email: maskEmail(order.buyer?.email || order.email || ''),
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
          name: isAuthorized ? (a.name || a.first_name || 'Ticket Buyer') : maskName(a.name || a.first_name || 'Ticket Buyer'),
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

  // Delegations to cohesive domain services (Composition over Inheritance)
  async refundOrder(orderId, user = null, reason = 'Customer requested refund', options = {}) {
    return refundService.refundOrder(orderId, user, reason, options);
  }

  async massRefundEvent(eventId, user = null) {
    return refundService.massRefundEvent(eventId, user);
  }

  async processPayment(orderId, options = {}) {
    return paymentService.processPayment(orderId, options, this);
  }

  async handlePaymentWebhook(payload) {
    return paymentService.handlePaymentWebhook(payload, this);
  }

  async getAttendeesByEvent(eventId, user) {
    return attendeeService.getAttendeesByEvent(eventId, user);
  }

  async createGuestAttendee(eventId, data, user) {
    return attendeeService.createGuestAttendee(eventId, data, user);
  }

  async updateAttendee(eventId, attendeeId, data, user) {
    return attendeeService.updateAttendee(eventId, attendeeId, data, user);
  }

  async deleteAttendee(eventId, attendeeId, user) {
    return attendeeService.deleteAttendee(eventId, attendeeId, user);
  }

  async checkInAttendee(eventId, data, user) {
    return attendeeService.checkInAttendee(eventId, data, user);
  }

  getMemoryOrders() {
    return Array.from(memoryOrders.values());
  }

  getMemoryAttendees() {
    return Array.from(memoryAttendees.values());
  }

  async getAllOrders() {
    try {
      const sql = `
        SELECT 
          o.id,
          o.short_id,
          o.event_id,
          COALESCE(e.title, '') AS event_title,
          o.first_name,
          o.last_name,
          TRIM(CONCAT(COALESCE(o.first_name, ''), ' ', COALESCE(o.last_name, ''))) AS customer_name,
          COALESCE(o.email, '') AS customer_email,
          COALESCE(o.email, '') AS email,
          o.total_gross,
          o.payment_gateway,
          o.status,
          o.created_at
        FROM orders o
        LEFT JOIN events e ON o.event_id = e.id
        ORDER BY o.id DESC
      `;
      const res = await query(sql);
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
          customer_email: r.customer_email || r.email || '',
          email: r.customer_email || r.email || '',
          payment_gateway: r.payment_gateway || 'VNPAY',
          total_gross: Number(r.total_gross),
          status: r.status,
          created_at: r.created_at,
        };
      });
    } catch (dbErr) {
      console.warn('[OrdersService.getAllOrders] DB error, using fallback:', dbErr.message);
    }

    const list = [];
    for (const o of memoryOrders.values()) {
      list.push({
        id: o.id,
        orderShortId: o.orderShortId || `ORD-${o.id}`,
        event_id: Number(o.event_id || o.eventId || 0),
        customer_email: o.buyer?.email || o.email || '',
        email: o.buyer?.email || o.email || '',
        total_gross: Number(o.total || o.total_gross || 0),
        status: o.status,
        created_at: o.created_at || new Date().toISOString(),
      });
    }
    list.sort((a, b) => b.id - a.id);
    return list;
  }

  async getOrdersByEvent(eventId, user) {
    const numEventId = Number(eventId);
    await requireEventOwner(numEventId, user);

    try {
      const sql = `
        SELECT 
          id,
          short_id,
          COALESCE(email, '') AS customer_email,
          COALESCE(email, '') AS email,
          first_name,
          last_name,
          subtotal,
          discount_amount,
          total_gross,
          status,
          payment_gateway,
          payment_status,
          payment_transaction_id,
          provider_txn_ref,
          vnp_bank_code,
          updated_at AS paid_at,
          created_at
        FROM orders
        WHERE event_id = $1
        ORDER BY id DESC
      `;
      const res = await query(sql, [numEventId]);
      return (res.rows || []).map((r) => ({
        id: Number(r.id),
        short_id: r.short_id,
        customer_email: r.customer_email || r.email || '',
        email: r.customer_email || r.email || '',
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
    } catch (dbErr) {
      console.warn('[OrdersService.getOrdersByEvent] DB error, using fallback:', dbErr.message);
    }

    const list = [];
    for (const o of memoryOrders.values()) {
      if (o.event_id === numEventId) {
        list.push({
          id: o.id,
          orderShortId: o.orderShortId || `ORD-${o.id}`,
          customer_email: o.buyer?.email || o.email || '',
          email: o.buyer?.email || o.email || '',
          first_name: o.buyer?.name ? o.buyer.name.split(' ')[0] : '',
          last_name:
            o.buyer?.name && o.buyer.name.split(' ').length > 1 ? o.buyer.name.split(' ').slice(1).join(' ') : '',
          subtotal: Number(o.subtotal || 0),
          discount_amount: Number(o.discount || 0),
          total_gross: Number(o.total || o.total_gross || 0),
          status: o.status,
          created_at: o.created_at || new Date().toISOString(),
        });
      }
    }
    list.sort((a, b) => b.id - a.id);
    return list;
  }

  async getUserOrders(user) {
    if (!user) throw httpError(401, 'Unauthorized: Please log in to view orders');

    const userId = Number(user.id);
    const userEmail = (user.email || '').toLowerCase().trim();

    try {
      const sql = `
        SELECT o.*, e.title AS event_title, e.start_date AS starts_at, e.location AS event_location
        FROM orders o
        LEFT JOIN events e ON o.event_id = e.id
        WHERE o.user_id = $1 OR LOWER(o.email) = $2
        ORDER BY o.id DESC
      `;
      const res = await query(sql, [userId, userEmail]);
      const resultOrders = [];
      for (const row of res.rows || []) {
        const numOrderId = Number(row.id);
        const attRes = await query(
          `
          SELECT a.*, COALESCE(t.title, '') AS tier_name
          FROM attendees a
          LEFT JOIN ticket_tiers t ON a.ticket_tier_id = t.id
          WHERE a.order_id = $1
          ORDER BY a.id ASC
        `,
          [numOrderId]
        );

        resultOrders.push({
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
          attendees: attRes.rows.map((a) => mapOrderAttendeeRow(a, 'Standard Ticket')),
        });
      }
      return resultOrders;
    } catch (dbErr) {
      console.warn('[OrdersService.getUserOrders] DB error, using fallback:', dbErr.message);
    }

    const list = [];
    for (const o of memoryOrders.values()) {
      const matchUser =
        (o.user_id && Number(o.user_id) === userId) ||
        (o.buyer?.email && o.buyer.email.toLowerCase() === userEmail);
      if (matchUser) {
        const orderAttendees = [];
        for (const a of memoryAttendees.values()) {
          if (a.order_id === o.id) {
            orderAttendees.push(a);
          }
        }
        list.push({
          id: o.id,
          orderShortId: o.orderShortId || `ORD-${o.id}`,
          event_id: o.event_id,
          event_title: o.event_title || 'Ticketflow Event',
          event_location: o.event_location || o.location || 'Event Venue',
          event_date: o.event_date || o.starts_at || null,
          subtotal: Number(o.subtotal || o.total || 0),
          discount: Number(o.discount || o.discount_amount || 0),
          total: Number(o.total || 0),
          payment_method: o.payment_method || o.paymentMethod || o.payment_gateway || 'VNPAY',
          paymentMethod: o.payment_method || o.paymentMethod || o.payment_gateway || 'VNPAY',
          status: o.status,
          created_at: o.created_at || new Date().toISOString(),
          attendees: o.attendees && o.attendees.length > 0 ? o.attendees : orderAttendees,
        });
      }
    }
    list.sort((a, b) => b.id - a.id);
    return list;
  }
}

export default new OrdersService();
