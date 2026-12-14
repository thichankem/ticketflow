import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { usePaymentGatewayFlow } from '../hooks/usePaymentGatewayFlow';
import { money, isValidVnPhone, upsertLocalOrder } from '../utils/display';
import { VectorSpinner } from '../components/ui/VectorAnimation';
import { EmptyStateIllustration } from '../components/ui/EmptyStateIllustration';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { PaymentGatewayModal } from '../components/common/PaymentGatewayModal';
import { CheckoutPendingView } from '../components/checkout/CheckoutPendingView';
import { CheckoutSuccessView } from '../components/checkout/CheckoutSuccessView';
import { CheckoutSummarySidebar } from '../components/checkout/CheckoutSummarySidebar';

const PAYMENT_OPTIONS = [
  { value: 'VIETQR', title: 'Chuyển khoản VietQR 24/7' },
  { value: 'VNPAY', title: 'Cổng thanh toán VNPay' },
];

const formatTimer = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export const CheckoutPage = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const toast = useToast();
  const {
    selectedTickets,
    activeOrder,
    remainingSeconds,
    total,
    discountAmount,
    promoCode,
    subtotal,
    finalizeCheckout,
    cancelActiveOrder,
    initiatePayment,
    clearBooking,
    guestToken,
  } = useBooking();

  const [buyerName, setBuyerName] = useState(user?.name || '');
  const [buyerEmail, setBuyerEmail] = useState(user?.email || '');
  const [buyerPhone, setBuyerPhone] = useState(user?.phone || '');
  const [phoneError, setPhoneError] = useState(null);
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState(total === 0 ? 'FREE' : 'VIETQR');
  const [submitting, setSubmitting] = useState(false);
  const processing = submitting;
  const [error, setError] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);

  const gateway = usePaymentGatewayFlow({
    user,
    activeOrder,
    guestToken,
    paymentMethod,
    initiatePayment,
    clearBooking,
    toast,
    onError: setError,
  });

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate('/login?redirect=%2Fcheckout', { replace: true });
    } else if (user.role === 'ORGANIZER') {
      navigate('/organizer', {
        replace: true,
        state: { notice: 'Tài khoản Ban tổ chức không có quyền đặt vé như khách.' },
      });
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      if (user.name && !buyerName) setBuyerName(user.name);
      if (user.email && !buyerEmail) setBuyerEmail(user.email);
      if (user.phone && !buyerPhone) setBuyerPhone(user.phone);
    }
  }, [user]);

  useEffect(() => {
    if (total === 0) setPaymentMethod('FREE');
    else if (paymentMethod === 'FREE') setPaymentMethod('VIETQR');
  }, [total]);

  const validatePhone = (val) => {
    const cleaned = (val || '').trim().replace(/[\s.-]+/g, '');
    if (!cleaned) {
      setPhoneError('Vui lòng nhập số điện thoại nhận vé.');
      return false;
    }
    if (!isValidVnPhone(cleaned)) {
      setPhoneError('Số điện thoại không hợp lệ. Vui lòng nhập số di động Việt Nam (ví dụ: 0912345678 hoặc +84912345678).');
      return false;
    }
    setPhoneError(null);
    return true;
  };

  const ticketSlots = useMemo(() => {
    const list = [];
    selectedTickets.forEach((item) => {
      const tierId = item.tier.id;
      for (let i = 0; i < item.quantity; i++) {
        list.push({
          slot_id: `${tierId}_${i}`,
          unit_index: i,
          ticket_tier_id: tierId,
          tier_name: item.tier.name || item.tier.title || 'Vé tiêu chuẩn',
          price: item.tier.price,
        });
      }
    });
    return list;
  }, [selectedTickets]);

  const totalHoldSeconds = 15 * 60;
  const progressPercent = Math.min(100, Math.max(0, (remainingSeconds / totalHoldSeconds) * 100));

  const handleSubmitCheckout = async (e) => {
    e.preventDefault();
    if (submitting || processing) return;

    if (!buyerName?.trim() || !buyerEmail?.trim()) {
      setError('Vui lòng cung cấp họ tên và email của người mua vé.');
      return;
    }

    setPhoneTouched(true);
    if (!validatePhone(buyerPhone)) {
      setError('Vui lòng kiểm tra lại số điện thoại người mua vé.');
      return;
    }

    if (!activeOrder?.id) {
      setError('Không tìm thấy phiên giữ vé hợp lệ. Vui lòng quay lại chọn vé.');
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      const attendees = ticketSlots.map((slot) => ({
        name: buyerName.trim(),
        email: buyerEmail.trim(),
        ticket_tier_id: slot.ticket_tier_id,
      }));

      const res = await finalizeCheckout(
        activeOrder.id,
        { name: buyerName, email: buyerEmail, phone: buyerPhone },
        attendees,
        paymentMethod
      );

      const sessionToken = res.session_token || res.order?.session_token || guestToken || null;
      let paymentUrl = null;
      let vietqrData = null;
      let emailConfigured = Boolean(res?.email_configured);
      let gatewayMode = paymentMethod === 'VIETQR' ? 'VIETQR_SIMULATOR' : 'LOCAL_GATEWAY_SIMULATOR';

      const isPending = res.status === 'PENDING_PAYMENT' || res.order?.status === 'PENDING_PAYMENT' || (total > 0 && paymentMethod !== 'FREE');
      if (isPending && paymentMethod !== 'FREE') {
        try {
          const payRes = await initiatePayment(activeOrder.id, paymentMethod);
          if (payRes?.payment_url) paymentUrl = payRes.payment_url;
          if (payRes?.gateway_mode) gatewayMode = payRes.gateway_mode;
          if (payRes?.vietqr) vietqrData = payRes.vietqr;
          if (payRes?.email_configured !== undefined) emailConfigured = Boolean(payRes.email_configured);
        } catch (payErr) {
          console.warn('[CheckoutPage] initiatePayment error:', payErr.message);
        }
      }

      if (user?.id) {
        const orderStatus = res.order?.status === 'COMPLETED' ? 'PAID' : (res.status || res.order?.status || (isPending ? 'PENDING_PAYMENT' : 'PAID'));
        upsertLocalOrder(user.id, {
          id: activeOrder.id,
          user_id: user.id,
          orderShortId: res.orderShortId || res.order?.orderShortId || `TF-ORD-${activeOrder.id}`,
          event_id: activeOrder.event_id || activeOrder.eventId,
          event_title: activeOrder.event_title || activeOrder.title || 'Sự kiện Ticketflow',
          event_location: activeOrder.event_location || activeOrder.location || '',
          event_date: activeOrder.event_date || activeOrder.starts_at || null,
          subtotal: activeOrder.subtotal || total,
          discount: activeOrder.discount || 0,
          total,
          attendees: res.attendees || attendees,
          paymentMethod: paymentMethod || 'VNPAY',
          payment_method: paymentMethod || 'VNPAY',
          created_at: new Date().toISOString(),
          status: orderStatus,
          session_token: sessionToken,
          order: res.order || { id: activeOrder.id, orderShortId: res.orderShortId || `TF-ORD-${activeOrder.id}`, total },
        });
      }

      gateway.setCompletedResult({
        ...res,
        payment_url: paymentUrl,
        vietqr: vietqrData,
        gateway_mode: gatewayMode,
        email_configured: emailConfigured,
        session_token: sessionToken,
        attendees: res.attendees || attendees,
        paymentMethod,
        isPendingPayment: isPending,
      });

      if (!isPending || paymentMethod === 'FREE' || res.status === 'COMPLETED') {
        clearBooking?.();
        toast.success('Đặt vé thành công! Vé điện tử đã được phát hành.', 'Đặt vé thành công');
      } else if (gatewayMode === 'LOCAL_GATEWAY_SIMULATOR' || gatewayMode === 'VIETQR_SIMULATOR' || gatewayMode === 'PAYOS_LIVE') {
        if (gatewayMode === 'PAYOS_LIVE') gateway.setIsAwaitingGateway(true);
        gateway.setGatewayModalOpen(true);
      } else {
        toast.info('Đơn hàng đã được khởi tạo. Vui lòng hoàn tất thanh toán trực tuyến.', 'Khởi tạo thanh toán');
      }
    } catch (err) {
      const errMsg = err.message || 'Thanh toán trực tuyến thất bại. Vui lòng kiểm tra lại thông tin.';
      setError(errMsg);
      toast.error(errMsg, 'Lỗi thanh toán');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmCancel = async () => {
    setShowCancelModal(false);
    await cancelActiveOrder();
    toast.info('Đã hủy phiên đặt vé.', 'Hủy giữ chỗ');
    navigate('/');
  };

  if (gateway.paymentCancelledInfo) {
    const cancelled = gateway.paymentCancelledInfo;
    return (
      <section className="card empty-state empty-state-card text-center p-lg">
        <EmptyStateIllustration type="empty-tickets" size={110} />
        <h1>Giao dịch thanh toán chưa hoàn tất</h1>
        <p className="muted">
          {cancelled.message} (Mã đơn: <strong className="font-mono">{cancelled.orderCode}</strong>)
        </p>
        <div className="receipt-actions mt-md">
          {cancelled.eventId ? (
            <Link to={`/events/${cancelled.eventId}`} className="btn btn-primary">Quay lại chọn vé sự kiện</Link>
          ) : (
            <Link to="/events" className="btn btn-primary">Khám phá sự kiện</Link>
          )}
          <Link to="/my-tickets" className="btn btn-secondary">Xem lịch sử đơn hàng</Link>
        </div>
      </section>
    );
  }

  if (gateway.completedResult) {
    const { order, attendees } = gateway.completedResult;
    const orderCode = order?.orderShortId || `TF-ORD-${order?.id || Date.now().toString().slice(-6)}`;
    const eventTitle = order?.event_title || activeOrder?.event_title || activeOrder?.title || 'Sự kiện Ticketflow';
    const eventLocation = order?.event_location || activeOrder?.event_location || activeOrder?.location;
    const eventDate = order?.event_date || activeOrder?.event_date || activeOrder?.starts_at;
    const finalTotal = order?.total_gross || order?.total || total || 0;

    return (
      <section className="checkout-success-view">
        <div className="receipt-container">
          {gateway.completedResult.isPendingPayment ? (
            <CheckoutPendingView
              order={order}
              orderCode={orderCode}
              eventTitle={eventTitle}
              eventDate={eventDate}
              eventLocation={eventLocation}
              buyerName={buyerName}
              buyerEmail={buyerEmail}
              finalTotal={finalTotal}
              pendingTimer={gateway.pendingTimer}
              formatTimer={formatTimer}
              completedResult={gateway.completedResult}
              paymentMethod={paymentMethod}
              isAwaitingGateway={gateway.isAwaitingGateway}
              isAutoConfirming={gateway.isAutoConfirming}
              onOpenGateway={gateway.handleOpenGateway}
              onCheckStatus={gateway.checkLiveGatewayStatus}
            />
          ) : (
            <CheckoutSuccessView
              orderCode={orderCode}
              eventTitle={eventTitle}
              attendees={attendees}
            />
          )}
        </div>

        <PaymentGatewayModal
          isOpen={gateway.gatewayModalOpen}
          onClose={() => gateway.setGatewayModalOpen(false)}
          orderCode={orderCode}
          amount={finalTotal}
          eventTitle={eventTitle}
          paymentMethod={gateway.completedResult?.paymentMethod || paymentMethod}
          gatewayMode={gateway.completedResult?.gateway_mode}
          vietqr={gateway.completedResult?.vietqr}
          paymentUrl={gateway.completedResult?.payment_url}
          submitting={gateway.isAutoConfirming}
          onConfirmSuccess={(bankCode) => gateway.confirmOrderPayment(order?.id, { status: 'SUCCESS', bankCode })}
          onConfirmFailure={(bankCode) => gateway.confirmOrderPayment(order?.id, { status: 'FAILED', bankCode })}
          onCheckStatus={() => gateway.checkLiveGatewayStatus(order?.id, true)}
        />
      </section>
    );
  }

  if (authLoading) {
    return (
      <div className="card loading-state tf-loading-center">
        <VectorSpinner size={36} />
      </div>
    );
  }

  if (!activeOrder && selectedTickets.length === 0) {
    return (
      <section className="card empty-state empty-state-card text-center p-lg">
        <EmptyStateIllustration type="empty-tickets" size={120} />
        <h1>{t('checkout.empty_title', 'Chưa chọn vé thanh toán')}</h1>
        <p className="muted">{t('checkout.empty_desc', 'Bạn chưa chọn vé hoặc phiên đặt vé đã hết hạn.')}</p>
        <Link to="/" className="btn btn-primary mt-sm">{t('checkout.empty_btn', 'Khám phá sự kiện')}</Link>
      </section>
    );
  }

  return (
    <section className="checkout-layout">
      {remainingSeconds > 0 && (
        <div className={`hold-timer-card ${remainingSeconds < 180 ? 'timer-urgent' : ''}`}>
          <div className="timer-header-flex">
            <div className="timer-status">
              <span className="pulse-indicator" />
              <div>
                <strong>Thời gian thanh toán còn lại: <span className="clock-digits">{formatTimer(remainingSeconds)}</span></strong>
              </div>
            </div>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowCancelModal(true)}>
              {t('checkout.cancel_hold', 'Hủy giữ chỗ')}
            </button>
          </div>
          <div className="timer-progress-track">
            <progress
              className={`timer-progress-bar ${remainingSeconds < 180 ? 'progress-red' : remainingSeconds < 360 ? 'progress-amber' : 'progress-green'}`}
              value={progressPercent}
              max={100}
              aria-label="Thời gian thanh toán còn lại"
            />
          </div>
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      <div className="checkout-split">
        <form onSubmit={handleSubmitCheckout} className="card checkout-main-form">
          <h1 className="panel-title">{t('checkout.title', 'Thông tin đặt vé')}</h1>

          <fieldset className="form-fieldset">
            <legend className="fieldset-legend">{t('checkout.step_buyer', '1. Thông tin người đặt vé')}</legend>
            <div className="form-row-2">
              <div className="form-group">
                <label htmlFor="buyerName">{t('checkout.buyer_name', 'Họ và tên *')}</label>
                <input
                  id="buyerName"
                  type="text"
                  className="input"
                  required
                  autoComplete="name"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Văn A"
                />
              </div>

              <div className="form-group">
                <label htmlFor="buyerEmail">{t('checkout.buyer_email', 'Email nhận vé *')}</label>
                <input
                  id="buyerEmail"
                  type="email"
                  className="input"
                  required
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="nguyenvana@gmail.com"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="buyerPhone">{t('checkout.buyer_phone', 'Số điện thoại *')}</label>
              <input
                id="buyerPhone"
                type="tel"
                className={`input ${phoneError ? 'input-error' : ''}`}
                required
                autoComplete="tel"
                aria-invalid={!!phoneError}
                aria-describedby={phoneError ? 'buyer-phone-error' : undefined}
                value={buyerPhone}
                onChange={(e) => {
                  setBuyerPhone(e.target.value);
                  if (phoneTouched) validatePhone(e.target.value);
                }}
                onBlur={() => {
                  setPhoneTouched(true);
                  validatePhone(buyerPhone);
                }}
                placeholder="0912 345 678"
              />
              {phoneError && (
                <span id="buyer-phone-error" className="form-error text-danger d-block mt-xs text-sm">
                  {phoneError}
                </span>
              )}
            </div>
          </fieldset>

          <fieldset className="form-fieldset">
            <legend className="fieldset-legend">2. Phương thức thanh toán</legend>

            {total === 0 ? (
              <div className="alert alert-success">
                {t('checkout.free_alert', 'Đơn hàng của bạn có tổng trị giá 0 đ (Vé miễn phí). Bạn sẽ nhận vé ngay lập tức mà không cần thanh toán!')}
              </div>
            ) : (
              <div className="payment-options-grid">
                {PAYMENT_OPTIONS.map((opt) => (
                  <label key={opt.value} className={`payment-method-card ${paymentMethod === opt.value ? 'selected' : ''}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={opt.value}
                      checked={paymentMethod === opt.value}
                      onChange={() => setPaymentMethod(opt.value)}
                    />
                    <div className="payment-method-body">
                      <div className="payment-title font-bold flex items-center gap-2">
                        <span>{opt.title}</span>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </fieldset>

          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={submitting || processing}>
            {submitting || processing ? (
              <span className="flex items-center justify-center gap-2">
                <span className="spinner spinner-sm" aria-hidden="true" />
                <span>{t('checkout.submit_processing', 'Đang xử lý thanh toán...')}</span>
              </span>
            ) : total === 0 ? (
              t('checkout.submit_free', 'Xác nhận đăng ký vé miễn phí')
            ) : (
              `${t('checkout.submit_pay', 'Thanh toán')} (${money(total)})`
            )}
          </button>
        </form>

        <CheckoutSummarySidebar
          activeOrder={activeOrder}
          selectedTickets={selectedTickets}
          ticketCount={ticketSlots.length}
          subtotal={subtotal}
          discountAmount={discountAmount}
          promoCode={promoCode}
          total={total}
        />
      </div>

      <ConfirmModal
        isOpen={showCancelModal}
        onConfirm={handleConfirmCancel}
        onClose={() => setShowCancelModal(false)}
        title={t('checkout.cancel_modal_title', 'Hủy Giữ Chỗ')}
        message={t('checkout.cancel_modal_msg', 'Bạn có chắc chắn muốn hủy phiên giữ chỗ và nhả lại vé cho khách khác? Toàn bộ số vé đang giữ sẽ được hoàn trả lại hệ thống.')}
        confirmText={t('checkout.confirm_cancel', 'Đồng ý hủy')}
        cancelText={t('checkout.keep_holding', 'Tiếp tục giữ vé')}
        isDanger
      />
    </section>
  );
};

export default CheckoutPage;
