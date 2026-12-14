import React from 'react';
import { Modal } from '../Modal';
import { QrCodeSvg } from '../../utils/qr';

export const TicketQrZoomModal = ({ target, onClose }) => {
  if (!target) return null;
  return (
    <Modal
      isOpen={Boolean(target)}
      onClose={onClose}
      title="Mã vé QR Check-in Sự Kiện"
      footer={
        <div className="flex justify-end w-full">
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            Đóng
          </button>
        </div>
      }
    >
      <div className="qr-modal-container">
        <h3 className="font-bold text-base mb-xs">{target.eventTitle}</h3>
        <p className="text-xs text-muted mb-sm">
          {target.attendeeName} · <span className="font-semibold">{target.tierName}</span>
        </p>

        <div className="qr-modal-frame">
          <QrCodeSvg value={target.code} size={220} />
        </div>

        <div className="qr-modal-code">{target.code}</div>
      </div>
    </Modal>
  );
};

export default TicketQrZoomModal;
