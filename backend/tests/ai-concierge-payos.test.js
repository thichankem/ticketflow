/**
 * TicketFlow - AI Concierge & PayOS Integration Tests
 * File: backend/tests/ai-concierge-payos.test.js
 */

import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import request from 'supertest';
import app from '../src/app.js';
import { query, closePool } from '../src/config/db.js';
import aiService from '../src/services/ai.service.js';
import gatewayAdapter from '../src/services/gateway-adapter.js';
import ordersService from '../src/services/orders.service.js';

describe('AI Concierge & PayOS Dynamic VietQR Integration', () => {
  const createdOrderIds = [];

  async function cleanupOrder(orderId) {
    if (!orderId) return;
    await query('DELETE FROM payment_transactions WHERE order_id = $1', [orderId]).catch(() => {});
    await query('DELETE FROM refund_requests WHERE order_id = $1', [orderId]).catch(() => {});
    await query('DELETE FROM attendees WHERE order_id = $1', [orderId]).catch(() => {});
    await query('DELETE FROM order_items WHERE order_id = $1', [orderId]).catch(() => {});
    await query('DELETE FROM orders WHERE id = $1', [orderId]).catch(() => {});
  }

  after(async () => {
    for (const oid of createdOrderIds) {
      await cleanupOrder(oid);
    }
    await closePool();
  });

  test('1. GET /api/ai/status returns configuration metadata', async () => {
    const res = await request(app).get('/api/ai/status');
    assert.equal(res.status, 200);
    assert.equal(typeof res.body.gemini_configured, 'boolean');
    assert.ok(res.body.model);
  });

  test('2. POST /api/ai/chat rejects blank messages with 400 and falls back to local SQL RAG cleanly', async () => {
    const badRes = await request(app).post('/api/ai/chat').send({ message: '   ' });
    assert.equal(badRes.status, 400);

    const prevKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    try {
      const freeRes = await request(app).post('/api/ai/chat').send({ message: 'Sự kiện miễn phí sắp tới' });
      assert.equal(freeRes.status, 200);
      assert.equal(freeRes.body.mode, 'local_fallback');
      assert.ok(Array.isArray(freeRes.body.events) && freeRes.body.events.length > 0);
      for (const ev of freeRes.body.events) {
        assert.equal(ev.min_price, 0, `Expected free event but got ${ev.title} (${ev.min_price})`);
      }

      const edgeRes = await request(app).post('/api/ai/chat').send({ message: 'Sự kiện ở Vinhomes hoặc thuê xe' });
      assert.equal(edgeRes.status, 200);
      assert.ok(!edgeRes.body.reply.includes('Thừa Thiên Huế'), 'Word "thuê" must not falsely match Huế');
      assert.ok(!edgeRes.body.reply.includes('Nghệ An'), 'Word "Vinhomes" must not falsely match Vinh');

      const detailRes = await request(app).post('/api/ai/chat').send({
        message: 'Hướng dẫn gửi xe & cổng vào',
        current_event_id: 1,
      });
      assert.equal(detailRes.status, 200);
      assert.ok(detailRes.body.reply.includes('Gửi xe & Cổng vào'));
    } finally {
      if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey;
    }
  });

  test('3. AI booking draft validation enforces explicit intent, promo applicability, and discount types', () => {
    const mockCtx = {
      currentEventDetail: { id: 10 },
      catalogSummaries: [
        {
          id: 10,
          title: 'Test Concert',
          start_label: '19:00 Thứ Bảy, 19/12/2026',
          venue_name: 'Nhà hát Lớn',
          province: 'Hà Nội',
          tiers: [
            { id: 101, name: 'VIP', price_vnd: 500000, remaining: 5, min_per_order: 1, max_per_order: 4 },
            { id: 102, name: 'Standard', price_vnd: 200000, remaining: 10, min_per_order: 1, max_per_order: 10 },
          ],
          promos: [
            { code: 'VIP20', discount_type: 'PERCENT', discount: 20, applicable_ticket_ids: [101] },
            { code: 'EACH50', discount_type: 'FIXED', discount_applies_to: 'EACH_PRODUCT', discount: 50000, applicable_ticket_ids: null },
          ],
        },
      ],
    };

    const blockedInfo = aiService._validateBookingDraft(
      { event_id: 10, tier_name: 'Standard', quantity: 2 },
      'Sự kiện tháng 12 nên mua vé gì?',
      mockCtx
    );
    assert.equal(blockedInfo, null, 'Informational question with month number must not emit booking_draft');

    const vipDraft = aiService._validateBookingDraft(
      { event_id: 10, tier_name: 'VIP', quantity: 2, promo_code: 'VIP20' },
      'Đặt giúp mình 2 vé VIP',
      mockCtx
    );
    assert.ok(vipDraft);
    assert.equal(vipDraft.promo_code, 'VIP20');
    assert.equal(vipDraft.discount_amount, 200000);
    assert.equal(vipDraft.estimated_total, 800000);

    const wrongTierPromoDraft = aiService._validateBookingDraft(
      { event_id: 10, tier_name: 'Standard', quantity: 2, promo_code: 'VIP20' },
      'Đặt 2 vé Standard dùng mã VIP20',
      mockCtx
    );
    assert.ok(wrongTierPromoDraft);
    assert.equal(wrongTierPromoDraft.promo_code, null, 'Inapplicable tier promo must be stripped');
    assert.equal(wrongTierPromoDraft.discount_amount, 0);

    const eachProductDraft = aiService._validateBookingDraft(
      { event_id: 10, tier_name: 'Standard', quantity: 3, promo_code: 'EACH50' },
      'Mua 3 vé Standard mã EACH50',
      mockCtx
    );
    assert.ok(eachProductDraft);
    assert.equal(eachProductDraft.discount_amount, 150000);
    assert.equal(eachProductDraft.estimated_total, 450000);
  });

  test('4. buildVietQRPayload keeps orderId unambiguous even when short_id suffix starts with digits', () => {
    const payload = gatewayAdapter.buildVietQRPayload({
      orderId: 5,
      orderCode: 'ord_m4n9q2a7c18',
      amount: 150000,
    });
    const match = payload.addInfo.match(/TF(\d+)/i);
    assert.ok(match, `Expected TF<id> in ${payload.addInfo}`);
    assert.equal(Number(match[1]), 5, `addInfo ${payload.addInfo} must resolve back to orderId 5`);
  });

  test('5. GET /api/orders/:id/payment syncs PayOS PAID & CANCELLED states and PayOS webhook resolves by orderCode', async () => {
    const evRes = await query(
      `SELECT e.id, tt.id AS tier_id, tt.price
       FROM events e
       JOIN ticket_tiers tt ON tt.event_id = e.id
       WHERE e.deleted_at IS NULL AND e.status IN ('LIVE', 'PUBLISHED')
         AND tt.price > 0 AND tt.remaining_quantity >= 5
       ORDER BY e.id ASC LIMIT 1`
    );
    assert.ok(evRes.rowCount > 0, 'Seeded live paid event with available tickets must exist');
    const { id: eventId, tier_id: tierId, price } = evRes.rows[0];
    const unitPrice = Number(price);

    const reserved = await ordersService.reserveOrder({
      eventId,
      items: [{ ticket_tier_id: tierId, quantity: 1 }],
    });
    createdOrderIds.push(reserved.orderId);
    const guestToken = reserved.guest_session_token;

    await ordersService.checkoutOrder(reserved.orderId, {
      buyer: { name: 'PayOS Test Buyer', email: 'payos.test@example.com' },
      attendees: [{ name: 'PayOS Attendee', email: 'payos.test@example.com', ticket_tier_id: tierId }],
      payment_method: 'VIETQR',
      sessionToken: guestToken,
    });

    const prevPayos = {
      id: process.env.PAYOS_CLIENT_ID,
      key: process.env.PAYOS_API_KEY,
      chk: process.env.PAYOS_CHECKSUM_KEY,
    };
    const origFetch = globalThis.fetch;

    process.env.PAYOS_CLIENT_ID = 'test-payos-client';
    process.env.PAYOS_API_KEY = 'test-payos-api-key';
    process.env.PAYOS_CHECKSUM_KEY = 'test-payos-checksum-secret-key';

    const fakePayosOrderCode = Number(`${reserved.orderId}9999`);
    try {
      globalThis.fetch = async (url, init) => {
        if (String(url).includes('/v2/payment-requests') && (!init?.method || init.method === 'POST')) {
          return new Response(
            JSON.stringify({
              code: '00',
              data: {
                checkoutUrl: 'https://pay.payos.vn/web/mock',
                qrCode: '00020101021238570010A000000727',
                bin: '970422',
                accountNumber: '123456789',
                accountName: 'TICKETFLOW',
                amount: unitPrice,
                description: `TF${reserved.orderId}STEST`,
                paymentLinkId: 'plink_mock_1',
              },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
        if (String(url).includes('/v2/payment-requests/')) {
          return new Response(
            JSON.stringify({
              code: '00',
              data: {
                id: 'plink_mock_1',
                orderCode: fakePayosOrderCode,
                amount: unitPrice,
                amountPaid: unitPrice,
                amountRemaining: 0,
                status: 'PAID',
                transactions: [{ reference: `TXN_PAYOS_${reserved.orderId}`, counterAccountBankId: 'MB' }],
              },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
        return origFetch(url, init);
      };

      const payInit = await request(app)
        .post(`/api/orders/${reserved.orderId}/payment`)
        .set('x-order-token', guestToken)
        .send({ gateway: 'VIETQR' });
      assert.equal(payInit.status, 200);
      assert.equal(payInit.body.gateway_mode, 'PAYOS_LIVE');
      assert.ok(payInit.body.payment_intent_id.startsWith('PAYOS-'));

      const pollRes = await request(app)
        .get(`/api/orders/${reserved.orderId}/payment`)
        .query({ token: guestToken });
      assert.equal(pollRes.status, 200);
      assert.equal(pollRes.body.status, 'COMPLETED');
      assert.equal(pollRes.body.payment_status, 'PAYMENT_RECEIVED');

      // Also verify PayOS webhook resolution by orderCode when description does not include TF<id>
      const reserved2 = await ordersService.reserveOrder({
        eventId,
        items: [{ ticket_tier_id: tierId, quantity: 1 }],
      });
      createdOrderIds.push(reserved2.orderId);
      const token2 = reserved2.guest_session_token;
      await ordersService.checkoutOrder(reserved2.orderId, {
        buyer: { name: 'Webhook Buyer', email: 'payos.webhook@example.com' },
        attendees: [{ name: 'Webhook Attendee', email: 'payos.webhook@example.com', ticket_tier_id: tierId }],
        payment_method: 'VIETQR',
        sessionToken: token2,
      });
      const payInit2 = await request(app)
        .post(`/api/orders/${reserved2.orderId}/payment`)
        .set('x-order-token', token2)
        .send({ gateway: 'VIETQR' });
      const payosOrderCode2 = payInit2.body.vietqr?.payosOrderCode;
      assert.ok(payosOrderCode2);

      const webhookData = {
        orderCode: payosOrderCode2,
        amount: unitPrice,
        description: 'CHUYEN KHOAN NGAN HANG',
        reference: `WH_REF_${reserved2.orderId}`,
        code: '00',
        counterAccountBankId: 'TCB',
      };
      const sortedSigPayload = Object.keys(webhookData)
        .sort()
        .map((k) => `${k}=${webhookData[k]}`)
        .join('&');
      const sig = crypto
        .createHmac('sha256', process.env.PAYOS_CHECKSUM_KEY)
        .update(sortedSigPayload)
        .digest('hex');

      const whRes = await request(app)
        .post('/api/orders/webhook/payos')
        .send({ data: webhookData, signature: sig });
      assert.equal(whRes.status, 200);
      assert.equal(whRes.body.order.id, reserved2.orderId);
      assert.equal(whRes.body.order.status, 'COMPLETED');

      // Also verify PayOS CANCELLED polling releases inventory and transitions order to CANCELLED
      const reserved3 = await ordersService.reserveOrder({
        eventId,
        items: [{ ticket_tier_id: tierId, quantity: 1 }],
      });
      createdOrderIds.push(reserved3.orderId);
      const token3 = reserved3.guest_session_token;
      await ordersService.checkoutOrder(reserved3.orderId, {
        buyer: { name: 'Cancel Buyer', email: 'payos.cancel@example.com' },
        attendees: [{ name: 'Cancel Attendee', email: 'payos.cancel@example.com', ticket_tier_id: tierId }],
        payment_method: 'VIETQR',
        sessionToken: token3,
      });
      await request(app)
        .post(`/api/orders/${reserved3.orderId}/payment`)
        .set('x-order-token', token3)
        .send({ gateway: 'VIETQR' });

      globalThis.fetch = async (url, init) => {
        if (String(url).includes('/v2/payment-requests/')) {
          return new Response(
            JSON.stringify({
              code: '00',
              data: {
                id: 'plink_mock_cancel',
                orderCode: Number(`${reserved3.orderId}8888`),
                amount: unitPrice,
                amountPaid: 0,
                amountRemaining: unitPrice,
                status: 'CANCELLED',
                transactions: [],
              },
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
          );
        }
        return origFetch(url, init);
      };

      const cancelPollRes = await request(app)
        .get(`/api/orders/${reserved3.orderId}/payment`)
        .query({ token: token3 });
      assert.equal(cancelPollRes.status, 200);
      assert.equal(cancelPollRes.body.status, 'CANCELLED');
      assert.equal(cancelPollRes.body.payment_status, 'PAYMENT_FAILED');
    } finally {
      globalThis.fetch = origFetch;
      if (prevPayos.id === undefined) delete process.env.PAYOS_CLIENT_ID;
      else process.env.PAYOS_CLIENT_ID = prevPayos.id;
      if (prevPayos.key === undefined) delete process.env.PAYOS_API_KEY;
      else process.env.PAYOS_API_KEY = prevPayos.key;
      if (prevPayos.chk === undefined) delete process.env.PAYOS_CHECKSUM_KEY;
      else process.env.PAYOS_CHECKSUM_KEY = prevPayos.chk;
    }
  });
});
