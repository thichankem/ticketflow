import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { useCopyText } from '../hooks/useCopyText';
import { money, getStoredGuestToken, isWithinDateRange, readLocalOrders, updateLocalOrder } from '../utils/display';
import { matchesSearchTokens } from '../utils/location';
import { SearchInput } from '../components/common/FormControls';
import { useWindowReturn } from '../utils/blocks';
import { Modal } from '../components/Modal';
import { PaymentGatewayModal } from '../components/common/PaymentGatewayModal';
import { OrderCard } from '../components/tickets/OrderCard';
import { TicketQrZoomModal } from '../components/tickets/TicketQrZoomModal';
import { Icon } from '../components/ui/Icon';
import { VectorSpinner } from '../components/ui/VectorAnimation';
import { EmptyStateIllustration } from '../components/ui/EmptyStateIllustration';
import { DateRangePicker } from '../components/common/DateRangePicker';

export { getOrderStatusInfo } from '../components/common/StatusBadge';

const REFUND_REASONS = [
  'Bận việc đột xuất không thể tham dự',
  'Thay đổi lịch trình công tác / du lịch',
  'Đặt nhầm hạng vé / số lượng',
  'Lý do sức khỏe',
  'Khác',
];

export const MyTicketsPage = () => {
  const { user, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const { copiedValue, copy } = useCopyText();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [activeTab, setActiveTab] = useState('ACTIVE');
  const [orderSearch, setOrderSearch] = useState('');
  const [dateRange, setDateRange] = useState({ startDate: null, endDate: null, label: '' });
  const [orderVisibleCount, setOrderVisibleCount] = useState(10);
  const [zoomTargetTicket, setZoomTargetTicket] = useState(null);
  const [latestNewsByEventId, setLatestNewsByEventId] = useState({});

  const [refundTargetOrder, setRefundTargetOrder] = useState(null);
  const [refundReason, setRefundReason] = useState(REFUND_REASONS[0]);
  const [refunding, setRefunding] = useState(false);
  const [refundNotice, setRefundNotice] = useState(null);
  const [refundError, setRefundError] = useState(null);

  const [resumingOrderId, setResumingOrderId] = useState(null);
  const [awaitingOrderId, setAwaitingOrderId] = useState(null);
  const [simPaymentTarget, setSimPaymentTarget] = useState(null);
  const [simSubmitting, setSimSubmitting] = useState(false);

  const loadOrders = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    setLoadError(null);
    try {
      let fetched = [];
      try {
        const res = await api.orders.getMyOrders();
        fetched = Array.isArray(res) ? res : res?.orders || [];
      } catch (err) {
        if (err.status === 401 || err.message?.includes('Unauthorized') || err.message?.toLowerCase().includes('token')) {
          const redirectUrl = encodeURIComponent(location.pathname + location.search);
          navigate(`/login?redirect=${redirectUrl}`, { replace: true });
          return;
        }
        console.warn('Could not load orders from API:', err.message);
        setLoadError(err.message || 'Không thể kết nối đến máy chủ để tải danh sách đơn vé.');
      }

      try {
        const local = user?.id ? readLocalOrders(user.id) : [];
        const existingIds = new Set(fetched.map((o) => String(o.id)));
        const unverifiedLocal = local.filter(
          (it) => (!it.user_id || Number(it.user_id) === Number(user?.id)) && !existingIds.has(String(it.id || it.order?.id))
        );

        if (unverifiedLocal.length > 0) {
          const verifiedLocal = await Promise.all(
            unverifiedLocal.map(async (it) => {
              const ordId = it.id || it.order?.id;
              const token = getStoredGuestToken(ordId, it.session_token);
              try {
                const serverOrd = await api.orders.getById(ordId, token);
                const actualOrder = serverOrd?.order || serverOrd;
                return {
                  id: ordId,
                  orderShortId: actualOrder?.orderShortId || it.orderShortId || `TF-ORD-${ordId}`,
                  event_title: actualOrder?.event_title || it.event_title || 'Sự kiện Ticketflow',
                  event_location: actualOrder?.event_location || it.event_location || '',
                  event_date: actualOrder?.event_date || actualOrder?.starts_at || it.event_date || null,
                  subtotal: actualOrder?.subtotal || it.subtotal || actualOrder?.total || it.total || 0,
                  discount: actualOrder?.discount || it.discount || 0,
                  total: actualOrder?.total_gross || actualOrder?.total || it.total || 0,
                  paymentMethod: actualOrder?.paymentMethod || actualOrder?.payment_method || it.paymentMethod || 'VNPAY',
                  payment_method: actualOrder?.payment_method || actualOrder?.paymentMethod || it.payment_method || 'VNPAY',
                  status: actualOrder?.status || it.status || 'UNVERIFIED',
                  attendees: serverOrd?.attendees || actualOrder?.attendees || it.attendees || [],
                  created_at: actualOrder?.created_at || it.created_at || new Date().toISOString(),
                  isVerified: true,
                };
              } catch {
                return {
                  id: ordId,
                  orderShortId: it.orderShortId || `TF-ORD-${ordId}`,
                  event_title: it.event_title || 'Sự kiện Ticketflow',
                  event_location: it.event_location || '',
                  event_date: it.event_date || null,
                  subtotal: it.subtotal || it.total || 0,
                  discount: it.discount || 0,
                  total: it.total || 0,
                  paymentMethod: it.paymentMethod || 'VNPAY',
                  payment_method: it.payment_method || it.paymentMethod || 'VNPAY',
                  status: it.status || 'UNVERIFIED',
                  attendees: it.attendees || [],
                  created_at: it.created_at || new Date().toISOString(),
                  isVerified: false,
                };
              }
            })
          );
          fetched = [...fetched, ...verifiedLocal];
        }
      } catch {
        // ignore localStorage errors
      }

      fetched.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0) || Number(b.id || 0) - Number(a.id || 0));
      setOrders(fetched);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      const redirectUrl = encodeURIComponent(location.pathname + location.search);
      navigate(`/login?redirect=${redirectUrl}`, { replace: true });
    }
  }, [authLoading, user, navigate, location]);

  useEffect(() => {
    if (user) loadOrders();
  }, [user]);

  useEffect(() => {
    if (!orders.length) return;
    let active = true;
    api.news.list({ limit: 100 })
      .then((res) => {
        if (!active) return;
        const map = {};
        for (const p of res?.posts || []) {
          if (p.event_id && !map[String(p.event_id)]) map[String(p.event_id)] = p;
        }
        setLatestNewsByEventId(map);
      })
      .catch(() => {});
    return () => { active = false; };
  }, [orders]);

  useWindowReturn(async () => {
    if (!awaitingOrderId) return;
    const orderId = awaitingOrderId;
    setAwaitingOrderId(null);
    sessionStorage?.removeItem(`tf_awaiting_payment_${orderId}`);
    await loadOrders();
  });

  const handleResumePayment = async (order) => {
    if (!order || resumingOrderId) return;
    const orderId = order.id;
    const preferredMethod =
      String(order.payment_gateway || order.payment_method || order.paymentMethod || 'VIETQR').toUpperCase() === 'VNPAY'
        ? 'VNPAY'
        : 'VIETQR';
    setResumingOrderId(orderId);
    try {
      const token = getStoredGuestToken(orderId, order.session_token);
      const payRes = await api.orders.processPayment(orderId, { gateway: preferredMethod, payment_method: preferredMethod }, token);
      const paymentUrl = payRes?.payment_url;
      if (payRes?.gateway_mode === 'VNPAY_SANDBOX' && paymentUrl) {
        setAwaitingOrderId(orderId);
        sessionStorage?.setItem(`tf_awaiting_payment_${orderId}`, 'true');
        window.open(paymentUrl, '_blank', 'noopener,noreferrer');
        toast.info('Đã mở cổng VNPay Sandbox. Sau khi hoàn tất, quay lại để hệ thống đồng bộ trạng thái đơn hàng.', 'Thanh toán VNPay');
      } else {
        setSimPaymentTarget({
          order,
          paymentUrl,
          token,
          paymentMethod: preferredMethod,
          gatewayMode: payRes?.gateway_mode,
          vietqr: payRes?.vietqr || null,
        });
      }
    } catch (err) {
      toast.error('Không thể khởi tạo thanh toán: ' + (err.message || 'Lỗi kết nối'), 'Lỗi thanh toán');
    } finally {
      setResumingOrderId(null);
    }
  };

  const handleConfirmSimulatedResume = async (status, bankCode) => {
    if (!simPaymentTarget?.order || simSubmitting) return;
    const targetOrder = simPaymentTarget.order;
    setSimSubmitting(true);
    try {
      const res = await api.orders.simulatePayment(targetOrder.id, simPaymentTarget.token, {
        status,
        bank_code: bankCode,
        payment_method: simPaymentTarget.paymentMethod || 'VIETQR',
      });
      if (user?.id) {
        const nextSt = status === 'FAILED' ? 'CANCELLED' : 'PAID';
        updateLocalOrder(user.id, targetOrder.id, (o) => ({ ...o, status: nextSt }));
      }
      setSimPaymentTarget(null);
      if (status === 'FAILED' || res?.cancelled) {
        toast.info('Giao dịch đã bị hủy. Vé giữ chỗ đã được hoàn lại hệ thống.', 'Đã hủy giao dịch');
      } else {
        toast.success('Thanh toán VNPay thành công! Vé điện tử và mã QR đã sẵn sàng.', 'Thanh toán hoàn tất');
      }
      await loadOrders();
    } catch (err) {
      toast.error(err.message || 'Không thể xử lý giao dịch thanh toán', 'Lỗi giao dịch');
    } finally {
      setSimSubmitting(false);
    }
  };

  const handleConfirmRefund = async () => {
    if (!refundTargetOrder || refunding) return;
    setRefunding(true);
    setRefundError(null);
    try {
      const res = await api.orders.refund(refundTargetOrder.id, { reason: refundReason });
      const returnedStatus = res?.status || res?.order?.status || res?.data?.status || 'REFUNDED';
      const refundTimestamp = returnedStatus === 'REFUNDED' ? (res?.refunded_at || new Date().toISOString()) : null;

      setOrders((prev) =>
        prev.map((o) =>
          o.id === refundTargetOrder.id
            ? { ...o, status: returnedStatus, refundReason, ...(refundTimestamp ? { refunded_at: refundTimestamp } : {}) }
            : o
        )
      );
      if (user?.id) {
        updateLocalOrder(user.id, refundTargetOrder.id, (it) => ({ ...it, status: returnedStatus, refundReason }));
      }

      const orderRef = refundTargetOrder.orderShortId || refundTargetOrder.id;
      if (returnedStatus === 'REFUNDED') {
        const msg = `Đã hoàn tiền thành công cho đơn #${orderRef}. Tiền đã được hoàn về tài khoản ban đầu.`;
        setRefundNotice(msg);
        toast.success(msg, 'Hoàn tiền thành công');
      } else {
        const msg = `Yêu cầu hoàn vé cho đơn #${orderRef} đã được tiếp nhận và đang tiến hành xử lý.`;
        setRefundNotice(msg);
        toast.info(msg, 'Yêu cầu hoàn vé');
      }
      setRefundTargetOrder(null);
    } catch (err) {
      const errMsg = err.message || 'Chính sách sự kiện không cho phép hoàn hủy vé vào thời điểm này.';
      setRefundError(errMsg);
      toast.error(errMsg, 'Lỗi hoàn tiền');
    } finally {
      setRefunding(false);
    }
  };

  const filteredHistoryOrders = useMemo(() => {
    const q = orderSearch.trim();
    return orders.filter((o) => {
      const inRange =
        isWithinDateRange(o.created_at, dateRange, false) ||
        isWithinDateRange(o.event_date || o.starts_at, dateRange, false);
      if (!inRange) return false;
      if (!q) return true;
      const code = o.orderShortId || `TF-ORD-${o.id}`;
      const attendeeFields = (o.attendees || []).flatMap((a) => [a.name, a.email, a.ticket_code, a.barcode]);
      return matchesSearchTokens(q, [code, o.event_title, o.event_location, ...attendeeFields]);
    });
  }, [orders, orderSearch, dateRange]);

  const filteredActiveOrders = useMemo(
    () => filteredHistoryOrders.filter((o) => ['PAID', 'CONFIRMED', 'COMPLETED', 'PENDING_PAYMENT', 'RESERVED'].includes(o.status)),
    [filteredHistoryOrders]
  );

  const targetOrders = activeTab === 'ACTIVE'
    ? filteredActiveOrders
    : activeTab === 'HISTORY'
    ? filteredHistoryOrders
    : filteredHistoryOrders;
  const displayedOrders = targetOrders.slice(0, orderVisibleCount);

  if (authLoading || !user) {
    return (
      <div className="card loading-state tf-loading-center">
        <VectorSpinner size={36} />
        <p className="muted m-0">Đang tải...</p>
      </div>
    );
  }

  return (
    <div className="my-tickets-shell my-tickets-page-container">
      <div className="my-tickets-page-header">
        <header className="page-head m-0">
          <h1>{t('mytickets.title', 'Vé của tôi')}</h1>
        </header>
      </div>

      {loadError && (
        <div className="alert alert-error mb-md flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Icon name="alert-circle" size="xs" ariaHidden />
            <span>{loadError}</span>
          </span>
          <button type="button" className="btn btn-secondary btn-xs" onClick={loadOrders}>
            Thử lại
          </button>
        </div>
      )}

      {refundNotice && <div className="alert alert-success">{refundNotice}</div>}

      <div className="my-tickets-controls-bar">
        <nav className="my-tickets-tabs-nav tabs-nav m-0" aria-label="Bộ lọc đơn hàng">
          {[
            { key: 'ACTIVE', icon: 'ticket', label: t('mytickets.tab_active', 'Vé đang hiệu lực'), count: filteredActiveOrders.length },
            { key: 'HISTORY', icon: 'clock', label: t('mytickets.tab_history', 'Lịch sử mua hàng'), count: filteredHistoryOrders.length },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`my-tickets-tab-btn tab-btn ${activeTab === tab.key ? 'active' : ''}`}
              onClick={() => { setActiveTab(tab.key); setOrderVisibleCount(10); }}
            >
              <Icon name={tab.icon} size="xs" ariaHidden />
              <span>{tab.label}</span>
              <span className="my-tickets-tab-count tab-count">{tab.count}</span>
            </button>
          ))}
        </nav>

        <div className="my-tickets-controls-right flex items-center gap-2 flex-wrap">
          <div className="my-tickets-date-picker-wrap flex items-center gap-2">
            <DateRangePicker
              startDate={dateRange.startDate}
              endDate={dateRange.endDate}
              onChange={(newRange) => { setDateRange(newRange); setOrderVisibleCount(10); }}
              placeholder="Lọc theo ngày"
              align="right"
            />
            {dateRange.startDate && (
              <button
                type="button"
                className="btn-clear-date-filter"
                onClick={() => setDateRange({ startDate: null, endDate: null, label: '' })}
                title="Xóa bộ lọc ngày"
                aria-label="Xóa bộ lọc ngày"
              >
                <Icon name="x" size="xs" ariaHidden />
              </button>
            )}
          </div>

          <SearchInput
            id="mytickets-search-input"
            variant="compact"
            className="min-w-240"
            value={orderSearch}
            onChange={setOrderSearch}
            placeholder={t('mytickets.search_placeholder', 'Tìm theo mã đơn, sự kiện, người tham dự...')}
            ariaLabel={t('mytickets.search_placeholder', 'Tìm theo mã đơn, sự kiện, người tham dự...')}
          />
        </div>
      </div>

      {loading && (
        <div className="card loading-state tf-loading-center">
          <VectorSpinner size={36} />
          <p className="muted m-0">Đang tải...</p>
        </div>
      )}

      {error && <div className="alert alert-error">Lỗi tải đơn hàng: {error}</div>}

      {!loading && targetOrders.length === 0 && (
        <div className="card empty-state tf-empty-card">
          <div className="empty-icon">
            <EmptyStateIllustration type="empty-tickets" size={130} />
          </div>
          <h2>
            {orderSearch || dateRange.startDate
              ? 'Không tìm thấy vé phù hợp'
              : activeTab === 'ACTIVE'
              ? 'Chưa có vé đang hiệu lực'
              : 'Chưa có đơn hàng nào'}
          </h2>
          {orderSearch || dateRange.startDate ? (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => { setOrderSearch(''); setDateRange({ startDate: null, endDate: null, label: '' }); }}
            >
              Xóa bộ lọc
            </button>
          ) : (
            <Link to="/" className="btn btn-primary btn-sm">Khám phá sự kiện &amp; Đặt vé ngay</Link>
          )}
        </div>
      )}

      <div className="orders-stack">
        {displayedOrders.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            searchQuery={orderSearch}
            copiedValue={copiedValue}
            onCopy={copy}
            onZoomTicket={setZoomTargetTicket}
            onResumePayment={handleResumePayment}
            resumingOrderId={resumingOrderId}
            onRefund={setRefundTargetOrder}
            latestPost={order.event_id ? latestNewsByEventId[String(order.event_id)] : null}
          />
        ))}
      </div>

      {orderVisibleCount < targetOrders.length && (
        <div className="text-center mt-md">
          <p className="muted text-sm mb-xs">
            {displayedOrders.length} / {targetOrders.length} đơn hàng
          </p>
          <div className="flex justify-center gap-sm">
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setOrderVisibleCount((p) => p + 10)}>
              + Xem thêm 10 đơn hàng
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setOrderVisibleCount(targetOrders.length)}>
              Xem tất cả ({targetOrders.length})
            </button>
          </div>
        </div>
      )}

      <Modal
        isOpen={Boolean(refundTargetOrder)}
        onClose={() => { if (!refunding) setRefundTargetOrder(null); }}
        title="Xác nhận hủy vé & hoàn tiền"
        footer={
          <div className="flex justify-end gap-sm w-full">
            <button type="button" className="btn btn-secondary" disabled={refunding} onClick={() => setRefundTargetOrder(null)}>
              Quay lại
            </button>
            <button type="button" className="btn btn-danger" disabled={refunding} onClick={handleConfirmRefund}>
              {refunding ? (
                <span className="flex items-center gap-2">
                  <span className="spinner spinner-sm" aria-hidden="true" />
                  <span>Đang xử lý hoàn tiền...</span>
                </span>
              ) : (
                `Xác nhận Hủy & Nhận hoàn ${refundTargetOrder ? money(refundTargetOrder.total) : ''}`
              )}
            </button>
          </div>
        }
      >
        {refundTargetOrder && (
          <div className="stack gap-md">
            {refundError && <div className="alert alert-error" role="alert">{refundError}</div>}

            <div className="refund-policy-summary">
              <ul className="text-sm muted">
                <li>• Đơn hàng: <strong>{refundTargetOrder.orderShortId || refundTargetOrder.id}</strong></li>
                <li>• Tổng tiền hoàn: <strong>{money(refundTargetOrder.total)}</strong></li>
              </ul>
            </div>

            <div className="form-group mb-0">
              <label htmlFor="refundReasonSelect" className="form-label font-semibold">
                Lý do yêu cầu hủy vé &amp; hoàn tiền:
              </label>
              <select
                id="refundReasonSelect"
                required
                className="select"
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                disabled={refunding}
              >
                {REFUND_REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>
        )}
      </Modal>

      <TicketQrZoomModal target={zoomTargetTicket} onClose={() => setZoomTargetTicket(null)} />

      <PaymentGatewayModal
        isOpen={Boolean(simPaymentTarget)}
        onClose={() => setSimPaymentTarget(null)}
        orderCode={simPaymentTarget?.order?.orderShortId || `TF-ORD-${simPaymentTarget?.order?.id || ''}`}
        amount={simPaymentTarget?.order?.total || 0}
        eventTitle={simPaymentTarget?.order?.event_title}
        paymentMethod={simPaymentTarget?.paymentMethod || 'VIETQR'}
        gatewayMode={simPaymentTarget?.gatewayMode}
        vietqr={simPaymentTarget?.vietqr}
        paymentUrl={simPaymentTarget?.paymentUrl}
        submitting={simSubmitting}
        onConfirmSuccess={(bankCode) => handleConfirmSimulatedResume('SUCCESS', bankCode)}
        onConfirmFailure={(bankCode) => handleConfirmSimulatedResume('FAILED', bankCode)}
        onCheckStatus={async () => {
          const targetId = simPaymentTarget?.order?.id;
          const token = simPaymentTarget?.token;
          if (!targetId) {
            setSimPaymentTarget(null);
            await loadOrders();
            return;
          }
          const statusRes = await api.orders.getPaymentStatus(targetId, token).catch(() => null);
          const st = String(statusRes?.status || '').toUpperCase();
          if (st === 'PAID' || st === 'COMPLETED' || st === 'CONFIRMED') {
            setSimPaymentTarget(null);
            toast.success('Đã xác nhận thanh toán thành công! Vé điện tử đã sẵn sàng.', 'Thanh toán hoàn tất');
            await loadOrders();
          } else if (st === 'CANCELLED' || st === 'EXPIRED') {
            setSimPaymentTarget(null);
            toast.info('Đơn hàng đã hết hạn hoặc bị hủy trên cổng thanh toán.', 'Đã hủy giao dịch');
            await loadOrders();
          } else {
            toast.info('Chưa ghi nhận giao dịch mới. Vui lòng hoàn tất chuyển khoản rồi kiểm tra lại.', 'Chưa ghi nhận thanh toán');
          }
        }}
      />
    </div>
  );
};

export default MyTicketsPage;
