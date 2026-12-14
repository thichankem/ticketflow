import ordersService from '../services/orders.service.js';
import paymentService, { gatewayAdapter } from '../services/payment.service.js';
import { asyncHandler } from '../utils/http.js';

function extractSessionToken(req) {
  return (
    req.headers['x-order-token'] ||
    req.headers['x-session-token'] ||
    req.headers['x-guest-token'] ||
    req.cookies?.order_session_token ||
    req.body?.order_token ||
    req.body?.session_token ||
    req.body?.guest_session_token ||
    req.query?.token ||
    req.query?.order_token ||
    req.query?.session_token ||
    null
  );
}

function buildWebhookPayload(params) {
  return {
    order_id: params.order_id,
    order_public_id: params.order_public_id,
    payment_intent_id: params.payment_intent_id,
    payment_method: params.payment_method,
    amount_paid: params.amount_paid,
    signature: params.signature,
    status: params.status,
    vnp_pay_date: params.vnp_pay_date,
    vnp_bank_code: params.vnp_bank_code,
    vnp_txn_ref: params.vnp_txn_ref,
    vnp_response_code: params.vnp_response_code,
    vnp_transaction_status: params.vnp_transaction_status,
  };
}

export default {
  reserve: asyncHandler(async (req, res) => {
    const result = await ordersService.reserveOrder({
      eventId: req.params.id || req.body.event_id,
      items: req.body.items,
      promoCode: req.body.promo_code,
      user: req.user,
    });
    if (result.session_token) {
      res.cookie('order_session_token', result.session_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 15 * 60 * 1000,
      });
    }
    return res.status(201).json(result);
  }),

  getById: asyncHandler(async (req, res) => {
    const order = await ordersService.getOrderById(req.params.id, req.user, extractSessionToken(req));
    return res.status(200).json({ order });
  }),

  checkout: asyncHandler(async (req, res) => {
    const { buyer, attendees, payment_method, payment_intent_id } = req.body;
    const result = await ordersService.checkoutOrder(req.params.id, {
      buyer, attendees, payment_method, payment_intent_id,
      user: req.user || null,
      sessionToken: extractSessionToken(req),
    });
    return res.status(200).json(result);
  }),

  cancel: asyncHandler(async (req, res) => {
    return res.status(200).json(await ordersService.cancelOrder(req.params.id, req.user, extractSessionToken(req)));
  }),

  getAttendees: asyncHandler(async (req, res) => {
    return res.status(200).json({ attendees: await ordersService.getAttendeesByEvent(req.params.id, req.user) });
  }),

  createAttendee: asyncHandler(async (req, res) => {
    const attendee = await ordersService.createGuestAttendee(req.params.id, req.body, req.user);
    return res.status(201).json({ message: 'Guest attendee ticket created successfully', attendee });
  }),

  updateAttendee: asyncHandler(async (req, res) => {
    const attendee = await ordersService.updateAttendee(req.params.id, req.params.attendeeId, req.body, req.user);
    return res.status(200).json({ message: 'Attendee updated successfully', attendee });
  }),

  deleteAttendee: asyncHandler(async (req, res) => {
    return res.status(200).json(await ordersService.deleteAttendee(req.params.id, req.params.attendeeId, req.user));
  }),

  checkInAttendee: asyncHandler(async (req, res) => {
    const { barcode, ticket_code } = req.body;
    return res.status(200).json(await ordersService.checkInAttendee(req.params.id, { barcode, ticket_code }, req.user));
  }),

  getOrdersByEvent: asyncHandler(async (req, res) => {
    return res.status(200).json({ orders: await ordersService.getOrdersByEvent(req.params.id, req.user) });
  }),

  refund: asyncHandler(async (req, res) => {
    const reason = req.body?.reason || 'Customer requested refund';
    const idempotencyKey = req.headers['idempotency-key'] || req.body?.idempotency_key || null;
    const result = await ordersService.refundOrder(req.params.id, req.user, reason, {
      sessionToken: extractSessionToken(req),
      idempotencyKey,
    });
    return res.status(200).json(result);
  }),

  processPayment: asyncHandler(async (req, res) => {
    const result = await ordersService.processPayment(req.params.id, {
      gateway: req.body?.gateway || req.query?.gateway || 'VNPAY',
      payment_method: req.body?.payment_method || req.query?.payment_method,
      user: req.user,
      sessionToken: extractSessionToken(req),
      ipAddr: req.ip || req.connection?.remoteAddress || '127.0.0.1',
    });
    return res.status(200).json(result);
  }),

  getPaymentStatus: asyncHandler(async (req, res) => {
    const sessionToken = extractSessionToken(req);
    let order = await ordersService.getOrderById(req.params.id, req.user, sessionToken);
    if (!order) return res.status(404).json({ error: 'Order not found' });

    if (String(order.status || '').toUpperCase() === 'PENDING_PAYMENT') {
      const syncResult = await paymentService.syncPayOSOrderStatus(order, ordersService).catch(() => null);
      if (syncResult?.order || syncResult?.success) {
        order = (await ordersService.getOrderById(req.params.id, req.user, sessionToken).catch(() => null)) || syncResult.order || order;
      }
    }

    return res.status(200).json({
      id: order.id,
      status: order.status,
      payment_status: order.payment_status,
      payment_gateway: order.payment_gateway,
      total: order.total_gross || order.total,
    });
  }),

  simulatePayment: asyncHandler(async (req, res) => {
    const { id } = req.params;
    const sessionToken = extractSessionToken(req);
    const order = await ordersService.getOrderById(id, req.user, sessionToken);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const requestedStatus = String(req.body?.status || 'SUCCESS').toUpperCase() === 'FAILED' ? 'FAILED' : 'SUCCESS';
    const paymentMethod = req.body?.payment_method || order.payment_gateway || 'VNPAY';
    const bankCode = req.body?.bank_code || (paymentMethod === 'VIETQR' ? 'MB' : 'NCB');
    const result = await paymentService.simulateGatewayPayment(
      id,
      { status: requestedStatus, bankCode, paymentMethod },
      ordersService
    );
    const freshOrder = await ordersService.getOrderById(id, req.user, sessionToken).catch(() => result.order || order);
    return res.status(200).json({
      success: requestedStatus === 'SUCCESS',
      cancelled: requestedStatus === 'FAILED',
      message: requestedStatus === 'FAILED'
        ? 'Giao dịch đã bị hủy và vé đã được hoàn trả về hệ thống.'
        : 'Thanh toán thành công! Vé điện tử đã được kích hoạt.',
      email_configured: result.email_configured,
      order: freshOrder || result.order,
      attendees: freshOrder?.attendees || result.attendees || result.order?.attendees,
    });
  }),

  payosWebhook: asyncHandler(async (req, res) => {
    if (!gatewayAdapter.verifyPayOSWebhook(req.body)) {
      return res.status(400).json({ success: false, message: 'Invalid PayOS webhook signature' });
    }
    const { data } = req.body;
    const descriptionCode = String(data.description || '').trim();
    const orderMatch = descriptionCode.match(/TF(\d+)/i);
    const resolvedOrderId = orderMatch ? Number(orderMatch[1]) : null;
    const status = String(data.code || '') === '00' ? 'SUCCESS' : 'FAILED';
    const txnNo = data.reference || `PAYOS-${data.orderCode}`;
    const amountPaid = Number(data.amount || 0);
    const sig = gatewayAdapter.signWebhookPayload(`${resolvedOrderId || descriptionCode}|${status}|${amountPaid}|${txnNo}`);

    const result = await ordersService.handlePaymentWebhook(buildWebhookPayload({
      order_id: resolvedOrderId,
      order_public_id: descriptionCode,
      payment_intent_id: txnNo,
      payment_method: 'VIETQR',
      amount_paid: amountPaid,
      signature: sig,
      status,
      vnp_bank_code: data.counterAccountBankId || 'VIETQR',
      vnp_txn_ref: descriptionCode,
      vnp_response_code: status === 'SUCCESS' ? '00' : '99',
      vnp_transaction_status: status === 'SUCCESS' ? '00' : '02',
    }));
    return res.status(200).json(result);
  }),

  vnpayCallback: asyncHandler(async (req, res) => {
    const q = req.query;
    if (!gatewayAdapter.verifyVNPaySignature(q)) {
      return res.status(400).json({ success: false, message: 'Invalid VNPay checksum signature' });
    }

    const {
      vnp_TxnRef: orderRef,
      vnp_ResponseCode: responseCode,
      vnp_TransactionStatus: transactionStatus,
      vnp_TmnCode: tmnCode,
      vnp_Amount: rawAmount,
      vnp_TransactionNo: txnNo = null,
      vnp_PayDate: payDate = null,
      vnp_BankCode: bankCode = null,
    } = q;

    const amount = Number(rawAmount) / 100;
    const hasMandatoryFields = Boolean(
      orderRef && tmnCode && rawAmount !== undefined && rawAmount !== null && rawAmount !== '' &&
      !isNaN(Number(rawAmount)) && Number(rawAmount) > 0 && txnNo && responseCode && transactionStatus
    );
    const status = hasMandatoryFields && responseCode === '00' && transactionStatus === '00' ? 'SUCCESS' : 'FAILED';
    const signature = gatewayAdapter.signWebhookPayload(`${orderRef}|${status}|${amount}|${txnNo || ''}`);

    const result = await ordersService.handlePaymentWebhook(buildWebhookPayload({
      order_public_id: orderRef,
      payment_intent_id: txnNo,
      payment_method: 'VNPAY',
      amount_paid: amount,
      signature,
      status,
      vnp_pay_date: payDate,
      vnp_bank_code: bankCode,
      vnp_txn_ref: orderRef,
      vnp_response_code: responseCode,
      vnp_transaction_status: transactionStatus,
    }));

    const wantsJson = req.headers.accept?.includes('application/json') || req.query?.response_mode === 'json';
    if (!wantsJson && req.accepts('html')) return res.redirect(`/orders/${orderRef}/receipt?payment_status=${status}`);
    return res.status(200).json(result);
  }),

  paymentWebhook: asyncHandler(async (req, res) => {
    const signature = req.headers['x-signature'] || req.body.signature;
    const result = await ordersService.handlePaymentWebhook(buildWebhookPayload({ ...req.body, signature }));
    return res.status(200).json(result);
  }),

  getReceipt: asyncHandler(async (req, res) => {
    const receipt = await ordersService.getDigitalReceipt(req.params.id, { user: req.user, sessionSecret: extractSessionToken(req) });
    return res.status(200).json({ receipt, order: receipt.order || receipt });
  }),

  getMyOrders: asyncHandler(async (req, res) => {
    return res.status(200).json({ orders: await ordersService.getUserOrders(req.user) });
  }),

  massRefund: asyncHandler(async (req, res) => {
    return res.status(200).json(await ordersService.massRefundEvent(req.params.id, req.user));
  }),
};
