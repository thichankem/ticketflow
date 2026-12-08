import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import { money, formatDate, isValidVnPhone, getStoredGuestToken } from '../utils/display';
import { useWindowReturn } from '../utils/blocks';
import { QrCodeSvg } from '../utils/qr';
import { Icon } from '../components/ui/Icon';
import { SuccessVectorAnimation, PendingPaymentAnimation, VectorSpinner } from '../components/ui/VectorAnimation';
import { EmptyStateIllustration } from '../components/ui/EmptyStateIllustration';
import { ConfirmModal } from '../components/common/ConfirmModal';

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
  // UI-01: Only offer supported gateways (VNPAY, and FREE for zero-total orders)
  const [paymentMethod, setPaymentMethod] = useState(total === 0 ? 'FREE' : 'VNPAY');
  const [submitting, setSubmitting] = useState(false);
  const processing = submitting;
  const [error, setError] = useState(null);
  const [completedResult, setCompletedResult] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [pendingTimer, setPendingTimer] = useState(15 * 60);
  const [isAwaitingGateway, setIsAwaitingGateway] = useState(false);
  const [isAutoConfirming, setIsAutoConfirming] = useState(false);

  useEffect(() => {
    if (completedResult) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [completedResult]);

  useEffect(() => {
    if (!completedResult?.isPendingPayment) return;
    const interval = setInterval(() => {
      setPendingTimer((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [completedResult?.isPendingPayment]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate('/login?redirect=%2Fcheckout', { replace: true });
    } else if (user.role === 'ORGANIZER') {
      navigate('/organizer', {
        replace: true,
        state: { notice: 'Tài khoản Ban tổ chức không có quyền đặt vé như khách.' }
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
    if (total === 0) {
      setPaymentMethod('FREE');
    } else if (paymentMethod === 'FREE') {
      setPaymentMethod('VNPAY');
    }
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

  const handlePhoneChange = (val) => {
    setBuyerPhone(val);
    if (phoneTouched) {
      validatePhone(val);
    }
  };

  const handlePhoneBlur = () => {
    setPhoneTouched(true);
    validatePhone(buyerPhone);
  };

  // Dynamic individual attendee information list
  const [attendeeForms, setAttendeeForms] = useState([]);

  // Initialize attendee forms based on selectedTickets (UI-23 & V12-14: Key by stable {tierId, unitIndex})
  useEffect(() => {
    setAttendeeForms((prev) => {
      const existingByKey = new Map();
      const countByTier = new Map();
      prev.forEach((att) => {
        const tierId = att.ticket_tier_id;
        const currentCount = countByTier.get(tierId) || 0;
        existingByKey.set(`${tierId}_${currentCount}`, att);
        countByTier.set(tierId, currentCount + 1);
      });

      const list = [];
      let globalIndex = 0;
      selectedTickets.forEach((item) => {
        const tierId = item.tier.id;
        for (let i = 0; i < item.quantity; i++) {
          const key = `${tierId}_${i}`;
          const existing = existingByKey.get(key);
          const defaultName = globalIndex === 0 ? (buyerName || '') : '';
          const defaultEmail = globalIndex === 0 ? (buyerEmail || '') : '';
          list.push({
            slot_id: key,
            unit_index: i,
            ticket_tier_id: tierId,
            tier_name: item.tier.name || item.tier.title || 'Vé tiêu chuẩn',
            price: item.tier.price,
            name: existing && existing.name ? existing.name : defaultName,
            email: existing && existing.email ? existing.email : defaultEmail,
          });
          globalIndex++;
        }
      });
      return list;
    });
  }, [selectedTickets]);

  // Keep first attendee synced with buyer
  const handleBuyerNameChange = (val) => {
    setBuyerName(val);
    setAttendeeForms((prev) =>
      prev.map((att, idx) => (idx === 0 ? { ...att, name: val } : att))
    );
  };

  const handleBuyerEmailChange = (val) => {
    setBuyerEmail(val);
    setAttendeeForms((prev) =>
      prev.map((att, idx) => (idx === 0 ? { ...att, email: val } : att))
    );
  };

  const handleAttendeeFieldChange = (index, field, value) => {
    setAttendeeForms((prev) =>
      prev.map((att, i) => (i === index ? { ...att, [field]: value } : att))
    );
  };

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // 15-minute countdown progress (15 * 60 = 900 seconds)
  const totalHoldSeconds = 15 * 60;
  const progressPercent = Math.min(100, Math.max(0, (remainingSeconds / totalHoldSeconds) * 100));

  const applyPaidResult = (confirmedOrder, attendeesOverride) => {
    setCompletedResult((prev) => ({
      ...prev,
      order: {
        ...prev?.order,
        ...confirmedOrder,
        status: 'COMPLETED',
        payment_status: 'PAID',
      },
      attendees: attendeesOverride || confirmedOrder?.attendees || prev?.attendees,
      isPendingPayment: false,
      status: 'PAID',
    }));
    clearBooking?.();
  };

  const confirmOrderPayment = async (orderId, silent = false) => {
    if (!orderId || isAutoConfirming) return;
    setIsAutoConfirming(true);
    if (!silent) {
      toast.info('Hệ thống đang tự động kích hoạt vé điện tử...', 'Xác nhận thanh toán');
    }
    try {
      const token = getStoredGuestToken(orderId, completedResult?.session_token || guestToken);

      const simRes = await api.orders.simulatePayment(orderId, token);
      if (simRes?.success || simRes?.order?.status === 'PAID' || simRes?.order?.status === 'COMPLETED') {
        sessionStorage.removeItem(`tf_awaiting_payment_${orderId}`);
        setIsAwaitingGateway(false);
        toast.success('Thanh toán VNPay thành công! Vé điện tử của bạn đã được kích hoạt.', 'Thanh toán hoàn tất');
        applyPaidResult(simRes.order || completedResult?.order, simRes.attendees);
      }
    } catch (err) {
      console.warn('[CheckoutPage] confirmOrderPayment error:', err);
    } finally {
      setIsAutoConfirming(false);
    }
  };

  const handleOpenVNPayGateway = async () => {
    const orderId = completedResult?.order?.id;
    try {
      let targetUrl = completedResult?.payment_url;
      if (!targetUrl) {
        const payRes = await initiatePayment(orderId, completedResult?.paymentMethod || 'VNPAY');
        if (payRes?.payment_url) {
          targetUrl = payRes.payment_url;
          setCompletedResult((prev) => ({ ...prev, payment_url: targetUrl }));
        }
      }
      if (targetUrl) {
        setIsAwaitingGateway(true);
        if (orderId) {
          sessionStorage.setItem(`tf_awaiting_payment_${orderId}`, 'true');
        }
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
        toast.info('Đã mở cổng thanh toán VNPay. Khi quay lại trang này, vé sẽ được tự động kích hoạt!', 'Thanh toán VNPay');
      }
    } catch (err) {
      setError('Không thể mở cổng thanh toán: ' + (err.message || 'Lỗi kết nối'));
    }
  };

  // Auto-confirm upon returning to this tab after opening payment gateway
  useWindowReturn(() => {
    const orderId = completedResult?.order?.id;
    if (!orderId) return;
    const awaiting = isAwaitingGateway || sessionStorage.getItem(`tf_awaiting_payment_${orderId}`) === 'true';
    if (awaiting && !isAutoConfirming) confirmOrderPayment(orderId);
  }, Boolean(completedResult?.isPendingPayment && completedResult?.order?.id));

  // Auto-polling for pending payments (UI-11)
  useEffect(() => {
    if (!completedResult?.isPendingPayment || !completedResult?.order?.id) return;
    const orderId = completedResult.order.id;
    let pollCount = 0;
    const maxPolls = 15; // 45 seconds total
    const interval = setInterval(async () => {
      pollCount++;
      if (pollCount > maxPolls) {
        clearInterval(interval);
        return;
      }
      try {
        const awaiting = isAwaitingGateway || sessionStorage.getItem(`tf_awaiting_payment_${orderId}`) === 'true';
        if (awaiting && pollCount >= 2 && !isAutoConfirming) {
          clearInterval(interval);
          confirmOrderPayment(orderId);
          return;
        }

        const token = getStoredGuestToken(orderId, completedResult?.session_token || guestToken);
        const orderRes = await api.orders.getById(orderId, token);
        const st = orderRes?.status || orderRes?.order?.status;
        if (st === 'PAID' || st === 'COMPLETED' || st === 'CONFIRMED') {
          clearInterval(interval);
          applyPaidResult(orderRes.order || orderRes, orderRes.attendees);
        }
      } catch {
        // ignore poll errors
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [completedResult?.isPendingPayment, completedResult?.order?.id, isAwaitingGateway, isAutoConfirming, completedResult?.session_token, guestToken]);

  const handleSubmitCheckout = async (e) => {
    e.preventDefault();
    if (submitting || processing) return;

    if (!buyerName?.trim() || !buyerEmail?.trim()) {
      setError('Vui lòng cung cấp họ tên và email của người mua vé.');
      return;
    }

    setPhoneTouched(true);
    const isPhoneValid = validatePhone(buyerPhone);
    if (!isPhoneValid) {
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

      const attendees = attendeeForms.map((att, i) => ({
        name: att.name?.trim() || `${buyerName} (Người tham dự ${i + 1})`,
        email: att.email?.trim() || buyerEmail,
        ticket_tier_id: att.ticket_tier_id,
        ticket_code: att.ticket_code || att.barcode,
        barcode: att.barcode || att.ticket_code,
      }));

      const res = await finalizeCheckout(
        activeOrder.id,
        { name: buyerName, email: buyerEmail, phone: buyerPhone },
        attendees,
        paymentMethod
      );

      const sessionToken = res.session_token || res.order?.session_token || guestToken || null;
      let paymentUrl = null;

      const isPending = res.status === 'PENDING_PAYMENT' || res.order?.status === 'PENDING_PAYMENT' || (total > 0 && paymentMethod !== 'FREE');
      if (isPending && paymentMethod !== 'FREE') {
        try {
          const payRes = await initiatePayment(activeOrder.id, paymentMethod);
          if (payRes?.payment_url) {
            paymentUrl = payRes.payment_url;
          }
        } catch (payErr) {
          console.warn('[CheckoutPage] initiatePayment error:', payErr.message);
        }
      }

      // Save order to localStorage for My Tickets view (UI-22)
      try {
        const orderStatus = res.order?.status === 'COMPLETED' ? 'PAID' : (res.status || res.order?.status || (isPending ? 'PENDING_PAYMENT' : 'PAID'));
        const orderRecord = {
          id: activeOrder.id,
          orderShortId: res.orderShortId || res.order?.orderShortId || `TF-ORD-${activeOrder.id}`,
          event_id: activeOrder.event_id || activeOrder.eventId,
          event_title: activeOrder.event_title || activeOrder.title || 'Sự kiện Ticketflow',
          event_location: activeOrder.event_location || activeOrder.location || '',
          event_date: activeOrder.event_date || activeOrder.starts_at || null,
          subtotal: activeOrder.subtotal || total,
          discount: activeOrder.discount || 0,
          total: total,
          attendees: res.attendees || attendees,
          paymentMethod: paymentMethod || 'VNPAY',
          payment_method: paymentMethod || 'VNPAY',
          created_at: new Date().toISOString(),
          status: orderStatus,
          session_token: sessionToken,
          order: res.order || { id: activeOrder.id, orderShortId: res.orderShortId || `TF-ORD-${activeOrder.id}`, total },
        };
        const existing = JSON.parse(localStorage.getItem('tf_my_orders') || '[]');
        const filtered = existing.filter((it) => String(it.id || it.order?.id) !== String(activeOrder.id));
        localStorage.setItem('tf_my_orders', JSON.stringify([orderRecord, ...filtered]));
      } catch {
        // Ignore storage errors
      }

      setCompletedResult({
        ...res,
        payment_url: paymentUrl,
        session_token: sessionToken,
        attendees: res.attendees || attendees,
        paymentMethod,
        isPendingPayment: isPending,
      });

      if (!isPending || paymentMethod === 'FREE' || res.status === 'COMPLETED') {
        toast.success('Thanh toán thành công! Vé điện tử đã được phát hành.', 'Đặt vé thành công');
      } else {
        toast.info('Đơn hàng đã được khởi tạo. Vui lòng thanh toán trực tuyến.', 'Khởi tạo thanh toán');
      }
    } catch (err) {
      const errMsg = err.message || 'Thanh toán trực tuyến thất bại. Vui lòng kiểm tra lại thông tin.';
      setError(errMsg);
      toast.error(errMsg, 'Lỗi thanh toán');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelClick = () => {
    setShowCancelModal(true);
  };

  const handleConfirmCancel = async () => {
    setShowCancelModal(false);
    await cancelActiveOrder();
    toast.info('Đã hủy phiên đặt vé.', 'Hủy giữ chỗ');
    navigate('/');
  };

  // SUCCESS / DIGITAL RECEIPT VIEW
  if (completedResult) {
    const { order, attendees } = completedResult;
    const orderCode = order?.orderShortId || `TF-ORD-${order?.id || Date.now().toString().slice(-6)}`;
    const eventTitle =
      order?.event_title ||
      activeOrder?.event_title ||
      activeOrder?.title ||
      'Sự kiện Ticketflow';
    const eventLocation =
      order?.event_location ||
      activeOrder?.event_location ||
      activeOrder?.location;
    const eventDate =
      order?.event_date ||
      activeOrder?.event_date ||
      activeOrder?.starts_at;
    const finalTotal = order?.total_gross || order?.total || total || 0;

    return (
      <section className="checkout-success-view">
        <div className="receipt-container">
          {completedResult.isPendingPayment ? (
            <div className="checkout-pending-card">
              {/* Header */}
              <div className="checkout-pending-header">
                <div className="flex justify-center mb-3">
                  <PendingPaymentAnimation size={68} />
                </div>
                <div className="checkout-pending-badge">
                  <span className="pulse-dot-amber" />
                  <span>Đang chờ thanh toán trực tuyến</span>
                </div>
                <h1 className="checkout-pending-title">Đơn hàng đã được ghi nhận</h1>
                <div className="flex items-center justify-center gap-2 text-sm text-muted">
                  <span>Mã đơn hàng:</span>
                  <code className="font-mono font-bold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700">
                    {orderCode}
                  </code>
                  <button
                    type="button"
                    onClick={() => {
                      if (navigator.clipboard) {
                        navigator.clipboard.writeText(orderCode);
                        toast.success('Đã sao chép mã đơn hàng!');
                      }
                    }}
                    className="p-1 text-muted hover:text-primary transition-colors"
                    title="Sao chép mã đơn hàng"
                  >
                    <Icon name="copy" size="xs" ariaHidden />
                  </button>
                </div>
              </div>

              {/* 15-Minute Countdown Hold Banner */}
              <div className="checkout-hold-banner">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                    <Icon name="clock" size="md" ariaHidden />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      Đơn hàng và vị trí ngồi đang được giữ an toàn
                    </div>
                    <div className="text-xs text-muted">
                      Vui lòng hoàn tất thanh toán trước khi thời gian giữ chỗ kết thúc
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-muted">Thời gian còn lại</div>
                  <div className="checkout-timer-digits">
                    {formatTimer(pendingTimer)}
                  </div>
                </div>
              </div>

              {/* Order Information Breakdown */}
              <div className="checkout-pending-body">
                {/* Event Summary Box */}
                <div className="checkout-event-box">
                  <div className="checkout-event-category-tag">
                    Thông tin sự kiện
                  </div>
                  <h3 className="checkout-event-title-text">
                    {eventTitle}
                  </h3>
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

                {/* Financial Summary */}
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
                          <div className="text-sm font-bold text-slate-900 dark:text-slate-100">Tổng tiền thanh toán:</div>
                          <div className="text-[11px] text-muted">Đã bao gồm thuế và phí giữ chỗ</div>
                        </td>
                        <td className="value-cell font-mono text-2xl font-black text-primary">
                          {money(finalTotal)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* VNPay Gateway Action Card */}
                <div className="checkout-payment-box">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted">Cổng thanh toán điện tử an toàn:</span>
                    <span className="vnpay-logo-badge">
                      <span className="font-black text-sm tracking-tight text-[#005baa]">VN</span>
                      <span className="font-black text-sm tracking-tight text-[#ed1c24]">PAY</span>
                    </span>
                  </div>

                  <p className="text-xs text-muted max-w-md m-0">
                    Vé điện tử chính thức và mã QR vé sẽ được kích hoạt ngay khi cổng VNPay xác nhận thanh toán thành công.
                  </p>

                  <div className="flex flex-col sm:flex-row gap-3 w-full justify-center mt-2">
                    <button
                      type="button"
                      className="btn btn-primary btn-lg flex items-center justify-center gap-2 shadow-lg shadow-teal-500/25 px-8 font-bold"
                      onClick={handleOpenVNPayGateway}
                      disabled={isAutoConfirming}
                    >
                      <Icon name="external-link" size="sm" ariaHidden />
                      <span>{isAutoConfirming ? 'Đang kích hoạt vé...' : 'Mở cổng thanh toán VNPay'}</span>
                    </button>
                  </div>

                  <div className="flex items-center justify-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 mt-1 text-center">
                    <span className="pulse-dot-green" />
                    <span>
                      {isAwaitingGateway
                        ? 'Đang chờ xác nhận từ cổng VNPay · Vé sẽ tự động kích hoạt khi hoàn tất thanh toán'
                        : 'Hệ thống sẽ tự động ghi nhận giao dịch khi bạn hoàn tất thanh toán trên VNPay và quay lại.'}
                    </span>
                  </div>
                </div>

                {/* Footer Navigation */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-muted">
                  <Link to="/" className="hover:text-primary transition-colors flex items-center gap-1 font-medium">
                    ← Về trang chủ
                  </Link>
                  <Link to="/my-tickets" className="hover:text-primary transition-colors flex items-center gap-1 font-medium">
                    Xem danh sách vé của tôi →
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="receipt-header">
                <div className="receipt-icon-circle flex items-center justify-center mb-2" style={{ background: 'none', border: 'none', width: 'auto', height: 'auto' }}>
                  <SuccessVectorAnimation size={56} />
                </div>
                <span className="badge badge-success">Thanh toán thành công</span>
                <h1 className="receipt-title">Đặt vé thành công</h1>
                <p className="receipt-subtitle">
                  Mã đơn hàng: <strong>{orderCode}</strong>
                </p>
              </div>
              <div className="receipt-notice-bar">
                <span>Vé đã được gửi đến email: <strong>{buyerEmail}</strong></span>
              </div>

              <div className="tickets-issued-section">
                <h2 className="section-title">Vé điện tử chính thức</h2>

                <div className="tickets-grid">
                  {attendees?.map((att, idx) => (
                    <div key={att.id || idx} className="e-ticket-card">
                      <div className="ticket-top-band">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{eventTitle || 'Vé tham dự'}</span>
                        <span className="text-xs text-muted font-medium">{att.tier_name || 'Tiêu chuẩn'}</span>
                      </div>

                      <div className="ticket-main-body">
                        <div className="ticket-info-col">
                          <div className="ticket-field">
                            <span className="field-label">Người tham dự</span>
                            <span className="field-value font-medium">{att.name || buyerName}</span>
                          </div>
                          <div className="ticket-field">
                            <span className="field-label">Quy chế chỗ ngồi</span>
                            <span className="field-value text-slate-600 dark:text-slate-300">
                              Ghế tự do theo hạng vé (Open Seating)
                            </span>
                          </div>
                          <div className="ticket-field">
                            <span className="field-label">Mã vé</span>
                            <span className="field-value font-mono font-semibold text-slate-900 dark:text-slate-100">{att.ticket_code || att.barcode || `TKF-${orderCode}-${idx + 1}`}</span>
                          </div>
                          <div className="ticket-field">
                            <span className="field-label">Trạng thái</span>
                            <span className="badge badge-success">Vé hợp lệ</span>
                          </div>
                        </div>

                        <div className="ticket-qr-col">
                          <QrCodeSvg value={att.ticket_code || att.barcode || `TKF-${orderCode}-${idx}`} size={130} />
                          <div className="qr-caption text-2xs text-muted mt-1">Quét QR tại cổng</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="receipt-actions">
                <Link to="/my-tickets" className="btn btn-primary btn-lg">
                  Vé của tôi
                </Link>
                <Link to="/" className="btn btn-secondary">
                  Quay lại trang sự kiện
                </Link>
              </div>
            </>
          )}
        </div>
      </section>
    );
  }

  // AUTH LOADING STATE
  if (authLoading) {
    return (
      <div className="card loading-state flex flex-col items-center justify-center p-8 text-center my-8">
        <VectorSpinner size={36} />
      </div>
    );
  }

  // EMPTY STATE
  if (!activeOrder && selectedTickets.length === 0) {
    return (
      <section className="card empty-state empty-state-card text-center p-8">
        <EmptyStateIllustration type="empty-tickets" size={120} />
        <h1>{t('checkout.empty_title', 'Chưa chọn vé thanh toán')}</h1>
        <p className="muted">
          {t('checkout.empty_desc', 'Bạn chưa chọn vé hoặc phiên đặt vé đã hết hạn.')}
        </p>
        <Link to="/" className="btn btn-primary mt-3">{t('checkout.empty_btn', 'Khám phá sự kiện')}</Link>
      </section>
    );
  }

  return (
    <section className="checkout-layout">
      {/* Countdown Timer & Progress Bar */}
      {remainingSeconds > 0 && (
        <div className={`hold-timer-card ${remainingSeconds < 180 ? 'timer-urgent' : ''}`}>
          <div className="timer-header-flex">
            <div className="timer-status">
              <span className="pulse-indicator" />
              <div>
                <strong>Thời gian thanh toán còn lại: <span className="clock-digits">{formatTimer(remainingSeconds)}</span></strong>
              </div>
            </div>

            <button type="button" className="btn btn-secondary btn-sm" onClick={handleCancelClick}>
              {t('checkout.cancel_hold', 'Hủy giữ chỗ')}
            </button>
          </div>

          {/* Progress Bar */}
          <div className="timer-progress-track">
            <progress
              className={`timer-progress-bar ${
                remainingSeconds < 180 ? 'progress-red' : remainingSeconds < 360 ? 'progress-amber' : 'progress-green'
              }`}
              value={progressPercent}
              max={100}
              aria-label="Thời gian thanh toán còn lại"
            />
          </div>
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      <div className="checkout-split">
        {/* Main Form */}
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
                  onChange={(e) => handleBuyerNameChange(e.target.value)}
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
                  spellCheck="false"
                  value={buyerEmail}
                  onChange={(e) => handleBuyerEmailChange(e.target.value)}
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
                onChange={(e) => handlePhoneChange(e.target.value)}
                onBlur={handlePhoneBlur}
                placeholder="0912 345 678"
              />
              {phoneError && (
                <span id="buyer-phone-error" className="form-error text-danger" style={{ display: 'block', marginTop: '0.35rem', fontSize: '0.85rem' }}>
                  {phoneError}
                </span>
              )}
            </div>
          </fieldset>

          {/* Individual Attendee Details */}
          <fieldset className="form-fieldset">
            <legend className="fieldset-legend">
              {t('checkout.step_attendees', '2. Danh sách người tham dự')} ({attendeeForms.length} vé)
            </legend>

            <div className="attendee-subforms-stack">
              {attendeeForms.map((att, idx) => (
                <div key={idx} className="attendee-subcard">
                  <div className="attendee-subcard-header flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-xs text-slate-800 dark:text-slate-200">Người tham dự #{idx + 1}</span>
                      <span className="text-xs text-muted">({att.tier_name})</span>
                    </div>
                    <span className="text-xs text-muted">
                      Ghế tự do
                    </span>
                  </div>

                  <div className="form-row-2">
                    <div className="form-group">
                      <label htmlFor={`att-name-${idx}`}>Họ và tên người đi:</label>
                      <input
                        id={`att-name-${idx}`}
                        type="text"
                        className="input input-sm"
                        required
                        autoComplete="name"
                        value={att.name}
                        onChange={(e) => handleAttendeeFieldChange(idx, 'name', e.target.value)}
                        placeholder="Họ và tên"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor={`att-email-${idx}`}>Email người đi:</label>
                      <input
                        id={`att-email-${idx}`}
                        type="email"
                        className="input input-sm"
                        required
                        autoComplete="email"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck="false"
                        value={att.email}
                        onChange={(e) => handleAttendeeFieldChange(idx, 'email', e.target.value)}
                        placeholder="email@example.com"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </fieldset>

          {/* Payment Method Selection (UI-01: Supported online gateways only) */}
          <fieldset className="form-fieldset">
            <legend className="fieldset-legend">
              {t('checkout.step_payment', '3. Phương thức thanh toán')}
            </legend>

            {total === 0 ? (
              <div className="alert alert-success">
                {t('checkout.free_alert', 'Đơn hàng của bạn có tổng trị giá 0 đ (Vé miễn phí). Bạn sẽ nhận vé ngay lập tức mà không cần thanh toán!')}
              </div>
            ) : (
              <div className="payment-options-grid">
                <label className="payment-method-card selected">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="VNPAY"
                    checked={paymentMethod === 'VNPAY'}
                    onChange={() => setPaymentMethod('VNPAY')}
                  />
                  <div className="payment-method-body">
                    <div className="payment-title font-bold flex items-center gap-2">
                      <span>Cổng Thanh Toán Trực Tuyến VNPay</span>
                    </div>
                    <div className="payment-desc text-sm text-muted mt-1">
                      Hỗ trợ Thẻ ATM nội địa, Thẻ quốc tế (Visa / MasterCard / JCB) và ứng dụng ngân hàng quét VNPay-QR.
                    </div>
                  </div>
                </label>
              </div>
            )}
          </fieldset>

          {/* Submit Button */}
          <button
            type="submit"
            className="btn btn-primary btn-block btn-lg"
            disabled={submitting || processing}
          >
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

        {/* Sidebar Summary */}
        <aside className="checkout-summary-sidebar">
          <div className="card ticket-stub">
            <h2 className="panel-title">{t('checkout.summary_title', 'Tóm tắt đơn hàng')}</h2>
            <div className="stub-ticket-lines">
              {selectedTickets.map((it) => (
                <div key={it.tier.id} className="stub-line">
                  <span>{it.quantity}x {it.tier.name || it.tier.title}</span>
                  <strong>{money(it.tier.price * it.quantity)}</strong>
                </div>
              ))}
            </div>

            <div className="stub-rule" />

            <div className="stub-line">
              <span className="muted">{t('checkout.subtotal', 'Tạm tính:')}</span>
              <span>{money(subtotal)}</span>
            </div>

            {discountAmount > 0 && (
              <div className="stub-line note good">
                <span>{t('event.summary_discount', 'Mã giảm giá')}:</span>
                <span>−{money(discountAmount)}</span>
              </div>
            )}

            <div className="total-due-row">
              <div className="total-label">{t('checkout.total_due', 'Tổng thanh toán:')}</div>
              <div className="total-amount">{money(total)}</div>
            </div>
          </div>
        </aside>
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
