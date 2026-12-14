import React, { useState } from 'react';
import { Modal } from '../Modal';
import { Icon } from '../ui/Icon';
import { money } from '../../utils/display';
import { QrCodeSvg } from '../../utils/qr';

const DEMO_BANKS = [
  { code: 'NCB', label: 'Thẻ ATM nội địa — NCB Bank (Thẻ test)', hint: '9704198526191432198 · NGUYEN VAN A · 07/15 · OTP 123456' },
  { code: 'VNPAYQR', label: 'Ứng dụng ngân hàng quét VNPay-QR', hint: 'Quét mã xác thực thanh toán tức thì trong môi trường thử nghiệm' },
  { code: 'INTCARD', label: 'Thẻ thanh toán quốc tế (Visa / MasterCard / JCB)', hint: '4242 •••• •••• 4242 · 12/28 · CVV 123' },
];

/**
 * Unified Online Payment Gateway Modal supporting:
 * 1. Dynamic VietQR per-invoice transfer (with live VietQR image + bank details + PayOS or simulator confirmation)
 * 2. VNPay Sandbox Simulator
 */
export const PaymentGatewayModal = ({
  isOpen,
  onClose,
  orderCode,
  amount = 0,
  eventTitle,
  paymentMethod = 'VIETQR',
  gatewayMode = 'VIETQR_SIMULATOR',
  vietqr = null,
  paymentUrl,
  submitting = false,
  onConfirmSuccess,
  onConfirmFailure,
  onCheckStatus,
}) => {
  const [selectedMethod, setSelectedMethod] = useState('NCB');
  const [qrImgFailed, setQrImgFailed] = useState(false);
  const [copiedField, setCopiedField] = useState(null);

  const isVietQR = String(paymentMethod || '').toUpperCase() === 'VIETQR';
  const isPayOSLive = gatewayMode === 'PAYOS_LIVE';
  const activeBank = DEMO_BANKS.find((b) => b.code === selectedMethod) || DEMO_BANKS[0];

  const handleCopy = (key, val) => {
    if (!val || typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(String(val)).catch(() => {});
    setCopiedField(key);
    setTimeout(() => setCopiedField(null), 1800);
  };

  const transferBankCode = vietqr?.bankCode || 'MB';
  const transferBankName = vietqr?.bankName || 'MB Bank (Ngân hàng Quân Đội)';
  const transferAccountNo = vietqr?.accountNo || '0987654321000';
  const transferAccountName = vietqr?.accountName || 'CONG TY TNHH TICKETFLOW VIETNAM';
  const transferAddInfo = vietqr?.addInfo || String(orderCode || 'TFORD').replace(/[^A-Z0-9]/gi, '');
  const transferQrUrl = vietqr?.qrImageUrl || '';
  const fallbackQrValue = vietqr?.qrString || `VIETQR|${transferBankCode}|${transferAccountNo}|${Math.round(Number(amount || 0))}|${transferAddInfo}`;

  return (
    <Modal
      isOpen={isOpen}
      onClose={submitting ? undefined : onClose}
      size="md"
      showCloseButton={!submitting}
      title={isVietQR ? 'Chuyển khoản nhanh VietQR 24/7' : 'Cổng thanh toán VNPay (Sandbox Test)'}
      subtitle={`Đơn hàng #${orderCode || '—'}${eventTitle ? ` · ${eventTitle}` : ''}`}
      footer={
        <div className="vnp-sim-footer">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onConfirmFailure?.(isVietQR ? transferBankCode : selectedMethod)}
            disabled={submitting}
          >
            Hủy giao dịch
          </button>

          {isVietQR && isPayOSLive ? (
            <div className="flex items-center gap-2">
              {onCheckStatus && (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={onCheckStatus}
                  disabled={submitting}
                >
                  Tôi đã chuyển khoản — Kiểm tra ngay
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onConfirmSuccess?.(isVietQR ? transferBankCode : selectedMethod)}
              disabled={submitting}
            >
              {submitting
                ? 'Đang xác thực giao dịch...'
                : isVietQR
                ? `Xác nhận đã chuyển khoản ${money(amount)}`
                : `Xác nhận thanh toán ${money(amount)}`}
            </button>
          )}
        </div>
      }
    >
      {isVietQR ? (
        <div className="vnp-sim-body">
          <div className="vnp-sim-summary">
            <div className="vnp-sim-brand">
              <span className="font-black text-base tracking-tight text-[#005baa]">Viet</span>
              <span className="font-black text-base tracking-tight text-[#e11d48]">QR</span>
              <span className="vnp-sim-env-tag">{isPayOSLive ? 'AUTO WEBHOOK' : 'DYNAMIC QR'}</span>
            </div>
            <div className="vnp-sim-amount-box">
              <span className="vnp-sim-amount-label">Số tiền cần thanh toán</span>
              <strong className="vnp-sim-amount-value">{money(amount)}</strong>
            </div>
          </div>

          <div className="vietqr-split-card">
            <div className="vietqr-qr-box">
              {isPayOSLive && vietqr?.qrString ? (
                <div className="vietqr-svg-fallback">
                  <QrCodeSvg value={vietqr.qrString} size={184} />
                </div>
              ) : transferQrUrl && !qrImgFailed ? (
                <img
                  src={transferQrUrl}
                  alt={`Mã VietQR đơn ${orderCode}`}
                  className="vietqr-qr-img"
                  onError={() => setQrImgFailed(true)}
                />
              ) : (
                <div className="vietqr-svg-fallback">
                  <QrCodeSvg value={fallbackQrValue} size={184} />
                </div>
              )}
              <span className="vietqr-qr-caption">
                {isPayOSLive
                  ? 'Hệ thống tự động kiểm tra mỗi 3 giây và chuyển màn hình vé ngay khi nhận được tiền.'
                  : 'Quét bằng app Ngân hàng hoặc MoMo/ZaloPay'}
              </span>
            </div>

            <div className="vietqr-fields-list">
              <div className="vietqr-field-row">
                <span className="vietqr-field-label">Ngân hàng thụ hưởng</span>
                <span className="vietqr-field-val">{transferBankName}</span>
              </div>

              <div className="vietqr-field-row">
                <span className="vietqr-field-label">Số tài khoản</span>
                <div className="vietqr-copy-wrap">
                  <strong className="vietqr-field-mono">{transferAccountNo}</strong>
                  <button
                    type="button"
                    className="btn-copy-code"
                    onClick={() => handleCopy('acc', transferAccountNo)}
                    title="Sao chép số tài khoản"
                  >
                    <Icon name={copiedField === 'acc' ? 'check' : 'copy'} size="xs" ariaHidden />
                  </button>
                </div>
              </div>

              <div className="vietqr-field-row">
                <span className="vietqr-field-label">Chủ tài khoản</span>
                <span className="vietqr-field-val">{transferAccountName}</span>
              </div>

              <div className="vietqr-field-row">
                <span className="vietqr-field-label">Số tiền</span>
                <div className="vietqr-copy-wrap">
                  <strong className="vietqr-field-mono text-primary">{money(amount)}</strong>
                  <button
                    type="button"
                    className="btn-copy-code"
                    onClick={() => handleCopy('amt', Math.round(Number(amount || 0)))}
                    title="Sao chép số tiền"
                  >
                    <Icon name={copiedField === 'amt' ? 'check' : 'copy'} size="xs" ariaHidden />
                  </button>
                </div>
              </div>

              <div className="vietqr-field-row">
                <span className="vietqr-field-label">Nội dung chuyển khoản</span>
                <div className="vietqr-copy-wrap">
                  <strong className="vietqr-field-mono text-primary">{transferAddInfo}</strong>
                  <button
                    type="button"
                    className="btn-copy-code"
                    onClick={() => handleCopy('info', transferAddInfo)}
                    title="Sao chép nội dung"
                  >
                    <Icon name={copiedField === 'info' ? 'check' : 'copy'} size="xs" ariaHidden />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {paymentUrl && isPayOSLive && (
            <div className="vnp-sim-external-link">
              <a href={paymentUrl} target="_blank" rel="noopener noreferrer">
                Mở trang thanh toán PayOS trực tiếp →
              </a>
            </div>
          )}
        </div>
      ) : (
        <div className="vnp-sim-body">
          <div className="vnp-sim-summary">
            <div className="vnp-sim-brand">
              <span className="vnp-brand-vn">VN</span>
              <span className="vnp-brand-pay">PAY</span>
              <span className="vnp-sim-env-tag">SANDBOX</span>
            </div>
            <div className="vnp-sim-amount-box">
              <span className="vnp-sim-amount-label">Số tiền thanh toán</span>
              <strong className="vnp-sim-amount-value">{money(amount)}</strong>
            </div>
          </div>

          <div className="vnp-sim-methods">
            <div className="vnp-sim-section-label">Chọn phương thức mô phỏng</div>
            {DEMO_BANKS.map((bank) => {
              const active = selectedMethod === bank.code;
              return (
                <label key={bank.code} className={`vnp-sim-method-item ${active ? 'is-active' : ''}`}>
                  <input
                    type="radio"
                    name="vnpSimBank"
                    value={bank.code}
                    checked={active}
                    onChange={() => setSelectedMethod(bank.code)}
                    disabled={submitting}
                  />
                  <div className="vnp-sim-method-copy">
                    <span className="vnp-sim-method-title">{bank.label}</span>
                    <span className="vnp-sim-method-hint">{bank.hint}</span>
                  </div>
                </label>
              );
            })}
          </div>

          {activeBank && (
            <div className="vnp-sim-test-card">
              <span className="vnp-sim-test-badge">Kênh đang chọn: {activeBank.code}</span>
              <code>{activeBank.hint}</code>
            </div>
          )}

          {paymentUrl && (
            <div className="vnp-sim-external-link">
              <a href={paymentUrl} target="_blank" rel="noopener noreferrer">
                Mở URL cổng VNPay Sandbox chính thức →
              </a>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
};

export default PaymentGatewayModal;
