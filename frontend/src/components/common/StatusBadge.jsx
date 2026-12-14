import React from 'react';

const ROLE_COLORS = {
  ATTENDEE: 'badge-role-attendee',
  ORGANIZER: 'badge-role-organizer',
  ADMIN: 'badge-role-admin',
};

const ANNOUNCEMENT_TYPES = {
  GENERAL: { cls: 'badge-teal', label: 'Chung' },
  POLICY: { cls: 'badge-info', label: 'Chính sách' },
  MAINTENANCE: { cls: 'badge-warning', label: 'Bảo trì' },
  PROMO: { cls: 'badge-purple', label: 'Ưu đãi' },
};

const AUDIENCE_TYPES = {
  ALL: { cls: 'badge-subtle', label: 'Tất cả' },
  ORGANIZER: { cls: 'badge-role-organizer', label: 'Ban tổ chức' },
  ATTENDEE: { cls: 'badge-role-attendee', label: 'Khách mua vé' },
};

const STATUS_META = {
  LIVE: { cls: 'badge-success', label: 'Đang mở bán' },
  ACTIVE: { cls: 'badge-success', label: 'Hợp lệ' },
  COMPLETED: { cls: 'badge-success', label: 'Hoàn tất' },
  SUCCESS: { cls: 'badge-success', label: 'Thành công' },
  PAID: { cls: 'badge-success', label: 'Đã thanh toán' },
  CONFIRMED: { cls: 'badge-success', label: 'Đã thanh toán' },
  RESOLVED: { cls: 'badge-success', label: 'Đã giải quyết' },
  IN_STOCK: { cls: 'badge-success', label: 'Đang bán' },
  DRAFT: { cls: 'badge-warning', label: 'Bản nháp' },
  PAUSED: { cls: 'badge-warning', label: 'Tạm dừng' },
  PENDING: { cls: 'badge-warning', label: 'Chờ xử lý' },
  RESERVED: { cls: 'badge-warning', label: 'Chờ thanh toán' },
  PENDING_PAYMENT: { cls: 'badge-warning', label: 'Chờ thanh toán' },
  EXPIRED_PAYMENT_PENDING_REFUND: { cls: 'badge-warning', label: 'Đang xử lý hoàn tiền' },
  REFUND_REQUIRED: { cls: 'badge-warning', label: 'Đang xử lý hoàn tiền' },
  REFUND_PROCESSING: { cls: 'badge-warning', label: 'Đang xử lý hoàn tiền' },
  PENDING_REFUND: { cls: 'badge-warning', label: 'Đang xử lý hoàn tiền' },
  INVESTIGATING: { cls: 'badge-info', label: 'Đang xác minh' },
  REFUNDED: { cls: 'badge-info', label: 'Đã hoàn tiền' },
  ENDED: { cls: 'badge-secondary', label: 'Đã kết thúc' },
  DISMISSED: { cls: 'badge-secondary', label: 'Đã bác bỏ' },
  UNVERIFIED: { cls: 'badge-secondary', label: 'Chưa xác minh' },
  CANCELLED: { cls: 'badge-danger', label: 'Đã hủy' },
  EXPIRED: { cls: 'badge-danger', label: 'Hết hạn' },
  REFUND_FAILED: { cls: 'badge-danger', label: 'Hoàn tiền thất bại' },
  SUSPENDED: { cls: 'badge-danger', label: 'Đã khóa' },
  SOLD_OUT: { cls: 'badge-danger', label: 'Hết vé' },
};

const ORDER_ACTIVE_STATUSES = new Set(['PAID', 'CONFIRMED', 'COMPLETED']);
const ORDER_PENDING_STATUSES = new Set(['PENDING_PAYMENT', 'RESERVED']);

/**
 * Canonical order status metadata shared by MyTicketsPage and AdminOrdersTab.
 */
export function getOrderStatusInfo(status) {
  const st = String(status || '').toUpperCase();
  if (!st) {
    return { label: 'Chờ xử lý', badgeClass: 'badge-secondary', isRefundable: false, isTicketActive: false };
  }
  const meta = STATUS_META[st];
  const isTicketActive = ORDER_ACTIVE_STATUSES.has(st);
  const badgeClass = st === 'EXPIRED' ? 'badge-secondary' : (meta?.cls || 'badge-secondary');
  const label = isTicketActive ? 'Đã thanh toán' : (meta?.label || st);
  return {
    label,
    badgeClass,
    isRefundable: isTicketActive,
    isTicketActive,
    isPending: ORDER_PENDING_STATUSES.has(st),
  };
}

/**
 * Standardized status badge across events, orders, tickets, attendees, reports, announcements, and users.
 */
export const StatusBadge = ({ status, type = 'default', tone = null, label: customLabel = null, className = '' }) => {
  if (!status) return null;

  const raw = String(status).toUpperCase();

  if (tone) {
    return (
      <span className={`badge badge-${tone} ${className}`.trim()} style={{ whiteSpace: 'nowrap' }}>
        {customLabel || raw}
      </span>
    );
  }

  if (type === 'role' || (type === 'default' && ROLE_COLORS[raw])) {
    return (
      <span className={`badge ${ROLE_COLORS[raw] || 'badge-secondary'} ${className}`.trim()} style={{ whiteSpace: 'nowrap' }}>
        {customLabel || raw}
      </span>
    );
  }

  if (type === 'announcement') {
    const info = ANNOUNCEMENT_TYPES[raw] || { cls: 'badge-teal', label: customLabel || raw };
    return (
      <span className={`badge ${info.cls} ${className}`.trim()} style={{ whiteSpace: 'nowrap' }}>
        {customLabel || info.label}
      </span>
    );
  }

  if (type === 'audience') {
    const info = AUDIENCE_TYPES[raw] || { cls: 'badge-subtle', label: customLabel || raw };
    return (
      <span className={`badge ${info.cls} ${className}`.trim()} style={{ whiteSpace: 'nowrap' }}>
        {customLabel || info.label}
      </span>
    );
  }

  const meta = STATUS_META[raw] || { cls: 'badge-secondary', label: raw };
  return (
    <span className={`badge ${meta.cls} ${className}`.trim()} style={{ whiteSpace: 'nowrap' }}>
      {customLabel || meta.label}
    </span>
  );
};

export default StatusBadge;
