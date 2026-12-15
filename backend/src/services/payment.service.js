import crypto from 'node:crypto';
import { query, withTransaction, releaseTickets } from '../config/db.js';
import promosService from './promos.service.js';
import gatewayAdapter, { formatVnpDate } from './gateway-adapter.js';
import mailService from './mail.service.js';
import recommendationService from './recommendation.service.js';
import { generateTicketBarcode, httpError } from '../utils/http.js';
import { appCache } from '../utils/cache.js';

export { gatewayAdapter };

function _applyAndBuildLatePaymentResult(order, { payment_method, finalTxnId, providerTxnRef, payDate, bankCode }) {
  Object.assign(order, {
    status: 'EXPIRED_PAYMENT_PENDING_REFUND',
    payment_status: 'LATE_PAYMENT_CAPTURED',
    payment_gateway: payment_method,
    payment_transaction_id: finalTxnId,
    provider_txn_ref: providerTxnRef,
    vnp_pay_date: payDate,
    vnp_bank_code: bankCode,
    inventory_released_at: order.inventory_released_at || new Date().toISOString(),
  });

  return {
    success: false,
    late_payment: true,
    status: 'EXPIRED_PAYMENT_PENDING_REFUND',
    payment_status: 'LATE_PAYMENT_CAPTURED',
    message: 'Payment received after ticket hold expired. Inventory was released and automated refund is initiated (REFUND_REQUIRED).',
    order,
  };
}

async function _loadOrder(numId, orderPublicId = null) {
  let row = null;
  if (numId) {
    const res = await query('SELECT * FROM orders WHERE id = $1 LIMIT 1', [numId]);
    if (res.rowCount > 0) row = res.rows[0];
  } else if (orderPublicId) {
    const res = await query(
      'SELECT * FROM orders WHERE public_id = $1 OR short_id = $1 OR provider_txn_ref = $1 LIMIT 1',
      [orderPublicId]
    );
    if (res.rowCount > 0) row = res.rows[0];
  }
  if (!row) return null;

  const itemsRes = await query('SELECT ticket_tier_id, quantity FROM order_items WHERE order_id = $1', [row.id]);
  return {
    ...row,
    id: Number(row.id),
    event_id: Number(row.event_id),
    user_id: row.user_id ? Number(row.user_id) : null,
    total_gross: Number(row.total_gross),
    total: Number(row.total_gross),
    items: itemsRes.rows || [],
  };
}

async function _activateOrderAttendees(client, orderId) {
  const attRes = await client.query('SELECT id, barcode FROM attendees WHERE order_id = $1', [orderId]);
  for (const a of attRes.rows) {
    const bcode = !a.barcode || a.barcode.startsWith('PENDING') || a.barcode.startsWith('REDACTED')
      ? generateTicketBarcode()
      : a.barcode;
    await client.query("UPDATE attendees SET status = 'ACTIVE', barcode = $1, updated_at = NOW() WHERE id = $2", [bcode, a.id]);
  }
}

class PaymentService {
  async processPayment(
    orderId,
    { gateway = 'VNPAY', payment_method = null, user = null, sessionToken = null, ipAddr = '127.0.0.1' } = {},
    ordersService = null
  ) {
    const numId = Number(orderId);
    if (!ordersService) {
      ordersService = (await import('./orders.service.js')).default;
    }

    const order = await ordersService.getOrderById(numId, user, sessionToken);
    if (order.status === 'CANCELLED' || order.status === 'EXPIRED') {
      throw httpError(400, `Không thể thanh toán đơn hàng đã ${order.status === 'CANCELLED' ? 'hủy (cancelled)' : 'hết hạn (expired)'}`);
    }

    const reservedUntil = order.reserved_until || order.expires_at;
    if (reservedUntil && new Date(reservedUntil).getTime() < Date.now()) {
      throw httpError(400, 'Thời gian giữ vé đã hết hạn (Ticket hold time has expired). Please place a new reservation.');
    }

    if (order.status === 'COMPLETED' && (order.payment_status === 'PAYMENT_RECEIVED' || order.payment_status === 'NO_PAYMENT_REQUIRED')) {
      return {
        success: true,
        status: 'COMPLETED',
        message: 'Online payment completed successfully',
        transaction_id: order.payment_transaction_id || `TXN-ALREADY-PAID-${order.id}`,
        order,
      };
    }

    let selectedGateway = (gateway || payment_method || 'VNPAY').toUpperCase();
    if (selectedGateway === 'OFFLINE' || selectedGateway === 'CASH') {
      throw httpError(400, 'Only online payments are accepted (VietQR, VNPay, Card). Post-paid or cash methods are not supported.');
    }
    if (selectedGateway === 'PAYOS') selectedGateway = 'VIETQR';
    if (!['VNPAY', 'VIETQR', 'FREE'].includes(selectedGateway)) {
      throw httpError(400, `Phương thức thanh toán ${selectedGateway} chưa được hỗ trợ (Payment method is not supported).`);
    }

    const orderTotal = Number(order.total_gross || order.total || 0);

    if (orderTotal === 0) {
      const txnId = `FREE-${order.id}-${Date.now()}`;
      await withTransaction(async (client) => {
        await client.query(
          "UPDATE orders SET status = 'COMPLETED', payment_status = 'NO_PAYMENT_REQUIRED', payment_gateway = 'FREE', payment_transaction_id = $1, updated_at = NOW() WHERE id = $2",
          [txnId, numId]
        );
        await _activateOrderAttendees(client, numId);
      });

      Object.assign(order, {
        status: 'COMPLETED',
        payment_status: 'NO_PAYMENT_REQUIRED',
        payment_gateway: 'FREE',
        payment_transaction_id: txnId,
        paid_at: new Date().toISOString(),
      });

      if (order.user_id && order.event_id) {
        await recommendationService.trackPurchase({ userId: order.user_id, eventId: order.event_id }).catch(() => {});
      }

      mailService.sendOrderConfirmationEmail(order.id).catch(() => {});

      return {
        success: true,
        status: 'COMPLETED',
        message: 'Free tickets confirmed successfully.',
        transaction_id: txnId,
        email_configured: mailService.isConfigured(),
        order,
      };
    }

    const intentId = `PI-${order.id}-${Date.now()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const providerTxnRef = order.provider_txn_ref || order.orderShortId || order.short_id || `TF-ORD-${order.id}`;

    if (selectedGateway === 'VIETQR') {
      const baseVietQr = gatewayAdapter.buildVietQRPayload({
        orderId: order.id,
        orderCode: providerTxnRef,
        amount: orderTotal,
      });

      let paymentUrl = null;
      let gatewayMode = 'VIETQR_SIMULATOR';
      let vietqrPayload = baseVietQr;
      let resolvedIntentId = intentId;

      if (gatewayAdapter.isPayOSConfigured()) {
        try {
          const payosRes = await gatewayAdapter.createPayOSPaymentLink({
            orderId: order.id,
            orderCode: providerTxnRef,
            amount: orderTotal,
            description: baseVietQr.addInfo,
          });
          paymentUrl = payosRes.checkoutUrl;
          gatewayMode = 'PAYOS_LIVE';
          resolvedIntentId = `PAYOS-${payosRes.payosOrderCode}`;
          vietqrPayload = {
            ...baseVietQr,
            bankBin: payosRes.bin || baseVietQr.bankBin,
            accountNo: payosRes.accountNumber || baseVietQr.accountNo,
            accountName: payosRes.accountName || baseVietQr.accountName,
            addInfo: payosRes.description || baseVietQr.addInfo,
            qrImageUrl: payosRes.qrImageUrl || baseVietQr.qrImageUrl,
            qrString: payosRes.qrCode || null,
            payosOrderCode: payosRes.payosOrderCode,
          };
        } catch (payosErr) {
          console.warn('[processPayment] PayOS initialization failed, using VietQR fallback:', payosErr.message);
        }
      }

      const storedRef = vietqrPayload.addInfo || providerTxnRef;
      await query(
        "UPDATE orders SET status = 'PENDING_PAYMENT', payment_status = 'PENDING', payment_gateway = 'VIETQR', payment_transaction_id = $1, provider_txn_ref = $2, updated_at = NOW() WHERE id = $3",
        [resolvedIntentId, storedRef, numId]
      );

      Object.assign(order, {
        status: 'PENDING_PAYMENT',
        payment_status: 'PENDING',
        payment_gateway: 'VIETQR',
        payment_transaction_id: resolvedIntentId,
        provider_txn_ref: storedRef,
      });

      return {
        success: true,
        status: 'PENDING_PAYMENT',
        message: 'VietQR dynamic invoice generated.',
        payment_url: paymentUrl,
        payment_intent_id: resolvedIntentId,
        gateway_mode: gatewayMode,
        vietqr: vietqrPayload,
        email_configured: mailService.isConfigured(),
        order,
      };
    }

    const vnpayUrl = gatewayAdapter.createVNPayUrl({
      orderId: order.id,
      orderCode: providerTxnRef,
      amount: orderTotal,
      ipAddr,
    });

    await query(
      "UPDATE orders SET status = 'PENDING_PAYMENT', payment_status = 'PENDING', payment_gateway = $1, payment_transaction_id = $2, provider_txn_ref = $3, updated_at = NOW() WHERE id = $4",
      [selectedGateway, intentId, providerTxnRef, numId]
    );

    Object.assign(order, {
      status: 'PENDING_PAYMENT',
      payment_status: 'PENDING',
      payment_gateway: selectedGateway,
      payment_transaction_id: intentId,
      provider_txn_ref: providerTxnRef,
    });

    return {
      success: true,
      status: 'PENDING_PAYMENT',
      message: 'Payment request initialized. Please redirect to payment gateway.',
      payment_url: vnpayUrl,
      payment_intent_id: intentId,
      gateway_mode: gatewayAdapter.isRealSandboxConfigured() ? 'VNPAY_SANDBOX' : 'LOCAL_GATEWAY_SIMULATOR',
      email_configured: mailService.isConfigured(),
      order,
    };
  }

  async handlePaymentWebhook({
    order_id,
    order_public_id,
    payment_intent_id,
    payment_method = 'VNPAY',
    amount_paid,
    signature,
    status = 'SUCCESS',
    vnp_pay_date = null,
    vnp_bank_code = null,
    vnp_txn_ref = null,
    vnp_transaction_status = null,
    transaction_status = null,
    vnp_response_code = null,
    response_code = null,
  }) {
    if (process.env.NODE_ENV === 'production' && !process.env.PAYMENT_WEBHOOK_SECRET) {
      throw httpError(500, '[FATAL] PAYMENT_WEBHOOK_SECRET must be configured in production');
    }
    if (!signature) throw httpError(401, 'Missing payment webhook signature');

    const payloadToSign = `${order_id || order_public_id || ''}|${status}|${amount_paid || ''}|${payment_intent_id || ''}`;
    if (!gatewayAdapter.verifyWebhookSignature(payloadToSign, signature)) {
      throw httpError(401, 'Invalid payment webhook signature');
    }

    const resolvedTxnStatus = vnp_transaction_status !== undefined ? vnp_transaction_status : transaction_status;
    const resolvedRespCode = vnp_response_code !== undefined ? vnp_response_code : response_code;

    if (status === 'SUCCESS') {
      if (resolvedTxnStatus != null && resolvedTxnStatus !== '00') {
        throw httpError(400, `Payment webhook rejected: transaction status '${resolvedTxnStatus}' indicates unconfirmed or failed transaction (must be '00')`);
      }
      if (resolvedRespCode != null && resolvedRespCode !== '00') {
        throw httpError(400, `Payment webhook rejected: response code '${resolvedRespCode}' indicates failure (must be '00')`);
      }
      if ((vnp_txn_ref || resolvedRespCode) && resolvedTxnStatus !== '00') {
        throw httpError(400, `Payment webhook rejected: missing or invalid vnp_transaction_status '${resolvedTxnStatus || 'MISSING'}' (must be '00')`);
      }
      if (amount_paid == null || String(amount_paid).trim() === '' || isNaN(Number(amount_paid)) || Number(amount_paid) <= 0) {
        throw httpError(400, 'amount_paid is required and must be a positive numeric value for SUCCESS webhook');
      }
    }

    const order = await _loadOrder(Number(order_id), order_public_id);
    if (!order) throw httpError(404, 'Order not found for webhook callback');

    const expectedTotal = Number(order.total_gross || order.total || 0);
    if (status === 'SUCCESS') {
      const paid = Number(amount_paid);
      if (paid !== expectedTotal) {
        throw httpError(400, `Payment amount mismatch: Expected ${expectedTotal}, received ${paid}`);
      }
      if (expectedTotal > 0 && (!payment_intent_id || String(payment_intent_id).trim() === '')) {
        throw httpError(400, 'Missing or invalid provider transaction number (payment_intent_id / vnp_TransactionNo) for paid order');
      }
    }

    if (order.status === 'COMPLETED' || order.status === 'PAID') {
      return { success: true, duplicate: true, already_processed: true, message: 'Order already completed', order };
    }
    if (order.status === 'EXPIRED_PAYMENT_PENDING_REFUND' || order.payment_status === 'LATE_PAYMENT_CAPTURED') {
      return {
        success: true,
        duplicate: true,
        already_processed: true,
        late_payment: true,
        status: 'EXPIRED_PAYMENT_PENDING_REFUND',
        message: 'Late payment callback already recorded and queued for refund',
        order,
      };
    }
    if (order.status === 'REFUNDED') {
      return { success: true, already_processed: true, status: 'REFUNDED', message: 'Order already refunded', order };
    }

    const payDate = vnp_pay_date ? formatVnpDate(vnp_pay_date) : formatVnpDate(new Date());
    const bankCode = vnp_bank_code || 'VNPAY';
    const providerTxnRef = vnp_txn_ref || order.provider_txn_ref || order.short_id || `TF-ORD-${order.id}`;

    if (status === 'SUCCESS' && (order.status === 'CANCELLED' || order.status === 'EXPIRED')) {
      const finalTxnId = expectedTotal > 0 ? String(payment_intent_id) : `FREE-${order.id}-${Date.now()}`;
      await withTransaction(async (client) => {
        const orderLock = await client.query('SELECT inventory_released_at FROM orders WHERE id = $1 FOR UPDATE', [order.id]);
        const alreadyReleased = orderLock.rowCount > 0 && Boolean(orderLock.rows[0].inventory_released_at);
        await this._persistLatePaymentRefund(client, {
          orderId: order.id, expectedTotal, paymentMethod: payment_method, finalTxnId, providerTxnRef, payDate, bankCode, alreadyReleased,
        });
      });
      return _applyAndBuildLatePaymentResult(order, { payment_method, finalTxnId, providerTxnRef, payDate, bankCode });
    }

    if (order.status === 'CANCELLED' || order.status === 'EXPIRED') {
      throw httpError(400, `Cannot process payment callback: Order is already ${order.status}`);
    }

    if (status === 'FAILED') {
      await withTransaction(async (client) => {
        await client.query("UPDATE orders SET status = 'CANCELLED', payment_status = 'PAYMENT_FAILED', inventory_released_at = COALESCE(inventory_released_at, NOW()), updated_at = NOW() WHERE id = $1", [order.id]);
        await client.query("UPDATE attendees SET status = 'CANCELLED', updated_at = NOW() WHERE order_id = $1", [order.id]);
        if (!order.inventory_released_at && order.items?.length) {
          await releaseTickets(client, order.items);
        }
        if (order.promo_code && order.event_id) {
          await promosService.decrementUsage(order.event_id, order.promo_code, client).catch(() => {});
        }
      });
      appCache.invalidatePrefix('events:');
      appCache.invalidatePrefix('recs:');
      order.status = 'CANCELLED';
      order.payment_status = 'PAYMENT_FAILED';
      return { success: false, message: 'Payment failed callback processed and inventory released', order };
    }

    let alreadyCompletedInDb = false;
    let isLatePayment = false;
    const finalTxnId = expectedTotal > 0 ? String(payment_intent_id) : `FREE-${order.id}-${Date.now()}`;

    await withTransaction(async (client) => {
      const lockRes = await client.query(
        'SELECT id, status, payment_status, total_gross, event_id, reserved_until, inventory_released_at FROM orders WHERE id = $1 FOR UPDATE',
        [order.id]
      );
      if (lockRes.rowCount === 0) throw httpError(404, 'Order not found');

      const dbOrder = lockRes.rows[0];
      if (dbOrder.status === 'COMPLETED' || dbOrder.status === 'PAID') {
        alreadyCompletedInDb = true;
        return;
      }
      if (dbOrder.status === 'EXPIRED_PAYMENT_PENDING_REFUND' || dbOrder.payment_status === 'LATE_PAYMENT_CAPTURED') {
        isLatePayment = true;
        return;
      }
      if (dbOrder.status === 'REFUNDED') {
        throw httpError(409, 'Cannot complete payment: Order is already REFUNDED');
      }

      const isTerminal = dbOrder.status === 'CANCELLED' || dbOrder.status === 'EXPIRED';
      const isExpiredHold = dbOrder.reserved_until && new Date(dbOrder.reserved_until).getTime() < Date.now();
      if (isTerminal || isExpiredHold) {
        await this._persistLatePaymentRefund(client, {
          orderId: order.id, expectedTotal, paymentMethod: payment_method, finalTxnId, providerTxnRef, payDate, bankCode,
          alreadyReleased: Boolean(dbOrder.inventory_released_at),
        });
        isLatePayment = true;
        return;
      }

      if (dbOrder.status !== 'RESERVED' && dbOrder.status !== 'PENDING_PAYMENT') {
        throw httpError(409, `Cannot complete payment: Order status ${dbOrder.status} is not eligible for payment completion`);
      }

      await client.query(
        `UPDATE orders 
         SET status = 'COMPLETED', payment_status = 'PAYMENT_RECEIVED', payment_gateway = $1, payment_transaction_id = $2,
             provider_txn_ref = COALESCE(provider_txn_ref, $3), vnp_pay_date = $4, vnp_bank_code = $5,
             provider_ref_verified = TRUE, verification_source = 'AUTHENTICATED_GATEWAY_WEBHOOK',
             updated_at = NOW()
         WHERE id = $6`,
        [payment_method, finalTxnId, providerTxnRef, payDate, bankCode, order.id]
      );

      await client.query(
        `INSERT INTO payment_transactions (
           order_id, transaction_reference, provider, provider_txn_ref,
           amount, currency, status, gateway_pay_date, bank_code,
           signature_verified, verification_source, created_at
         ) VALUES ($1, $2, $3, $4, $5, 'VND', 'SUCCESS', $6, $7, TRUE, 'AUTHENTICATED_GATEWAY_WEBHOOK', NOW())
         ON CONFLICT (transaction_reference) DO NOTHING`,
        [order.id, finalTxnId, payment_method, providerTxnRef, expectedTotal, payDate, bankCode]
      ).catch(() => {});

      await _activateOrderAttendees(client, order.id);

      if (expectedTotal > 0) {
        let commissionRate = 5.0;
        try {
          const evRes = await client.query('SELECT commission_rate FROM events WHERE id = $1', [order.event_id]);
          if (evRes.rowCount > 0 && evRes.rows[0].commission_rate != null) {
            commissionRate = Number(evRes.rows[0].commission_rate);
          }
        } catch {}
        const commission = Math.round(expectedTotal * (commissionRate / 100));
        const balance = expectedTotal - commission;
        await client.query(
          `INSERT INTO escrow_accounts (event_id, gross_revenue, refunded_amount, current_balance, commission_held, payout_status, updated_at)
           VALUES ($1, $2, 0, $3, $4, 'HOLDING', NOW())
           ON CONFLICT (event_id) DO UPDATE SET
             gross_revenue = escrow_accounts.gross_revenue + $2,
             current_balance = escrow_accounts.current_balance + $3,
             commission_held = escrow_accounts.commission_held + $4,
             updated_at = NOW()`,
          [order.event_id, expectedTotal, balance, commission]
        );
      }
    });

    if (isLatePayment) {
      return _applyAndBuildLatePaymentResult(order, { payment_method, finalTxnId, providerTxnRef, payDate, bankCode });
    }

    if (alreadyCompletedInDb) {
      order.status = 'COMPLETED';
      order.payment_status = 'PAYMENT_RECEIVED';
      return { success: true, already_processed: true, message: 'Order already completed in database', order };
    }

    Object.assign(order, {
      status: 'COMPLETED',
      payment_status: 'PAYMENT_RECEIVED',
      payment_gateway: payment_method,
      payment_transaction_id: finalTxnId,
      provider_txn_ref: providerTxnRef,
      vnp_pay_date: payDate,
      vnp_bank_code: bankCode,
      paid_at: new Date().toISOString(),
      provider_ref_verified: true,
      verification_source: 'AUTHENTICATED_GATEWAY_WEBHOOK',
    });

    if (order.user_id && order.event_id) {
      await recommendationService.trackPurchase({ userId: order.user_id, eventId: order.event_id }).catch(() => {});
    }

    mailService.sendOrderConfirmationEmail(order.id).catch(() => {});

    return {
      success: true,
      message: 'Payment verified and order completed via webhook',
      email_configured: mailService.isConfigured(),
      order,
    };
  }

  async resolveOrderIdFromPayOSWebhook({ orderCode = null, description = '' } = {}) {
    if (orderCode) {
      const res = await query(
        'SELECT id FROM orders WHERE payment_transaction_id = $1 LIMIT 1',
        [`PAYOS-${String(orderCode).trim()}`]
      );
      if (res.rowCount > 0) {
        return Number(res.rows[0].id);
      }
    }
    const orderMatch = String(description || '').trim().match(/TF(\d+)/i);
    return orderMatch ? Number(orderMatch[1]) : null;
  }

  async syncPayOSOrderStatus(order, ordersService = null) {
    if (!order || !gatewayAdapter.isPayOSConfigured()) return null;
    const txId = String(order.payment_transaction_id || '');
    const orderSt = String(order.status || '').toUpperCase();
    if (orderSt !== 'PENDING_PAYMENT' || !txId.startsWith('PAYOS-')) {
      return null;
    }

    const payosOrderCode = txId.slice('PAYOS-'.length).trim();
    if (!payosOrderCode) return null;

    const remote = await gatewayAdapter.getPayOSPaymentStatus(payosOrderCode);
    if (!remote) return null;

    const expectedTotal = Math.round(Number(order.total_gross || order.total || 0));
    if (remote.status === 'PAID' && remote.amountPaid >= expectedTotal) {
      const firstTx = remote.transactions[0] || {};
      const finalTxnRef = firstTx.reference || `PAYOS-${remote.orderCode || payosOrderCode}`;
      const sig = gatewayAdapter.signWebhookPayload(`${order.id}|SUCCESS|${remote.amountPaid}|${finalTxnRef}`);
      return this.handlePaymentWebhook(
        {
          order_id: order.id,
          order_public_id: order.provider_txn_ref || `TF${order.id}`,
          payment_intent_id: finalTxnRef,
          payment_method: 'VIETQR',
          amount_paid: remote.amountPaid,
          signature: sig,
          status: 'SUCCESS',
          vnp_bank_code: firstTx.counterAccountBankId || 'VIETQR',
          vnp_txn_ref: order.provider_txn_ref || `TF${order.id}`,
          vnp_response_code: '00',
          vnp_transaction_status: '00',
        },
        ordersService
      );
    }

    if (remote.status === 'CANCELLED' || remote.status === 'EXPIRED') {
      const sig = gatewayAdapter.signWebhookPayload(`${order.id}|FAILED|${expectedTotal}|${txId}`);
      return this.handlePaymentWebhook(
        {
          order_id: order.id,
          payment_intent_id: txId,
          payment_method: 'VIETQR',
          amount_paid: expectedTotal,
          signature: sig,
          status: 'FAILED',
          vnp_txn_ref: order.provider_txn_ref || `TF${order.id}`,
          vnp_response_code: '99',
          vnp_transaction_status: '02',
        },
        ordersService
      );
    }

    return { pending: true, remoteStatus: remote.status };
  }

  /**
   * Helper for automated test suites or development simulation to sign and process
   * a webhook completion with valid HMAC-SHA256 signature.
   */
  async simulateGatewayPayment(orderId, { status = 'SUCCESS', amount = null, bankCode = 'NCB', paymentMethod = null } = {}, ordersService = null) {
    const order = await _loadOrder(Number(orderId));
    if (!order) throw httpError(404, 'Order not found');

    const normalizedStatus = String(status || 'SUCCESS').toUpperCase() === 'FAILED' ? 'FAILED' : 'SUCCESS';
    const resolvedMethod = (paymentMethod || order.payment_gateway || 'VNPAY').toUpperCase();
    const finalAmount = amount !== null ? amount : Number(order.total_gross || order.total || 0);
    const txnId = order.payment_transaction_id || `PI-${order.id}-${Date.now()}`;
    const payload = `${order.id}|${normalizedStatus}|${finalAmount}|${txnId}`;
    const signature = gatewayAdapter.signWebhookPayload(payload);

    return this.handlePaymentWebhook({
      order_id: order.id,
      payment_intent_id: txnId,
      payment_method: resolvedMethod,
      amount_paid: finalAmount,
      signature,
      status: normalizedStatus,
      vnp_bank_code: resolvedMethod === 'VIETQR' ? (bankCode || gatewayAdapter.getPlatformBankConfig().bankCode) : bankCode,
    });
  }

  async _persistLatePaymentRefund(client, { orderId, expectedTotal, paymentMethod, finalTxnId, providerTxnRef, payDate, bankCode, alreadyReleased }) {
    if (!alreadyReleased) {
      await client.query(
        `UPDATE ticket_tiers tt
         SET remaining_quantity = LEAST(tt.initial_quantity, tt.remaining_quantity + oi.quantity),
             updated_at = NOW()
         FROM order_items oi
         WHERE oi.order_id = $1 AND oi.ticket_tier_id = tt.id`,
        [orderId]
      );
    }

    await client.query(
      `UPDATE orders 
       SET status = 'EXPIRED_PAYMENT_PENDING_REFUND', payment_status = 'LATE_PAYMENT_CAPTURED',
           payment_gateway = $1, payment_transaction_id = $2, provider_txn_ref = COALESCE(provider_txn_ref, $3),
           vnp_pay_date = $4, vnp_bank_code = $5,
           inventory_released_at = COALESCE(inventory_released_at, NOW()), updated_at = NOW()
       WHERE id = $6`,
      [paymentMethod, finalTxnId, providerTxnRef, payDate, bankCode, orderId]
    );

    await client.query(
      `INSERT INTO refund_requests (
         order_id, idempotency_key, provider, amount, status,
         provider_request_id, reason, created_at, updated_at
       ) VALUES ($1, $2, 'VNPAY', $3, 'REFUND_REQUIRED', $4, $5, NOW(), NOW())
       ON CONFLICT (idempotency_key) DO UPDATE SET
         status = 'REFUND_REQUIRED',
         updated_at = NOW()`,
      [orderId, `LATE-REF-${orderId}`, expectedTotal, `REF-LATE-${orderId}-${Date.now()}`, 'Automatic refund for late payment captured after reservation TTL expiry']
    );
  }
}

export default new PaymentService();
