import React from 'react';
import { Link } from 'react-router-dom';
import { TicketQrCard } from '../common/TicketQrCard';
import { SuccessVectorAnimation } from '../ui/VectorAnimation';

export const CheckoutSuccessView = ({ orderCode, eventTitle, attendees = [] }) => (
  <>
    <div className="receipt-header">
      <div className="receipt-icon-circle flex items-center justify-center mb-xs" style={{ background: 'none', border: 'none', width: 'auto', height: 'auto' }}>
        <SuccessVectorAnimation size={56} />
      </div>
      <span className="badge badge-success">Thanh toán thành công</span>
      <h1 className="receipt-title">Đặt vé thành công</h1>
      <p className="receipt-subtitle">
        Mã đơn hàng: <strong>{orderCode}</strong>
      </p>
    </div>

    <div className="tickets-issued-section">
      <h2 className="section-title">Vé điện tử chính thức</h2>
      <div className="tickets-grid">
        {attendees?.map((att, idx) => (
          <TicketQrCard
            key={att.id || idx}
            eventTitle={eventTitle}
            tierName={att.tier_name}
            ticketCode={att.ticket_code || att.barcode || `TKF-${orderCode}-${idx + 1}`}
            qrValue={att.ticket_code || att.barcode || `TKF-${orderCode}-${idx}`}
            statusBadge="Vé hợp lệ"
            qrSize={130}
          />
        ))}
      </div>
    </div>

    <div className="receipt-actions">
      <Link to="/my-tickets" className="btn btn-primary btn-lg">Vé của tôi</Link>
      <Link to="/" className="btn btn-secondary">Quay lại trang sự kiện</Link>
    </div>
  </>
);

export default CheckoutSuccessView;
