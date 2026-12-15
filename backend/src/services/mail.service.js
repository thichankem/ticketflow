import nodemailer from 'nodemailer';
import QRCode from 'qrcode';
import { query } from '../config/db.js';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDateTimeVn(val) {
  if (!val) return 'Đang cập nhật';
  const d = new Date(val);
  if (isNaN(d.getTime())) return String(val);
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatMoneyVnd(val) {
  const num = Number(val || 0);
  if (num === 0) return 'Miễn phí (0 ₫)';
  return `${num.toLocaleString('vi-VN')} ₫`;
}

class MailService {
  constructor() {
    this._transporter = null;
  }

  isConfigured() {
    return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
  }

  getTransporter() {
    if (this._transporter) return this._transporter;
    if (!this.isConfigured()) return null;

    const port = Number(process.env.SMTP_PORT || 587);
    this._transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port,
      secure: port === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    return this._transporter;
  }

  /**
   * Sends an order confirmation email containing inline PNG QR codes for every ticket.
   * Safe and idempotent: guards against duplicate sends via orders.mail_sent_at and never throws to break checkout.
   */
  async sendOrderConfirmationEmail(orderId) {
    const numId = Number(orderId);
    if (!Number.isFinite(numId) || numId <= 0) return { sent: false, reason: 'INVALID_ORDER_ID' };

    if (!this.isConfigured()) {
      console.info(`[MailService] SMTP_USER/SMTP_PASS chưa cấu hình — bỏ qua gửi email thật cho đơn #${numId}.`);
      return { sent: false, reason: 'SMTP_NOT_CONFIGURED' };
    }

    let claimedRow = null;
    try {
      const claimRes = await query(
        `UPDATE orders
         SET mail_sent_at = NOW(), mail_error = NULL
         WHERE id = $1 AND status = 'COMPLETED' AND mail_sent_at IS NULL
         RETURNING id, short_id, event_id, email, first_name, total_gross, payment_gateway, vnp_bank_code, updated_at`,
        [numId]
      );
      if (claimRes.rowCount === 0) {
        return { sent: false, reason: 'ALREADY_SENT_OR_NOT_COMPLETED' };
      }
      claimedRow = claimRes.rows[0];
    } catch (claimErr) {
      console.warn('[MailService] Claim query failed:', claimErr.message);
      return { sent: false, reason: 'DB_ERROR' };
    }

    try {
      const recipientEmail = String(claimedRow.email || '').trim();
      if (!recipientEmail || !recipientEmail.includes('@')) {
        await query('UPDATE orders SET mail_sent_at = NULL WHERE id = $1', [numId]).catch(() => {});
        return { sent: false, reason: 'NO_RECIPIENT_EMAIL' };
      }
      if (/@(example\.(com|org|net)|.*\.local)$/i.test(recipientEmail)) {
        await query('UPDATE orders SET mail_sent_at = NULL WHERE id = $1', [numId]).catch(() => {});
        return { sent: false, reason: 'TEST_DOMAIN_SKIPPED' };
      }

      const [evRes, attRes] = await Promise.all([
        query('SELECT id, title, start_date, end_date, location FROM events WHERE id = $1 LIMIT 1', [claimedRow.event_id]),
        query(
          `SELECT a.id, a.barcode, a.short_id, COALESCE(tt.title, 'Vé tiêu chuẩn') AS tier_name
           FROM attendees a
           LEFT JOIN ticket_tiers tt ON a.ticket_tier_id = tt.id
           WHERE a.order_id = $1 AND a.status != 'CANCELLED'
           ORDER BY a.id ASC`,
          [numId]
        ),
      ]);

      const eventRow = evRes.rows[0] || {};
      const attendees = attRes.rows || [];
      const orderCode = claimedRow.short_id || `TF-ORD-${numId}`;
      const buyerName = claimedRow.first_name || 'Quý khách';
      const frontendBase = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');
      const myTicketsUrl = `${frontendBase}/my-tickets`;
      const mapUrl = eventRow.location
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(eventRow.location)}`
        : null;

      const attachments = [];
      const ticketCardsHtml = [];

      for (let i = 0; i < attendees.length; i++) {
        const t = attendees[i];
        const ticketCode = t.barcode || t.short_id || `TKF-${orderCode}-${i + 1}`;
        const cid = `ticket-qr-${numId}-${i + 1}@ticketflow`;

        const pngBuffer = await QRCode.toBuffer(ticketCode, {
          type: 'png',
          width: 240,
          margin: 1,
          color: { dark: '#0f172a', light: '#ffffff' },
        });

        attachments.push({
          filename: `${ticketCode}.png`,
          content: pngBuffer,
          cid,
        });

        ticketCardsHtml.push(`
          <div style="border:1px solid #e2e8f0;border-radius:12px;padding:16px;margin-bottom:12px;background:#f8fafc;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td valign="top" style="padding-right:16px;">
                  <div style="font-size:12px;color:#0f766e;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;">
                    Vé #${i + 1} · ${escapeHtml(t.tier_name)}
                  </div>
                  <div style="margin-top:8px;font-size:14px;color:#0f172a;">
                    Mã vé: <strong style="font-family:monospace;font-size:15px;">${escapeHtml(ticketCode)}</strong>
                  </div>
                  <div style="margin-top:4px;font-size:12px;color:#64748b;">
                    Xuất trình mã QR bên cạnh tại cổng check-in. Có thể gửi lại QR này nếu chuyển nhượng vé.
                  </div>
                </td>
                <td width="116" align="right" valign="middle">
                  <img src="cid:${cid}" alt="QR ${escapeHtml(ticketCode)}" width="110" height="110" style="display:block;border-radius:8px;border:1px solid #e2e8f0;background:#ffffff;padding:4px;" />
                </td>
              </tr>
            </table>
          </div>
        `);
      }

      const gatewayLabel =
        claimedRow.payment_gateway === 'FREE'
          ? 'Vé miễn phí'
          : claimedRow.payment_gateway === 'VIETQR'
          ? 'Chuyển khoản VietQR 24/7'
          : `Cổng thanh toán ${claimedRow.payment_gateway || 'VNPay'}`;

      const html = `
        <div style="font-family:'Segoe UI',Arial,sans-serif;background:#f1f5f9;padding:24px 12px;color:#0f172a;">
          <div style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
            <div style="background:#0f766e;color:#ffffff;padding:22px 24px;">
              <div style="font-size:20px;font-weight:800;letter-spacing:-0.02em;">TicketFlow</div>
              <div style="font-size:14px;opacity:0.92;margin-top:4px;">Xác nhận đặt vé &amp; Phát hành vé điện tử thành công</div>
            </div>

            <div style="padding:24px;">
              <p style="margin:0 0 12px;font-size:15px;">Xin chào <strong>${escapeHtml(buyerName)}</strong>,</p>
              <p style="margin:0 0 18px;font-size:14px;color:#334155;line-height:1.6;">
                Cảm ơn bạn đã đặt vé tại TicketFlow. Đơn hàng <strong>#${escapeHtml(orderCode)}</strong> đã được xác nhận thành công. Dưới đây là thông tin sự kiện và toàn bộ mã QR check-in của bạn:
              </p>

              <div style="border:1px solid #cbd5e1;border-radius:12px;padding:16px;margin-bottom:20px;background:#ffffff;">
                <div style="font-size:16px;font-weight:700;color:#0f172a;margin-bottom:8px;">
                  ${escapeHtml(eventRow.title || 'Sự kiện TicketFlow')}
                </div>
                <div style="font-size:13px;color:#475569;line-height:1.6;">
                  <div><strong>Thời gian:</strong> ${escapeHtml(formatDateTimeVn(eventRow.start_date))}</div>
                  <div>
                    <strong>Địa điểm:</strong> ${escapeHtml(eventRow.location || 'Đang cập nhật')}
                    ${mapUrl ? ` · <a href="${mapUrl}" style="color:#0f766e;font-weight:600;text-decoration:none;">Xem bản đồ →</a>` : ''}
                  </div>
                  <div><strong>Thanh toán:</strong> ${escapeHtml(formatMoneyVnd(claimedRow.total_gross))} (${escapeHtml(gatewayLabel)})</div>
                </div>
              </div>

              <h3 style="margin:0 0 12px;font-size:15px;color:#0f172a;">Vé điện tử (${attendees.length} vé)</h3>
              ${ticketCardsHtml.join('')}

              <div style="margin-top:22px;text-align:center;">
                <a href="${myTicketsUrl}" style="display:inline-block;background:#0f766e;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:11px 22px;border-radius:10px;margin:4px;">
                  Mở mục Vé của tôi
                </a>
              </div>
            </div>

            <div style="padding:16px 24px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;text-align:center;">
              Email tự động từ hệ thống TicketFlow · Vui lòng giữ bảo mật mã QR vé của bạn cho tới lúc check-in.
            </div>
          </div>
        </div>
      `;

      const transporter = this.getTransporter();
      const fromHeader = process.env.SMTP_FROM || `"TicketFlow" <${process.env.SMTP_USER}>`;
      const info = await transporter.sendMail({
        from: fromHeader,
        to: recipientEmail,
        subject: `[TicketFlow] Vé điện tử & Mã QR — ${eventRow.title || 'Đơn hàng'} (#${orderCode})`,
        html,
        attachments,
      });

      console.info(`[MailService] Sent confirmation email for order #${numId} to ${recipientEmail} (messageId: ${info.messageId})`);
      return { sent: true, messageId: info.messageId, recipient: recipientEmail };
    } catch (err) {
      console.warn(`[MailService] Failed to send email for order #${numId}:`, err.message);
      await query('UPDATE orders SET mail_sent_at = NULL, mail_error = $1 WHERE id = $2', [err.message, numId]).catch(() => {});
      return { sent: false, reason: 'SMTP_SEND_FAILED', error: err.message };
    }
  }

  /**
   * Dispatch order confirmation email safely for both Node servers and serverless runtimes.
   * On serverless (Vercel/Lambda), awaits up to timeoutMs so the runtime does not freeze mid-SMTP.
   */
  async dispatchOrderConfirmationEmail(orderId, { timeoutMs = 5000 } = {}) {
    const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
    const sendPromise = this.sendOrderConfirmationEmail(orderId).catch(() => ({
      sent: false,
      reason: 'DISPATCH_ERROR',
    }));

    if (!isServerless) {
      void sendPromise;
      return { dispatched: true, mode: 'background' };
    }

    let timer = null;
    try {
      return await Promise.race([
        sendPromise,
        new Promise((resolve) => {
          timer = setTimeout(() => resolve({ sent: false, reason: 'DISPATCH_TIMEOUT' }), timeoutMs);
        }),
      ]);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
}

export default new MailService();
