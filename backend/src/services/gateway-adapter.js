/**
 * Payment Gateway Adapter & Provider Integration
 * File: backend/src/services/gateway-adapter.js
 */

import crypto from 'node:crypto';
import { httpError } from '../utils/http.js';

const DEFAULT_TMN_CODE = 'DEMOTMN1';
const DEFAULT_HASH_SECRET = 'RAOEXHYVSDDIIENYWSLDIIZTANXUXZFJ';
const DEFAULT_WEBHOOK_SECRET = 'ticketflow-payment-webhook-secret-2026';
const DEFAULT_VNP_URL = 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html';
const DEFAULT_WEBAPI_URL = 'https://sandbox.vnpayment.vn/merchant_webapi/api/transaction';

/**
 * Formats a Date or date string to VNPay 14-digit format (YYYYMMDDHHmmss) in GMT+7.
 */
export function formatVnpDate(dateInput) {
  if (!dateInput) return null;
  if (typeof dateInput === 'string' && /^\d{14}$/.test(dateInput)) return dateInput;
  const d = new Date(dateInput);
  if (isNaN(d.getTime())) return null;
  const gmt7 = new Date(d.getTime() + 7 * 60 * 60 * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${gmt7.getUTCFullYear()}${pad(gmt7.getUTCMonth() + 1)}${pad(gmt7.getUTCDate())}${pad(gmt7.getUTCHours())}${pad(gmt7.getUTCMinutes())}${pad(gmt7.getUTCSeconds())}`;
}

export class PaymentGatewayService {
  constructor() {
    const isProd = process.env.NODE_ENV === 'production';
    this.tmnCode = process.env.VNP_TMN_CODE || (isProd ? null : DEFAULT_TMN_CODE);
    this.hashSecret = process.env.VNP_HASH_SECRET || (isProd ? null : DEFAULT_HASH_SECRET);
    this.vnpUrl = process.env.VNP_URL || (isProd ? null : DEFAULT_VNP_URL);
    this.refundUrl = process.env.VNP_REFUND_URL || null;
    this.webhookSecret = process.env.PAYMENT_WEBHOOK_SECRET || (isProd ? null : DEFAULT_WEBHOOK_SECRET);
  }

  _credentials() {
    return {
      isProd: process.env.NODE_ENV === 'production',
      secret: this.hashSecret || process.env.VNP_HASH_SECRET || DEFAULT_HASH_SECRET,
      tmnCode: this.tmnCode || process.env.VNP_TMN_CODE || DEFAULT_TMN_CODE,
    };
  }

  isRealSandboxConfigured() {
    const tmn = process.env.VNP_TMN_CODE;
    const secret = process.env.VNP_HASH_SECRET;
    return Boolean(tmn && secret && tmn !== DEFAULT_TMN_CODE && secret !== DEFAULT_HASH_SECRET);
  }

  getPlatformBankConfig() {
    return {
      bankCode: process.env.PLATFORM_BANK_CODE || 'MB',
      bankBin: process.env.PLATFORM_BANK_BIN || '970422',
      bankName: process.env.PLATFORM_BANK_NAME || 'MB Bank (Ngân hàng Quân Đội)',
      accountNo: process.env.PLATFORM_BANK_ACCOUNT || '0987654321000',
      accountName: process.env.PLATFORM_BANK_ACCOUNT_NAME || 'CONG TY TNHH TICKETFLOW VIETNAM',
    };
  }

  buildVietQRPayload({ orderId, orderCode, amount }) {
    const bank = this.getPlatformBankConfig();
    const numericAmount = Math.max(0, Math.round(Number(amount || 0)));
    const compactCode = String(orderCode || `TF${orderId}`).replace(/[^A-Z0-9]/gi, '').toUpperCase();
    const addInfo = compactCode.startsWith('TF') ? compactCode : `TF${orderId}${compactCode.slice(-6)}`;
    const qrImageUrl = `https://img.vietqr.io/image/${encodeURIComponent(bank.bankBin)}-${encodeURIComponent(bank.accountNo)}-compact2.png?amount=${numericAmount}&addInfo=${encodeURIComponent(addInfo)}&accountName=${encodeURIComponent(bank.accountName)}`;

    return {
      bankCode: bank.bankCode,
      bankBin: bank.bankBin,
      bankName: bank.bankName,
      accountNo: bank.accountNo,
      accountName: bank.accountName,
      amount: numericAmount,
      addInfo,
      qrImageUrl,
    };
  }

  isPayOSConfigured() {
    return Boolean(
      process.env.PAYOS_CLIENT_ID &&
      process.env.PAYOS_API_KEY &&
      process.env.PAYOS_CHECKSUM_KEY
    );
  }

  _signPayOSData(dataObj, checksumKey) {
    const sorted = Object.keys(dataObj)
      .sort()
      .map((k) => `${k}=${dataObj[k] !== undefined && dataObj[k] !== null ? dataObj[k] : ''}`)
      .join('&');
    return crypto.createHmac('sha256', checksumKey).update(sorted).digest('hex');
  }

  async createPayOSPaymentLink({ orderId, orderCode, amount, description = null }) {
    if (!this.isPayOSConfigured()) {
      throw httpError(500, 'PayOS credentials are not configured');
    }
    const frontendBase = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');
    const numericOrderCode = Number(`${orderId}${String(Date.now()).slice(-4)}`);
    const finalAmount = Math.max(1000, Math.round(Number(amount || 0)));
    const desc = String(description || `TF${orderId}`).slice(0, 25);
    const returnUrl = `${frontendBase}/orders/${orderId}/receipt?payment_status=SUCCESS`;
    const cancelUrl = `${frontendBase}/checkout?cancelled=1`;

    const signature = this._signPayOSData(
      {
        amount: finalAmount,
        cancelUrl,
        description: desc,
        orderCode: numericOrderCode,
        returnUrl,
      },
      process.env.PAYOS_CHECKSUM_KEY
    );

    const payload = {
      orderCode: numericOrderCode,
      amount: finalAmount,
      description: desc,
      returnUrl,
      cancelUrl,
      signature,
    };

    const res = await fetch('https://api-merchant.payos.vn/v2/payment-requests', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-client-id': process.env.PAYOS_CLIENT_ID,
        'x-api-key': process.env.PAYOS_API_KEY,
      },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok || json.code !== '00' || !json.data) {
      throw httpError(502, `PayOS error: ${json.desc || res.statusText}`);
    }
    const bin = json.data.bin || '';
    const accountNumber = json.data.accountNumber || '';
    const accountName = json.data.accountName || '';
    const resolvedDesc = json.data.description || desc;
    const qrImageUrl = bin && accountNumber
      ? `https://img.vietqr.io/image/${encodeURIComponent(bin)}-${encodeURIComponent(accountNumber)}-compact2.png?amount=${Math.round(Number(json.data.amount || finalAmount))}&addInfo=${encodeURIComponent(resolvedDesc)}&accountName=${encodeURIComponent(accountName)}`
      : null;

    return {
      checkoutUrl: json.data.checkoutUrl,
      qrCode: json.data.qrCode,
      qrImageUrl,
      bin,
      accountNumber,
      accountName,
      amount: json.data.amount,
      description: resolvedDesc,
      paymentLinkId: json.data.paymentLinkId,
      payosOrderCode: numericOrderCode,
    };
  }

  async getPayOSPaymentStatus(paymentLinkOrOrderCode) {
    if (!this.isPayOSConfigured() || !paymentLinkOrOrderCode) {
      return null;
    }
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    try {
      const res = await fetch(
        `https://api-merchant.payos.vn/v2/payment-requests/${encodeURIComponent(String(paymentLinkOrOrderCode))}`,
        {
          method: 'GET',
          headers: {
            'x-client-id': process.env.PAYOS_CLIENT_ID,
            'x-api-key': process.env.PAYOS_API_KEY,
          },
          signal: controller.signal,
        }
      );
      clearTimeout(timeoutId);
      const json = await res.json().catch(() => null);
      if (!res.ok || json?.code !== '00' || !json?.data) {
        return null;
      }
      return {
        id: json.data.id || null,
        orderCode: json.data.orderCode || null,
        amount: Number(json.data.amount || 0),
        amountPaid: Number(json.data.amountPaid || 0),
        amountRemaining: Number(json.data.amountRemaining || 0),
        status: String(json.data.status || '').toUpperCase(),
        transactions: Array.isArray(json.data.transactions) ? json.data.transactions : [],
      };
    } catch {
      clearTimeout(timeoutId);
      return null;
    }
  }

  verifyPayOSWebhook(body = {}) {
    if (!this.isPayOSConfigured()) return false;
    const { data, signature } = body;
    if (!data || !signature) return false;
    const expected = this._signPayOSData(data, process.env.PAYOS_CHECKSUM_KEY);
    return this._timingSafeEqualStrings(signature, expected, true);
  }

  _hmacSha512(data, secret) {
    return crypto.createHmac('sha512', secret).update(Buffer.from(data, 'utf-8')).digest('hex');
  }

  _timingSafeEqualStrings(a, b, caseInsensitive = true) {
    const strA = caseInsensitive ? String(a).toLowerCase() : String(a);
    const strB = caseInsensitive ? String(b).toLowerCase() : String(b);
    const bufA = Buffer.from(strA, 'utf8');
    const bufB = Buffer.from(strB, 'utf8');
    return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
  }

  _verifyPipeResponseSignature(responseData, fieldValues) {
    if (!responseData?.vnp_SecureHash) return false;
    const { secret } = this._credentials();
    const calculatedHash = this._hmacSha512(fieldValues.join('|'), secret);
    return this._timingSafeEqualStrings(responseData.vnp_SecureHash, calculatedHash);
  }

  async _postGatewayJson(url, body, opName, netErrorPrefix) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (!response.ok) {
        throw httpError(502, `${opName} HTTP error: ${response.status} ${response.statusText}`);
      }
      return await response.json();
    } catch (err) {
      clearTimeout(timeoutId);
      if (err.statusCode) throw err;
      const gatewayErr = httpError(502, `${netErrorPrefix}: ${err.message}`);
      gatewayErr.isNetworkTimeout = err.name === 'AbortError' || err.code === 'ETIMEDOUT' || err.code === 'ECONNRESET';
      throw gatewayErr;
    }
  }

  _assertMandatoryFields(responseData, fields, opLabel) {
    for (const field of fields) {
      if (responseData[field] === undefined || responseData[field] === null || String(responseData[field]).trim() === '') {
        const err = httpError(502, `Payment gateway ${opLabel} response missing mandatory field: ${field}`);
        err.gatewayResponse = responseData;
        throw err;
      }
    }
  }

  _assertCommonBinding(responseData, { txnRef, tmnCode, command }, opLabel) {
    if (String(responseData.vnp_TxnRef) !== txnRef) {
      throw httpError(502, `Payment gateway ${opLabel} response binding error: txnRef mismatch (expected ${txnRef}, got ${responseData.vnp_TxnRef})`);
    }
    if (String(responseData.vnp_TmnCode) !== String(tmnCode)) {
      throw httpError(502, `Payment gateway ${opLabel} response binding error: tmnCode mismatch (expected ${tmnCode}, got ${responseData.vnp_TmnCode})`);
    }
    if (responseData.vnp_Command !== command) {
      throw httpError(502, `Payment gateway ${opLabel} response binding error: unexpected command '${responseData.vnp_Command}'`);
    }
  }

  validateProductionConfig() {
    if (process.env.NODE_ENV !== 'production') return;
    if (!process.env.VNP_TMN_CODE || !process.env.VNP_HASH_SECRET) {
      throw new Error('Fatal Configuration Error: VNP_TMN_CODE and VNP_HASH_SECRET are strictly required in production.');
    }
    if (!process.env.PAYMENT_WEBHOOK_SECRET) {
      throw new Error('Fatal Configuration Error: PAYMENT_WEBHOOK_SECRET is strictly required in production.');
    }
    const httpsChecks = [
      ['VNP_REFUND_URL', 'for remote settlement and reconciliation.'],
      ['VNP_URL', '.'],
      ['VNP_RETURN_URL', '.'],
    ];
    for (const [envKey, suffix] of httpsChecks) {
      if (!process.env[envKey] || !process.env[envKey].startsWith('https://')) {
        throw new Error(`Fatal Configuration Error: ${envKey} (HTTPS) is strictly required in production ${suffix}`.replace(' .', '.'));
      }
    }
  }

  createVNPayUrl({ orderId, orderCode, amount, ipAddr = '127.0.0.1', returnUrl = null }) {
    this.validateProductionConfig();
    const { isProd, secret, tmnCode } = this._credentials();
    const txnRef = String(orderCode || orderId);

    const targetReturnUrl = returnUrl || process.env.VNP_RETURN_URL || (isProd ? null : `http://localhost:5173/orders/${orderId}/receipt`);
    if (!targetReturnUrl) throw httpError(500, 'Payment return URL (VNP_RETURN_URL) is not configured in production mode.');

    const targetPaymentUrl = this.vnpUrl || process.env.VNP_URL || (isProd ? null : DEFAULT_VNP_URL);
    if (!targetPaymentUrl) throw httpError(500, 'Payment gateway URL (VNP_URL) is not configured in production mode.');

    const vnpParams = {
      vnp_Version: '2.1.0',
      vnp_Command: 'pay',
      vnp_TmnCode: tmnCode,
      vnp_Locale: 'vn',
      vnp_CurrCode: 'VND',
      vnp_TxnRef: txnRef,
      vnp_OrderInfo: `Thanh toan don hang ${txnRef}`,
      vnp_OrderType: 'other',
      vnp_Amount: Math.round(Number(amount) * 100),
      vnp_ReturnUrl: targetReturnUrl,
      vnp_IpAddr: ipAddr || '127.0.0.1',
      vnp_CreateDate: formatVnpDate(new Date()),
    };

    const sortedKeys = Object.keys(vnpParams).sort();
    const encodePair = (k) => `${encodeURIComponent(k)}=${encodeURIComponent(String(vnpParams[k]))}`;
    vnpParams.vnp_SecureHash = this._hmacSha512(sortedKeys.map(encodePair).join('&'), secret);

    const queryString = sortedKeys.concat('vnp_SecureHash').map(encodePair).join('&');
    return `${targetPaymentUrl}?${queryString}`;
  }

  verifyVNPaySignature(queryObj = {}) {
    this.validateProductionConfig();
    const secureHash = queryObj.vnp_SecureHash;
    if (!secureHash) return false;

    const cleanParams = { ...queryObj };
    delete cleanParams.vnp_SecureHash;
    delete cleanParams.vnp_SecureHashType;

    const signData = Object.keys(cleanParams).sort()
      .map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(String(cleanParams[key]))}`)
      .join('&');
    const computedHash = this._hmacSha512(signData, this._credentials().secret);
    return this._timingSafeEqualStrings(secureHash, computedHash);
  }

  signWebhookPayload(payload) {
    const secret = this.webhookSecret || process.env.PAYMENT_WEBHOOK_SECRET || DEFAULT_WEBHOOK_SECRET;
    return crypto.createHmac('sha256', secret).update(payload).digest('hex');
  }

  verifyWebhookSignature(payload, signature) {
    this.validateProductionConfig();
    if (!signature) return false;
    return this._timingSafeEqualStrings(signature, this.signWebhookPayload(payload), false);
  }

  verifyRefundResponseSignature(r) {
    return this._verifyPipeResponseSignature(r, [
      r?.vnp_ResponseId ?? '', r?.vnp_Command ?? '', r?.vnp_ResponseCode ?? '', r?.vnp_Message ?? '',
      r?.vnp_TmnCode ?? '', r?.vnp_TxnRef ?? '', r?.vnp_Amount != null ? String(r.vnp_Amount) : '',
      r?.vnp_BankCode ?? '', r?.vnp_PayDate ?? '', r?.vnp_TransactionNo ?? '',
      r?.vnp_TransactionType ?? '', r?.vnp_TransactionStatus ?? '', r?.vnp_OrderInfo ?? '',
    ]);
  }

  verifyQuerydrResponseSignature(r) {
    return this._verifyPipeResponseSignature(r, [
      r?.vnp_ResponseId ?? '', r?.vnp_Command ?? '', r?.vnp_ResponseCode ?? '', r?.vnp_Message ?? '',
      r?.vnp_TmnCode ?? '', r?.vnp_TxnRef ?? '', r?.vnp_Amount != null ? String(r.vnp_Amount) : '',
      r?.vnp_BankCode ?? '', r?.vnp_PayDate ?? '', r?.vnp_TransactionNo ?? '',
      r?.vnp_TransactionType ?? '', r?.vnp_TransactionStatus ?? '', r?.vnp_OrderInfo ?? '',
      r?.vnp_PromotionCode ?? '', r?.vnp_PromotionAmount != null ? String(r.vnp_PromotionAmount) : '',
    ]);
  }

  async executeGatewayRefund({
    orderId, providerTxnRef = null, orderCode = null, transactionId, amount, refundId,
    providerRequestId = null, reason = 'Customer requested refund', allowMock = false,
    createDate = null, ipAddr = '127.0.0.1', transactionType = null, originalAmount = null, targetUrl = null,
  }) {
    if (!transactionId) {
      if (Number(amount) > 0) {
        throw httpError(400, 'Cannot execute remote gateway refund for paid order without valid transaction reference (vnp_TransactionNo).');
      }
      return {
        settled: true, accepted: true, gateway_refund_id: `LOCAL-ZERO-${refundId}`,
        message: 'No external gateway charge found; local settlement confirmed.',
      };
    }

    const { isProd, secret, tmnCode } = this._credentials();
    if (isProd && allowMock) {
      throw httpError(400, 'Mock refund settlement is strictly prohibited in production mode.');
    }

    const finalTargetUrl = targetUrl || this.refundUrl || process.env.VNP_REFUND_URL;
    if (isProd && !finalTargetUrl) {
      throw httpError(502, 'Production gateway refund provider is not configured or reachable. Remote settlement aborted to prevent ledger divergence.');
    }

    if (!isProd && allowMock && !finalTargetUrl) {
      const timestamp = new Date().toISOString();
      const refundHash = crypto.createHmac('sha256', secret).update(`${orderId}|${transactionId}|${amount}|${refundId}|${timestamp}`).digest('hex');
      return {
        settled: true, accepted: true, mock: true,
        gateway_refund_id: `GW-REF-MOCK-${Date.now()}-${refundId}`, provider: 'VNPAY',
        refund_hash: refundHash, amount, settled_at: timestamp, message: 'Mock sandbox refund settlement confirmed.',
      };
    }

    const endpoint = finalTargetUrl || (isProd ? null : DEFAULT_WEBAPI_URL);
    if (!endpoint) throw httpError(502, 'Gateway refund endpoint is not configured in production mode.');

    const immutableRequestId = String(providerRequestId || refundId);
    if (!immutableRequestId || immutableRequestId === 'undefined') {
      throw httpError(400, 'Immutable provider_request_id is strictly required for gateway refund execution.');
    }

    const reqDate = formatVnpDate(new Date());
    const txnDate = createDate ? (formatVnpDate(createDate) || reqDate) : reqDate;
    const determinedTxnType = transactionType || (originalAmount != null && Number(amount) < Number(originalAmount) ? '03' : '02');

    const vnp_TxnRef = String(providerTxnRef || orderCode || orderId);
    const vnp_Amount = Math.round(Number(amount) * 100);
    const vnp_OrderInfo = `Hoan tien don hang ${vnp_TxnRef}: ${reason}`;
    const bodyBase = {
      vnp_RequestId: immutableRequestId,
      vnp_Version: '2.1.0',
      vnp_Command: 'refund',
      vnp_TmnCode: String(tmnCode),
      vnp_TransactionType: String(determinedTxnType),
      vnp_TxnRef,
      vnp_Amount,
      vnp_TransactionNo: String(transactionId),
      vnp_TransactionDate: String(txnDate),
      vnp_CreateBy: 'TicketFlow System',
      vnp_CreateDate: reqDate,
      vnp_IpAddr: ipAddr || '127.0.0.1',
      vnp_OrderInfo,
    };

    const dataToHash = [
      bodyBase.vnp_RequestId, bodyBase.vnp_Version, bodyBase.vnp_Command, bodyBase.vnp_TmnCode,
      bodyBase.vnp_TransactionType, bodyBase.vnp_TxnRef, bodyBase.vnp_Amount, bodyBase.vnp_TransactionNo,
      bodyBase.vnp_TransactionDate, bodyBase.vnp_CreateBy, bodyBase.vnp_CreateDate, bodyBase.vnp_IpAddr, bodyBase.vnp_OrderInfo,
    ].join('|');

    const responseData = await this._postGatewayJson(
      endpoint,
      { ...bodyBase, vnp_SecureHash: this._hmacSha512(dataToHash, secret) },
      'Payment gateway refund',
      'Payment gateway communication failure'
    );

    this._assertMandatoryFields(responseData, [
      'vnp_ResponseId', 'vnp_Command', 'vnp_ResponseCode', 'vnp_TmnCode', 'vnp_TxnRef',
      'vnp_Amount', 'vnp_TransactionStatus', 'vnp_BankCode', 'vnp_TransactionNo', 'vnp_TransactionType', 'vnp_SecureHash',
    ], 'refund');

    if (!this.verifyRefundResponseSignature(responseData)) {
      const err = httpError(502, 'Payment gateway refund response signature verification failed. Untrusted remote response rejected.');
      err.gatewayResponse = responseData;
      throw err;
    }

    this._assertCommonBinding(responseData, { txnRef: vnp_TxnRef, tmnCode, command: 'refund' }, 'refund');

    if (Number(responseData.vnp_Amount) !== vnp_Amount) {
      throw httpError(502, `Payment gateway refund response binding error: amount mismatch (expected ${vnp_Amount}, got ${responseData.vnp_Amount})`);
    }
    if (String(responseData.vnp_TransactionType) !== String(determinedTxnType)) {
      throw httpError(502, `Payment gateway refund response binding error: transaction type mismatch (expected ${determinedTxnType}, got ${responseData.vnp_TransactionType})`);
    }
    if (!responseData.vnp_TransactionNo || String(responseData.vnp_TransactionNo).trim() === '') {
      throw httpError(502, 'Payment gateway refund response missing valid vnp_TransactionNo');
    }
    if (responseData.vnp_ResponseCode !== '00') {
      const err = httpError(400, `Payment gateway refund rejected: code ${responseData.vnp_ResponseCode} - ${responseData.vnp_Message || 'Unknown gateway error'}`);
      err.gatewayResponse = responseData;
      throw err;
    }
    if (responseData.vnp_TransactionStatus !== '00') {
      const err = httpError(502, `Payment gateway refund transaction status unsuccessful: status ${responseData.vnp_TransactionStatus}`);
      err.gatewayResponse = responseData;
      throw err;
    }

    const realProviderRef = responseData.vnp_ResponseId || responseData.vnp_TransactionNo;
    if (!realProviderRef) {
      throw httpError(502, 'Payment gateway refund response missing authoritative provider reference (vnp_ResponseId/vnp_TransactionNo).');
    }

    return {
      settled: true, accepted: true, mock: false, gateway_refund_id: String(realProviderRef),
      provider: 'VNPAY', response_code: responseData.vnp_ResponseCode,
      transaction_status: responseData.vnp_TransactionStatus, amount,
      provider_request_id: immutableRequestId, message: 'Gateway refund approved and settlement confirmed by provider.',
    };
  }

  async queryTransactionStatus({
    orderId, txnRef = null, orderCode = null, providerTxnRef = null, txnDate, amount = null,
    originalAmount = null, expectedAmounts = null, expectedTransactionType = null, requestId = null, ipAddr = '127.0.0.1',
  }) {
    this.validateProductionConfig();
    if (!orderId) throw httpError(400, 'orderId is required for querydr transaction query');
    if (!txnDate) throw httpError(400, 'Original payment transaction date (txnDate) is required for VNPay querydr');

    const formattedTxnDate = formatVnpDate(txnDate);
    if (!formattedTxnDate) throw httpError(400, 'Invalid payment transaction date format for querydr');

    const { isProd, secret, tmnCode } = this._credentials();
    const targetUrl = this.refundUrl || process.env.VNP_REFUND_URL || (isProd ? null : DEFAULT_WEBAPI_URL);
    if (isProd && !targetUrl) {
      throw httpError(502, 'Production gateway endpoint is not configured for querydr (missing VNP_REFUND_URL)');
    }

    const vnp_TxnRef = String(txnRef || providerTxnRef || orderCode || orderId);
    const bodyBase = {
      vnp_RequestId: String(requestId || `QDR-${Date.now()}-${orderId}`),
      vnp_Version: '2.1.0',
      vnp_Command: 'querydr',
      vnp_TmnCode: String(tmnCode),
      vnp_TxnRef,
      vnp_TransactionDate: String(formattedTxnDate),
      vnp_CreateDate: formatVnpDate(new Date()),
      vnp_IpAddr: ipAddr || '127.0.0.1',
      vnp_OrderInfo: `Truy van don hang ${vnp_TxnRef}`,
    };

    const dataToHash = [
      bodyBase.vnp_RequestId, bodyBase.vnp_Version, bodyBase.vnp_Command, bodyBase.vnp_TmnCode,
      bodyBase.vnp_TxnRef, bodyBase.vnp_TransactionDate, bodyBase.vnp_CreateDate, bodyBase.vnp_IpAddr, bodyBase.vnp_OrderInfo,
    ].join('|');

    const responseData = await this._postGatewayJson(
      targetUrl,
      { ...bodyBase, vnp_SecureHash: this._hmacSha512(dataToHash, secret) },
      'querydr',
      'Payment gateway querydr communication failure'
    );

    this._assertMandatoryFields(responseData, [
      'vnp_ResponseId', 'vnp_Command', 'vnp_ResponseCode', 'vnp_TmnCode', 'vnp_TxnRef',
      'vnp_Amount', 'vnp_TransactionStatus', 'vnp_SecureHash',
    ], 'querydr');

    if (!this.verifyQuerydrResponseSignature(responseData)) {
      const err = httpError(502, 'Payment gateway querydr response signature verification failed. Untrusted remote response rejected.');
      err.gatewayResponse = responseData;
      throw err;
    }

    this._assertCommonBinding(responseData, { txnRef: vnp_TxnRef, tmnCode, command: 'querydr' }, 'querydr');

    const respTxnType = responseData.vnp_TransactionType;
    const respAmt = Number(responseData.vnp_Amount);

    if (expectedTransactionType && respTxnType && String(respTxnType) !== String(expectedTransactionType)) {
      throw httpError(502, `Payment gateway querydr response binding error: transaction type mismatch (expected ${expectedTransactionType}, got ${respTxnType})`);
    }

    const expectedBase = originalAmount != null ? originalAmount : amount;
    if (respTxnType === '03' && amount != null) {
      const expected = Math.round(Number(amount) * 100);
      if (respAmt !== expected) throw httpError(502, `Payment gateway querydr response binding error: partial refund amount mismatch for type 03 (expected ${expected}, got ${respAmt})`);
    } else if (respTxnType === '02' || respTxnType === '01') {
      const expected = Math.round(Number(expectedBase) * 100);
      const label = respTxnType === '02' ? 'full refund' : 'payment';
      if (respAmt !== expected) throw httpError(502, `Payment gateway querydr response binding error: ${label} amount mismatch for type ${respTxnType} (expected ${expected}, got ${respAmt})`);
    } else if (amount != null || originalAmount != null || Array.isArray(expectedAmounts)) {
      const validAmounts = [
        ...(amount != null ? [Math.round(Number(amount) * 100)] : []),
        ...(originalAmount != null ? [Math.round(Number(originalAmount) * 100)] : []),
        ...(Array.isArray(expectedAmounts) ? expectedAmounts.map((a) => Math.round(Number(a) * 100)) : []),
      ];
      if (validAmounts.length > 0 && !validAmounts.includes(respAmt)) {
        throw httpError(502, `Payment gateway querydr response binding error: amount mismatch (expected one of [${validAmounts.join(', ')}], got ${respAmt})`);
      }
    }

    if (responseData.vnp_ResponseCode === '00') {
      for (const reqField of ['vnp_TransactionNo', 'vnp_TransactionType']) {
        if (!responseData[reqField] || String(responseData[reqField]).trim() === '') {
          const err = httpError(502, `Payment gateway querydr response missing mandatory ${reqField} for successful transaction (code 00)`);
          err.gatewayResponse = responseData;
          throw err;
        }
      }
    }

    return {
      verified: true,
      response_code: responseData.vnp_ResponseCode,
      transaction_status: responseData.vnp_TransactionStatus,
      vnp_ResponseCode: responseData.vnp_ResponseCode,
      vnp_TransactionStatus: responseData.vnp_TransactionStatus,
      transaction_no: responseData.vnp_TransactionNo,
      transaction_type: responseData.vnp_TransactionType,
      vnp_TransactionType: responseData.vnp_TransactionType,
      amount: Number(responseData.vnp_Amount) / 100,
      raw_amount: Number(responseData.vnp_Amount),
      bank_code: responseData.vnp_BankCode,
      pay_date: responseData.vnp_PayDate,
      message: responseData.vnp_Message,
      response_id: responseData.vnp_ResponseId,
      raw: responseData,
      raw_response: responseData,
    };
  }
}

export default new PaymentGatewayService();
