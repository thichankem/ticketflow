import React from 'react';
import { Link } from 'react-router-dom';
import { money, formatDateTime, eventCoverImage, SUPABASE_DEFAULT_EVENT_COVER } from '../../utils/display';
import { normalizeAttendee, normalizeOrder } from '../../utils/normalizers';
import { getOrderStatusInfo } from '../common/StatusBadge';
import { HighlightText } from '../common/HighlightText';
import { Icon } from '../ui/Icon';
import { QrCodeSvg } from '../../utils/qr';

export const OrderCard = ({
  order: rawOrder,
  searchQuery,
  copiedValue,
  onCopy,
  onZoomTicket,
  onResumePayment,
  resumingOrderId,
  onRefund,
  latestPost,
}) => {
  const order = normalizeOrder(rawOrder);
  const statusInfo = getOrderStatusInfo(order.status);
  const isCancelled = order.status === 'CANCELLED';
  const isRefunded = order.status === 'REFUNDED';
  const isPast = ['REFUNDED', 'CANCELLED', 'EXPIRED'].includes(order.status);
  const isPending = order.status === 'PENDING_PAYMENT' || order.status === 'RESERVED' || order.payment_status === 'PENDING';
  const orderCode = order.orderCode;

  return (
    <article className={`order-card-wrapper ${isPast ? 'order-card-past' : ''}`}>
      <div className="order-summary-band">
        <div className="order-meta-left">
          <span className="order-ref-code flex items-center gap-1">
            <span className="text-muted text-xs">Mã đơn:</span>
            <span className="font-mono text-xs font-semibold text-main">
              <HighlightText text={orderCode} query={searchQuery} />
            </span>
            <button
              type="button"
              className="btn-copy-code"
              onClick={() => onCopy(orderCode, `Đã sao chép mã đơn: ${orderCode}`)}
              title="Sao chép mã đơn"
              aria-label="Sao chép mã đơn"
            >
              <Icon name={copiedValue === orderCode ? 'check' : 'copy'} size="xs" ariaHidden />
            </button>
          </span>
          <span className="order-timestamp">
            <Icon name="clock" size="xs" ariaHidden />
            <span>Đặt lúc: {formatDateTime(order.created_at)}</span>
          </span>
          <span className={`badge ${statusInfo.badgeClass} badge-status-pill`}>
            <span className="status-dot" />
            <span>{statusInfo.label}</span>
          </span>
        </div>

        <div className="order-meta-right">
          <div className="order-price-cluster">
            <span className="order-price-label">Tổng tiền:</span>
            <span className="order-total-price">{money(order.totalAmount)}</span>
          </div>
        </div>
      </div>

      <div className="order-event-section">
        <div className="order-event-poster-wrap">
          <img
            src={eventCoverImage({ id: order.event_id, title: order.event_title, cover: order.event_cover_image })}
            alt={order.event_title || 'Sự kiện'}
            className="order-event-poster"
            onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = SUPABASE_DEFAULT_EVENT_COVER; }}
          />
        </div>
        <div className="order-event-info">
          <h2 className="order-event-title">
            <Link to={`/events/${order.event_id || order.id}`} title="Xem chi tiết sự kiện">
              <HighlightText text={order.event_title || 'Sự kiện Ticketflow'} query={searchQuery} />
            </Link>
          </h2>
          <div className="order-event-meta-row flex items-center gap-2 text-xs text-muted">
            {order.event_location && (
              <span className="flex items-center gap-1">
                <Icon name="location" size="xs" className="text-primary" ariaHidden />
                <span><HighlightText text={order.event_location} query={searchQuery} /></span>
              </span>
            )}
            {order.event_date && (
              <span className="flex items-center gap-1">
                <Icon name="calendar" size="xs" className="text-primary" ariaHidden />
                <span>{formatDateTime(order.event_date)}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {order.attendees && order.attendees.length > 0 ? (
        <div className="order-tickets-list">
          {order.attendees.map((rawAtt, idx) => {
            const att = normalizeAttendee(rawAtt);
            const attCancelled = isCancelled || isRefunded || att.status === 'CANCELLED';
            const isTicketValid = statusInfo.isTicketActive && !attCancelled;
            const ticketCode = rawAtt.ticket_code || rawAtt.barcode;

            return (
              <div key={att.id || idx} className={`e-ticket-card ${attCancelled ? 'ticket-cancelled' : ''}`}>
                <div className="ticket-main-body">
                  <div className="ticket-info-col">
                    <div className="ticket-fields-grid">
                      <div className="ticket-field">
                        <span className="field-label">Người tham dự</span>
                        <span className="field-value font-bold">
                          <HighlightText text={att.name || 'Khách tham dự'} query={searchQuery} />
                        </span>
                      </div>

                      <div className="ticket-field">
                        <span className="field-label">Email liên hệ</span>
                        <span className="field-value font-mono text-sm">
                          <HighlightText text={att.email || '—'} query={searchQuery} />
                        </span>
                      </div>

                      {att.seat && (
                        <div className="ticket-field">
                          <span className="field-label">Chỗ ngồi</span>
                          <span className="field-value font-semibold">{att.seat}</span>
                        </div>
                      )}

                      <div className="ticket-field">
                        <span className="field-label">Mã vé</span>
                        <div className="ticket-code-display">
                          <span className="field-value seat-highlight font-mono">
                            {isTicketValid ? (ticketCode || 'Mã vé đang được khởi tạo...') : '— (Chưa khả dụng)'}
                          </span>
                          {isTicketValid && ticketCode && (
                            <button
                              type="button"
                              className="btn-copy-code"
                              onClick={() => onCopy(ticketCode, `Đã sao chép mã vé: ${ticketCode}`)}
                              title="Sao chép mã vé"
                              aria-label="Sao chép mã vé"
                            >
                              <Icon name={copiedValue === ticketCode ? 'check' : 'copy'} size="xs" ariaHidden />
                            </button>
                          )}
                        </div>
                      </div>

                      {attCancelled && (
                        <div className="ticket-field">
                          <span className="field-label">Trạng thái</span>
                          <div><span className="badge badge-danger">Đã hủy</span></div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="ticket-qr-col">
                    {isTicketValid && (att.qr_hash || ticketCode) ? (
                      <div
                        className="ticket-qr-interactive"
                        onClick={() =>
                          onZoomTicket({
                            code: att.qr_hash || ticketCode,
                            attendeeName: att.name || 'Khách mời',
                            tierName: att.tierName,
                            eventTitle: order.event_title || 'Sự kiện Ticketflow',
                          })
                        }
                        title="Nhấp để phóng to mã QR"
                      >
                        <div className="ticket-qr-frame">
                          <QrCodeSvg value={att.qr_hash || ticketCode} size={118} />
                        </div>
                        <div className="qr-caption"><span>Quét QR tại cổng</span></div>
                      </div>
                    ) : isPending ? (
                      <div className="tf-ticket-inactive is-pending">
                        <span className="pulse-dot-amber mb-xs" />
                        <span className="font-bold">Chờ thanh toán</span>
                        <button
                          type="button"
                          className="btn btn-primary btn-xs flex items-center gap-1 font-bold mt-xs"
                          onClick={() => onResumePayment(order)}
                          disabled={resumingOrderId === order.id}
                        >
                          <Icon name="external-link" size="xs" ariaHidden />
                          <span>{resumingOrderId === order.id ? 'Đang mở...' : 'Thanh toán ngay'}</span>
                        </button>
                      </div>
                    ) : (
                      <div className="tf-ticket-inactive">
                        <Icon name="clock" size="sm" className="text-muted" ariaHidden />
                        <span>{attCancelled ? 'Vé đã bị hủy' : isTicketValid ? 'Mã vé chưa phát hành, thử tải lại' : 'Mã vé chưa khả dụng'}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="order-breakdown-box">
          <div className="order-item-line">
            <div className="order-item-lead">
              <div className="order-item-icon-chip" aria-hidden="true">
                <Icon name="ticket" size="xs" />
              </div>
              <div className="order-item-desc">
                <span className="order-item-title">Vé tham dự sự kiện tiêu chuẩn</span>
                <span className="order-item-subtitle font-mono">1 vé tham dự • Mã đơn #{orderCode}</span>
              </div>
            </div>
            <div className="order-item-total font-mono font-bold">{money(order.totalAmount)}</div>
          </div>
        </div>
      )}

      {!isPast && !isCancelled && !isRefunded && latestPost && (
        <Link to={`/news/${latestPost.id}`} className="order-btc-news-strip">
          <span className="order-btc-news-badge">
            <Icon name="bell" size="xs" ariaHidden />
            <span>Cập nhật từ BTC</span>
          </span>
          <span className="order-btc-news-title">{latestPost.title}</span>
          <span className="order-btc-news-cta">
            <span>Xem chi tiết</span>
            <Icon name="arrow-right" size="xs" ariaHidden />
          </span>
        </Link>
      )}

      <div className="order-card-footer">
        <div className="order-footer-actions">
          <Link to={`/events/${order.event_id || order.id}`} className="btn btn-secondary btn-sm flex items-center gap-1.5" title="Xem chi tiết trang sự kiện">
            <Icon name="eye" size="xs" ariaHidden />
            <span>Xem sự kiện</span>
          </Link>

          {isPending && (
            <button
              type="button"
              className="btn btn-primary btn-sm flex items-center gap-1.5 font-bold"
              onClick={() => onResumePayment(order)}
              disabled={resumingOrderId === order.id}
              title="Tiếp tục thanh toán đơn hàng này"
            >
              <Icon name="credit-card" size="xs" ariaHidden />
              <span>{resumingOrderId === order.id ? 'Đang mở...' : 'Tiếp tục thanh toán'}</span>
            </button>
          )}

          {statusInfo.isRefundable && (
            <button type="button" className="btn btn-secondary btn-sm refund-trigger-btn flex items-center gap-1.5" onClick={() => onRefund(order)}>
              <Icon name="refresh" size="xs" ariaHidden />
              <span>Hủy vé</span>
            </button>
          )}

          {(order.status === 'EXPIRED' || order.status === 'CANCELLED') && (
            <Link to={`/events/${order.event_id || order.id}`} className="btn btn-primary btn-sm btn-reorder flex items-center gap-1.5 font-bold" title="Đặt lại vé cho sự kiện này">
              <Icon name="ticket" size="xs" ariaHidden />
              <span>Đặt lại vé</span>
            </Link>
          )}
        </div>
      </div>
    </article>
  );
};

export default OrderCard;
