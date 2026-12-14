import React from 'react';
import { Link } from 'react-router-dom';
import { money, formatDate } from '../../utils/display';
import { useCopyText } from '../../hooks/useCopyText';
import { Icon } from '../ui/Icon';
import { PendingPaymentAnimation } from '../ui/VectorAnimation';

export const CheckoutPendingView = ({
  order,
  orderCode,
  eventTitle,
  eventDate,
  eventLocation,
  buyerName,
  buyerEmail,
  finalTotal,
  pendingTimer,
  formatTimer,
  completedResult,
  paymentMethod,
  isAwaitingGateway,
  isAutoConfirming,
  onOpenGateway,
  onCheckStatus,
}) => {
  const { copy } = useCopyText();
  const activeMethod = completedResult?.paymentMethod || paymentMethod;

  return (
    <div className="checkout-pending-card">
      <div className="checkout-pending-header">
        <div className="flex justify-center mb-sm">
          <PendingPaymentAnimation size={68} />
        </div>
        <div className="checkout-pending-badge">
          <span className="pulse-dot-amber" />
          <span>Đang chờ thanh toán trực tuyến</span>
        </div>
        <h1 className="checkout-pending-title">Đơn hàng đã được ghi nhận</h1>
        <div className="flex items-center justify-center gap-2 text-sm text-muted">
          <span>Mã đơn hàng:</span>
          <code className="tf-pending-order-code">{orderCode}</code>
          <button
            type="button"
            onClick={() => copy(orderCode, 'Đã sao chép mã đơn hàng!')}
            className="btn btn-ghost btn-xs"
            title="Sao chép mã đơn hàng"
            aria-label="Sao chép mã đơn hàng"
          >
            <Icon name="copy" size="xs" ariaHidden />
          </button>
        </div>
      </div>

      <div className="checkout-hold-banner">
        <div className="flex items-center gap-3">
          <div className="tf-hold-icon-badge">
            <Icon name="clock" size="md" ariaHidden />
          </div>
          <div>
            <div className="text-sm font-bold text-main">Đang giữ chỗ vé</div>
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="text-2xs font-bold uppercase tracking-wider text-muted">Thời gian còn lại</div>
          <div className="checkout-timer-digits">{formatTimer(pendingTimer)}</div>
        </div>
      </div>

      <div className="checkout-pending-body">
        <div className="checkout-event-box">
          <div className="checkout-event-category-tag">Thông tin sự kiện</div>
          <h3 className="checkout-event-title-text">{eventTitle}</h3>
          <div className="checkout-event-meta-row">
            {eventDate && (
              <span className="flex items-center gap-1.5">
                <Icon name="calendar" size="xs" className="text-primary" ariaHidden />
                <span>{formatDate(eventDate)}</span>
              </span>
            )}
            {eventLocation && (
              <span className="flex items-center gap-1.5">
                <Icon name="map-pin" size="xs" className="text-primary" ariaHidden />
                <span>{eventLocation}</span>
              </span>
            )}
          </div>
        </div>

        <div className="checkout-financial-box">
          <div className="checkout-financial-header">
            <span>Chi tiết thanh toán</span>
            <span>Trạng thái</span>
          </div>
          <table className="checkout-details-table">
            <tbody>
              <tr>
                <td className="label-cell">Mã đơn hàng:</td>
                <td className="value-cell font-mono font-bold">{orderCode}</td>
              </tr>
              {buyerName && (
                <tr>
                  <td className="label-cell">Người nhận vé:</td>
                  <td className="value-cell font-medium">{buyerName} {buyerEmail ? `(${buyerEmail})` : ''}</td>
                </tr>
              )}
              <tr>
                <td className="label-cell">Trạng thái giao dịch:</td>
                <td className="value-cell">
                  <span className="badge badge-warning text-xs font-bold">Đang chờ cổng thanh toán xác nhận</span>
                </td>
              </tr>
              <tr className="total-row">
                <td className="label-cell">
                  <div className="text-sm font-bold text-main">Tổng tiền thanh toán:</div>
                </td>
                <td className="value-cell font-mono text-2xl font-extrabold text-primary">{money(finalTotal)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="checkout-payment-box">
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted">Phương thức đã chọn:</span>
            {activeMethod === 'VIETQR' ? (
              <span className="vnpay-logo-badge">
                <span className="font-extrabold text-sm" style={{ color: '#005baa' }}>Viet</span>
                <span className="font-extrabold text-sm" style={{ color: '#e11d48' }}>QR</span>
              </span>
            ) : (
              <span className="vnpay-logo-badge">
                <span className="font-extrabold text-sm" style={{ color: '#005baa' }}>VN</span>
                <span className="font-extrabold text-sm" style={{ color: '#ed1c24' }}>PAY</span>
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-3 w-full justify-center mt-xs">
            <button
              type="button"
              className="btn btn-primary btn-lg flex items-center justify-center gap-2 font-bold"
              onClick={onOpenGateway}
              disabled={isAutoConfirming}
            >
              <Icon name={activeMethod === 'VIETQR' ? 'qr' : 'external-link'} size="sm" ariaHidden />
              <span>
                {isAutoConfirming
                  ? 'Đang xác thực giao dịch...'
                  : activeMethod === 'VIETQR'
                  ? 'Hiển thị mã VietQR thanh toán'
                  : completedResult?.gateway_mode === 'VNPAY_SANDBOX'
                  ? 'Mở cổng thanh toán VNPay Sandbox'
                  : 'Thanh toán qua cổng VNPay'}
              </span>
            </button>
            {(completedResult?.gateway_mode === 'VNPAY_SANDBOX' || completedResult?.gateway_mode === 'PAYOS_LIVE') && isAwaitingGateway && (
              <button type="button" className="btn btn-secondary btn-lg" onClick={() => onCheckStatus(order?.id, true)}>
                Kiểm tra trạng thái
              </button>
            )}
          </div>
        </div>

        <div className="tf-checkout-footer-nav">
          <Link to="/" className="font-medium">← Về trang chủ</Link>
          <Link to="/my-tickets" className="font-medium">Xem danh sách vé của tôi →</Link>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPendingView;
