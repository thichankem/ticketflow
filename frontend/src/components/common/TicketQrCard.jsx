import React from 'react';
import { QrCodeSvg } from '../../utils/qr';

/**
 * Shared e-ticket card rendering ticket metadata and QR check-in code.
 */
export const TicketQrCard = ({
  eventTitle,
  tierName,
  ticketCode,
  qrValue,
  usageNote = 'Vé QR độc lập (Chuyển nhượng tự do qua QR)',
  seatingNote = 'Ghế tự do theo hạng vé (Open Seating)',
  statusBadge = null,
  qrSize = 130,
}) => (
  <div className="e-ticket-card">
    <div className="ticket-top-band">
      <span className="font-semibold text-main">{eventTitle || 'Vé tham dự'}</span>
      <span className="text-xs text-muted font-medium">{tierName || 'Tiêu chuẩn'}</span>
    </div>

    <div className="ticket-main-body">
      <div className="ticket-info-col">
        <div className="ticket-field">
          <span className="field-label">Hình thức sử dụng</span>
          <span className="field-value font-medium">{usageNote}</span>
        </div>
        <div className="ticket-field">
          <span className="field-label">Quy chế chỗ ngồi</span>
          <span className="field-value muted">{seatingNote}</span>
        </div>
        <div className="ticket-field">
          <span className="field-label">Mã vé</span>
          <span className="field-value font-mono font-semibold text-main">{ticketCode}</span>
        </div>
        {statusBadge && (
          <div className="ticket-field">
            <span className="field-label">Trạng thái</span>
            <span className="badge badge-success">{statusBadge}</span>
          </div>
        )}
      </div>

      <div className="ticket-qr-col">
        <QrCodeSvg value={qrValue || ticketCode} size={qrSize} />
        <div className="qr-caption text-2xs text-muted mt-1">Quét QR tại cổng</div>
      </div>
    </div>
  </div>
);
