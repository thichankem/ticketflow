import React, { useState, useEffect } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { money, getStoredGuestToken } from '../utils/display';
import { QrCodeSvg } from '../utils/qr';
import Icon from '../components/ui/Icon';

export const ReceiptPage = () => {
  const { id } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { t } = useLanguage();
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const fetchReceipt = async () => {
      try {
        // Verify real VNPay Sandbox return params if user redirected back from VNPay gateway
        const hasVnpayParams = Boolean(searchParams.get('vnp_TxnRef') && searchParams.get('vnp_SecureHash'));
        if (hasVnpayParams) {
          const paramsCopy = new URLSearchParams(searchParams);
          paramsCopy.set('response_mode', 'json');
          await api.orders.vnpayCallback(paramsCopy.toString()).catch(() => null);
          if (isMounted) setSearchParams({}, { replace: true });
        }

        const token = getStoredGuestToken(id);
        const res = await api.orders.getReceipt(id, token);
        if (isMounted) setReceipt(res.receipt || res);
      } catch (err) {
        if (isMounted) setError(err.message || 'Không thể tải biên lai điện tử');
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchReceipt();
    return () => { isMounted = false; };
  }, [id]);

  if (loading) {
    return (
      <div className="card loading-state empty-state-card">
        <div className="spinner" />
        <p className="muted">Đang tải biên lai...</p>
      </div>
    );
  }

  if (error || !receipt) {
    return (
      <div className="alert alert-error empty-state-card">
        <p>{error || 'Biên lai không tồn tại hoặc bạn không có quyền truy cập.'}</p>
        <Link to="/" className="btn btn-secondary btn-sm auth-switch-note">
          Quay lại trang chủ
        </Link>
      </div>
    );
  }

  const normalizedPayStatus = String(receipt.payment_status || '').toUpperCase();
  const normalizedOrderStatus = String(receipt.status || '').toUpperCase();
  const paymentSuccess =
    ['COMPLETED', 'PAID', 'PAYMENT_RECEIVED', 'NO_PAYMENT_REQUIRED'].includes(normalizedPayStatus) ||
    normalizedOrderStatus === 'COMPLETED';

  return (
    <section className="receipt-page-view">
      <div className="receipt-page-container">
        <div className="receipt-header">
          <div className="receipt-icon-circle">
            <Icon name="check" size="md" ariaHidden />
          </div>
          <span className="badge badge-success">{t('receipt.header_badge', 'Biên lai thanh toán')}</span>
          <h1 className="receipt-title">{t('receipt.headline', 'Biên lai thanh toán')}</h1>
          <p className="receipt-subtitle">
            {t('receipt.code_label', 'Mã biên lai:')} <strong className="font-mono">{receipt.receipt_id}</strong> · {t('receipt.order_label', 'Mã đơn:')} <strong className="font-mono">{receipt.order_short_id || receipt.order_id}</strong>
          </p>
        </div>

        <div className="card receipt-content-card">
          <div className="receipt-meta-grid">
            <div className="receipt-meta-cell">
              <span className="receipt-meta-label">{t('receipt.meta_event', 'Sự kiện')}</span>
              <strong className="receipt-meta-val">{receipt.event?.title || 'Sự kiện Ticketflow'}</strong>
              <div className="muted">{receipt.event?.location || 'Trực tuyến'}</div>
            </div>
            <div className="receipt-meta-cell">
              <span className="receipt-meta-label">{t('receipt.meta_buyer', 'Người mua vé')}</span>
              <strong className="receipt-meta-val">{receipt.buyer?.name || 'Khách mua vé'}</strong>
              <div className="muted">{receipt.buyer?.email}</div>
            </div>
            <div className="receipt-meta-cell">
              <span className="receipt-meta-label">{t('receipt.meta_payment', 'Thanh toán')}</span>
              <span className={`badge ${paymentSuccess ? 'badge-success' : 'badge-warning'}`}>
                {paymentSuccess ? 'Đã thanh toán' : receipt.payment_status}
              </span>
              <div className="muted font-mono">{receipt.payment_gateway || 'Cổng thanh toán'} · {receipt.transaction_id || '—'}</div>
            </div>
          </div>

          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-6 mb-3">Chi tiết vé</h3>
          <div className="receipt-table-wrapper table-container">
            <table className="receipt-data-table table">
              <thead>
                <tr>
                  <th>{t('receipt.tier_title', 'Hạng vé')}</th>
                  <th className="receipt-align-center text-center">{t('receipt.qty_title', 'Số lượng')}</th>
                  <th className="receipt-align-right text-right">{t('receipt.unit_price', 'Đơn giá')}</th>
                  <th className="receipt-align-right text-right">{t('receipt.line_total', 'Thành tiền')}</th>
                </tr>
              </thead>
              <tbody>
                {(receipt.items || []).map((it, idx) => (
                  <tr key={idx}>
                    <td><strong className="font-medium text-slate-900 dark:text-slate-100">{it.name || it.item_name}</strong></td>
                    <td className="receipt-align-center text-center tabular-nums">{it.quantity}</td>
                    <td className="receipt-align-right text-right tabular-nums">{money(it.unit_price ?? it.price ?? 0)}</td>
                    <td className="receipt-align-right text-right tabular-nums font-semibold">{money(it.total_price ?? it.total_gross ?? 0)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="receipt-totals-box">
            {receipt.discount > 0 && (
              <div className="receipt-total-line note good">
                <span>Giảm giá ưu đãi:</span>
                <strong>−{money(receipt.discount)}</strong>
              </div>
            )}
            <div className="receipt-total-line grand-total">
              <span>Tổng tiền thanh toán:</span>
              <span className="tabular-nums font-bold text-slate-900 dark:text-slate-100">{money(receipt.total)}</span>
            </div>
          </div>
        </div>

        {/* Issued Tickets Section */}
        {receipt.attendees && receipt.attendees.length > 0 && (
          <div className="tickets-issued-section mt-8">
            <h2 className="section-title text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">Vé điện tử</h2>
            <div className="tickets-grid">
              {receipt.attendees.map((att, idx) => (
                <div key={att.id || idx} className="e-ticket-card">
                  <div className="ticket-top-band">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">{receipt.event?.title || 'Vé tham dự'}</span>
                    <span className="text-xs text-muted font-medium">{att.tier_name || 'Tiêu chuẩn'}</span>
                  </div>
                  <div className="ticket-main-body">
                    <div className="ticket-info-col">
                      <div className="ticket-field">
                        <span className="field-label">Hình thức sử dụng</span>
                        <span className="field-value font-medium">Vé QR độc lập (Chuyển nhượng qua mã QR)</span>
                      </div>
                      <div className="ticket-field">
                        <span className="field-label">Quy chế chỗ ngồi</span>
                        <span className="field-value text-slate-600 dark:text-slate-300">Ghế tự do (Open Seating)</span>
                      </div>
                      <div className="ticket-field">
                        <span className="field-label">Mã vé</span>
                        <span className="field-value font-mono font-semibold text-slate-900 dark:text-slate-100">{att.ticket_code || att.barcode}</span>
                      </div>
                    </div>
                    <div className="ticket-qr-col">
                      <QrCodeSvg value={att.qr_hash || att.ticket_code || att.barcode} size={110} />
                      <div className="qr-caption text-2xs text-muted mt-1">Quét QR tại cổng</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="receipt-action-bar mt-6 flex gap-3">
          <Link to="/my-tickets" className="btn btn-primary">
            {t('receipt.manage_tickets', 'Quản lý trong Vé của tôi')}
          </Link>
          <button type="button" className="btn btn-secondary receipt-print-btn" onClick={() => window.print()}>
            {t('action.print', 'In biên lai / Lưu PDF')}
          </button>
        </div>
      </div>
    </section>
  );
};

export default ReceiptPage;
