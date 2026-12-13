import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { money, formatDateTime, eventCoverImage, SUPABASE_DEFAULT_EVENT_COVER, getStoredGuestToken, isWithinDateRange } from '../utils/display';
import { matchesSearchTokens } from '../utils/location';
import { HighlightText } from '../components/common/HighlightText';
import { useWindowReturn } from '../utils/blocks';
import { QrCodeSvg } from '../utils/qr';
import { Modal } from '../components/Modal';
import { ReportModal } from '../components/common/ReportModal';
import { PaymentGatewayModal } from '../components/common/PaymentGatewayModal';
import { Icon } from '../components/ui/Icon';
import { VectorSpinner } from '../components/ui/VectorAnimation';
import { EmptyStateIllustration } from '../components/ui/EmptyStateIllustration';
import { DateRangePicker } from '../components/common/DateRangePicker';

export const getOrderStatusInfo = (status) => {
  const st = (status || '').toUpperCase();
  switch (st) {
    case 'PAID':
    case 'CONFIRMED':
    case 'COMPLETED':
      return { label: 'Đã thanh toán', badgeClass: 'badge-success', isRefundable: true, isTicketActive: true };
    case 'PENDING_PAYMENT':
    case 'RESERVED':
      return { label: 'Chờ thanh toán', badgeClass: 'badge-warning', isRefundable: false, isTicketActive: false };
    case 'EXPIRED_PAYMENT_PENDING_REFUND':
    case 'REFUND_REQUIRED':
    case 'REFUND_PROCESSING':
    case 'PENDING_REFUND':
      return { label: 'Đang xử lý hoàn tiền', badgeClass: 'badge-warning', isRefundable: false, isTicketActive: false };
    case 'REFUNDED':
      return { label: 'Đã hoàn tiền', badgeClass: 'badge-info', isRefundable: false, isTicketActive: false };
    case 'REFUND_FAILED':
      return { label: 'Hoàn tiền thất bại', badgeClass: 'badge-danger', isRefundable: false, isTicketActive: false };
    case 'CANCELLED':
      return { label: 'Đã hủy', badgeClass: 'badge-danger', isRefundable: false, isTicketActive: false };
    case 'EXPIRED':
      return { label: 'Hết hạn', badgeClass: 'badge-secondary', isRefundable: false, isTicketActive: false };
    case 'UNVERIFIED':
      return { label: 'Chưa xác minh', badgeClass: 'badge-secondary', isRefundable: false, isTicketActive: false };
    default:
      return { label: st || 'Chờ xử lý', badgeClass: 'badge-secondary', isRefundable: false, isTicketActive: false };
  }
};

export const MyTicketsPage = () => {
  const { user, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [activeTab, setActiveTab] = useState('ACTIVE'); // 'ACTIVE' | 'HISTORY'
  const [orderSearch, setOrderSearch] = useState('');
  const [dateRange, setDateRange] = useState({ startDate: null, endDate: null, label: '' });
  const [orderVisibleCount, setOrderVisibleCount] = useState(10);
  const [copiedCode, setCopiedCode] = useState(null);
  const [zoomTargetTicket, setZoomTargetTicket] = useState(null);
  const [latestNewsByEventId, setLatestNewsByEventId] = useState({});

  const handleCopyCode = (code) => {
    if (!code) return;
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        navigator.clipboard.writeText(code);
      }
      setCopiedCode(code);
      toast.success(`Đã sao chép mã vé: ${code}`, 'Sao chép');
      setTimeout(() => {
        setCopiedCode(null);
      }, 2200);
    } catch (err) {
      console.warn('Could not copy code:', err);
    }
  };

  // Refund Modal State
  const [refundTargetOrder, setRefundTargetOrder] = useState(null);
  const [reportTargetOrder, setReportTargetOrder] = useState(null);
  const [refundReason, setRefundReason] = useState('Bận việc đột xuất không thể tham dự');
  const [refunding, setRefunding] = useState(false);
  const [refundNotice, setRefundNotice] = useState(null);
  const [refundError, setRefundError] = useState(null);
  const [actionError, setActionError] = useState(null);

  // Resume payment states for pending orders
  const [resumingOrderId, setResumingOrderId] = useState(null);
  const [awaitingOrderId, setAwaitingOrderId] = useState(null);
  const [simPaymentTarget, setSimPaymentTarget] = useState(null);
  const [simSubmitting, setSimSubmitting] = useState(false);

  const handleResumePayment = async (order) => {
    if (!order || resumingOrderId) return;
    const orderId = order.id;
    const preferredMethod = String(order.payment_gateway || order.payment_method || order.paymentMethod || 'VIETQR').toUpperCase() === 'VNPAY' ? 'VNPAY' : 'VIETQR';
    setResumingOrderId(orderId);
    try {
      const token = getStoredGuestToken(orderId, order.session_token);

      const payRes = await api.orders.processPayment(orderId, { gateway: preferredMethod, payment_method: preferredMethod }, token);
      const paymentUrl = payRes?.payment_url;
      if (payRes?.gateway_mode === 'VNPAY_SANDBOX' && paymentUrl) {
        setAwaitingOrderId(orderId);
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.setItem(`tf_awaiting_payment_${orderId}`, 'true');
        }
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
      console.warn('Could not resume payment:', err);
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
        try {
          const storageKey = `tf_my_orders_${user.id}`;
          const local = JSON.parse(localStorage.getItem(storageKey) || '[]');
          const nextSt = status === 'FAILED' ? 'CANCELLED' : 'PAID';
          localStorage.setItem(
            storageKey,
            JSON.stringify(local.map((o) => (String(o.id || o.order?.id) === String(targetOrder.id) ? { ...o, status: nextSt } : o)))
          );
        } catch {}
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

  // Sync live status (no blind auto-complete) upon returning from external VNPay Sandbox tab
  useWindowReturn(async () => {
    if (!awaitingOrderId) return;
    const orderId = awaitingOrderId;
    setAwaitingOrderId(null);
    sessionStorage?.removeItem(`tf_awaiting_payment_${orderId}`);
    await loadOrders();
  });

  // Redirect to login if unauthenticated
  useEffect(() => {
    if (!authLoading && !user) {
      const redirectUrl = encodeURIComponent(location.pathname + location.search);
      navigate(`/login?redirect=${redirectUrl}`, { replace: true });
    }
  }, [authLoading, user, navigate, location]);

  const loadOrders = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    setLoadError(null);
    try {
      let fetched = [];
      try {
        const res = await (api.orders.getMyOrders ? api.orders.getMyOrders() : api.get('/orders/my'));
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

      // UI-22: Merge with user-scoped local orders stored from checkout
      try {
        const storageKey = user?.id ? `tf_my_orders_${user.id}` : null;
        const local = storageKey ? JSON.parse(localStorage.getItem(storageKey) || '[]') : [];
        const existingIds = new Set(fetched.map((o) => String(o.id)));
        const unverifiedLocal = local.filter(
          (it) => (!it.user_id || Number(it.user_id) === Number(user?.id)) && !existingIds.has(String(it.id || it.order?.id))
        );

        if (unverifiedLocal.length > 0) {
          const verifiedLocal = await Promise.all(
            unverifiedLocal.map(async (it) => {
              const ordId = it.id || it.order?.id;
              const token =
                it.session_token ||
                (typeof sessionStorage !== 'undefined'
                  ? sessionStorage.getItem(`tf_guest_token_${ordId}`) || sessionStorage.getItem('tf_active_guest_token')
                  : null);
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

      // Sort newest purchases first
      fetched.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0) || Number(b.id || 0) - Number(a.id || 0));

      setOrders(fetched);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadOrders();
    }
  }, [user]);

  useEffect(() => {
    if (!orders.length) return;
    let active = true;
    api.news.list({ limit: 100 })
      .then((res) => {
        if (!active) return;
        const posts = res?.posts || [];
        const map = {};
        for (const p of posts) {
          if (p.event_id && !map[String(p.event_id)]) {
            map[String(p.event_id)] = p;
          }
        }
        setLatestNewsByEventId(map);
      })
      .catch(() => {});
    return () => { active = false; };
  }, [orders]);

  // Date range filter helper
  const matchesDate = (order) =>
    isWithinDateRange(order.created_at, dateRange, false) ||
    isWithinDateRange(order.event_date || order.starts_at, dateRange, false);

  const filteredHistoryOrders = useMemo(() => {
    const q = orderSearch.trim();
    return orders.filter((o) => {
      if (!matchesDate(o)) return false;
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

  const filteredPastOrders = filteredHistoryOrders; // Alias for tests

  const targetOrders =
    activeTab === 'ACTIVE'
      ? filteredActiveOrders
      : filteredHistoryOrders;
  const displayedOrders = targetOrders.slice(0, orderVisibleCount);

  // Handle self-service refund (UI-03: Differentiate pending vs settled refund)
  const handleConfirmRefund = async () => {
    if (!refundTargetOrder || refunding) return;
    setRefunding(true);
    setRefundError(null);
    try {
      const res = await (api.orders.refund
        ? api.orders.refund(refundTargetOrder.id, { reason: refundReason })
        : api.post(`/orders/${refundTargetOrder.id}/cancel`, { reason: refundReason }));

      const returnedStatus = res?.status || res?.order?.status || res?.data?.status || 'REFUNDED';
      const refundTimestamp = returnedStatus === 'REFUNDED' ? (res?.refunded_at || new Date().toISOString()) : null;

      // Update local state with authoritative server status
      setOrders((prev) =>
        prev.map((o) =>
          o.id === refundTargetOrder.id
            ? { ...o, status: returnedStatus, refundReason, ...(refundTimestamp ? { refunded_at: refundTimestamp } : {}) }
            : o
        )
      );

      // Update user-scoped localStorage with authoritative server status
      if (user?.id) {
        const storageKey = `tf_my_orders_${user.id}`;
        const local = JSON.parse(localStorage.getItem(storageKey) || '[]');
        const updatedLocal = local.map((it) => {
          if (String(it.order?.id || it.id) === String(refundTargetOrder.id)) {
            return { ...it, status: returnedStatus, refundReason };
          }
          return it;
        });
        localStorage.setItem(storageKey, JSON.stringify(updatedLocal));
      }

      if (returnedStatus === 'REFUNDED') {
        const msg = `Đã hoàn tiền thành công cho đơn #${refundTargetOrder.orderShortId || refundTargetOrder.id}. Tiền đã được hoàn về tài khoản ban đầu.`;
        setRefundNotice(msg);
        toast.success(msg, 'Hoàn tiền thành công');
      } else {
        const msg = `Yêu cầu hoàn vé cho đơn #${refundTargetOrder.orderShortId || refundTargetOrder.id} đã được tiếp nhận và đang tiến hành xử lý.`;
        setRefundNotice(msg);
        toast.info(msg, 'Yêu cầu hoàn vé');
      }
      setRefundTargetOrder(null);
      setActionError(null);
    } catch (err) {
      const errMsg = err.message || 'Chính sách sự kiện không cho phép hoàn hủy vé vào thời điểm này.';
      setRefundError(errMsg);
      toast.error(errMsg, 'Lỗi hoàn tiền');
    } finally {
      setRefunding(false);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="card loading-state flex flex-col items-center justify-center p-8 text-center" style={{ minHeight: '60vh' }}>
        <VectorSpinner size={36} />
        <p className="muted mt-3">Đang chuyển đến trang đăng nhập...</p>
      </div>
    );
  }

  return (
    <div className="my-tickets-shell my-tickets-page-container">
      {/* Minimal Clean Header */}
      <div className="my-tickets-page-header">
        <header className="page-head m-0 p-0 border-0">
          <h1>{t('mytickets.title', 'Vé của tôi')}</h1>
        </header>
      </div>

      {loadError && (
        <div className="alert alert-error mb-125 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Icon name="alert-circle" size="xs" ariaHidden />
            <span>{loadError}</span>
          </span>
          <button
            type="button"
            className="btn btn-outline btn-xs"
            onClick={loadOrders}
          >
            Thử lại
          </button>
        </div>
      )}

      {refundNotice && (
        <div className="alert alert-success">
          {refundNotice}
        </div>
      )}

      {actionError && (
        <div className="alert alert-error mb-125 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Icon name="alert-circle" size="xs" ariaHidden />
            {actionError}
          </span>
          <button type="button" className="btn-close-alert flex items-center justify-center" onClick={() => setActionError(null)} aria-label="Đóng thông báo">
            <Icon name="x" size="xs" ariaHidden />
          </button>
        </div>
      )}

      {/* Tabs Filter & Search (2 distinct tabs for Active tickets and Purchase History) */}
      <div className="my-tickets-controls-bar">
        <nav className="my-tickets-tabs-nav tabs-nav m-0" aria-label="Bộ lọc đơn hàng">
          <button
            type="button"
            className={`my-tickets-tab-btn tab-btn ${activeTab === 'ACTIVE' ? 'active' : ''}`}
            onClick={() => { setActiveTab('ACTIVE'); setOrderVisibleCount(10); }}
          >
            <Icon name="ticket" size="xs" ariaHidden />
            <span>{t('mytickets.tab_active', 'Vé đang hiệu lực')}</span>
            <span className="my-tickets-tab-count tab-count">{filteredActiveOrders.length}</span>
          </button>
          <button
            type="button"
            className={`my-tickets-tab-btn tab-btn ${activeTab === 'HISTORY' ? 'active' : ''}`}
            onClick={() => { setActiveTab('HISTORY'); setOrderVisibleCount(10); }}
          >
            <Icon name="clock" size="xs" ariaHidden />
            <span>{t('mytickets.tab_history', 'Lịch sử mua hàng')}</span>
            <span className="my-tickets-tab-count tab-count">{filteredHistoryOrders.length}</span>
          </button>
        </nav>

        <div className="my-tickets-controls-right flex items-center gap-2 flex-wrap">
          {/* Custom Date Range Filter */}
          <div className="my-tickets-date-picker-wrap flex items-center gap-2">
            <DateRangePicker
              startDate={dateRange.startDate}
              endDate={dateRange.endDate}
              onChange={(newRange) => {
                setDateRange(newRange);
                setOrderVisibleCount(10);
              }}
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

          {/* Search Box */}
          <div className="search-box-compact min-w-240">
            <span className="search-input-icon">
              <Icon name="search" size="xs" ariaHidden />
            </span>
            <label htmlFor="mytickets-search-input" className="sr-only">Tìm kiếm vé và đơn hàng</label>
            <input
              id="mytickets-search-input"
              type="search"
              className="input input-sm"
              placeholder={t('mytickets.search_placeholder', 'Tìm theo mã đơn, sự kiện, người tham dự...')}
              aria-label={t('mytickets.search_placeholder', 'Tìm theo mã đơn, sự kiện, người tham dự...')}
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
            />
            {orderSearch && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setOrderSearch('')}
                title="Xóa tìm kiếm"
                aria-label="Xóa tìm kiếm"
              >
                <Icon name="x" size="xs" ariaHidden />
              </button>
            )}
          </div>
        </div>
      </div>

      {loading && (
        <div className="card loading-state flex flex-col items-center justify-center p-8 text-center">
          <VectorSpinner size={36} />
          <p className="muted mt-3">Đang tải danh sách vé điện tử và mã QR...</p>
        </div>
      )}

      {error && (
        <div className="alert alert-error">
          Lỗi tải đơn hàng: {error}
        </div>
      )}

      {!loading && targetOrders.length === 0 && (
        <div className="card empty-state my-xl text-center p-8">
          <div className="empty-icon">
            <EmptyStateIllustration type="empty-tickets" size={130} />
          </div>
          <h2>Không tìm thấy vé nào phù hợp</h2>
          <p className="muted">
            {orderSearch || dateRange.startDate
              ? `Không có kết quả nào khớp với bộ lọc tìm kiếm hoặc khoảng thời gian đã chọn.`
              : activeTab === 'ACTIVE'
              ? 'Bạn hiện không có vé sự kiện nào đang hiệu lực.'
              : 'Bạn chưa có đơn hàng nào trong lịch sử mua hàng.'}
          </p>
          {orderSearch || dateRange.startDate ? (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setOrderSearch('');
                setDateRange({ startDate: null, endDate: null, label: '' });
              }}
            >
              Xóa bộ lọc
            </button>
          ) : (
            <Link to="/" className="btn btn-primary btn-sm">
              Khám phá sự kiện & Đặt vé ngay
            </Link>
          )}
        </div>
      )}

      {/* Orders List */}
      <div className="orders-stack">
        {displayedOrders.map((order) => {
          const statusInfo = getOrderStatusInfo(order.status);
          const isCancelled = order.status === 'CANCELLED';
          const isRefunded = order.status === 'REFUNDED';
          const isPast = ['REFUNDED', 'CANCELLED', 'EXPIRED'].includes(order.status);
          const isPending = order.status === 'PENDING_PAYMENT' || order.status === 'RESERVED' || order.payment_status === 'PENDING';
          const orderCode = order.orderShortId || `TF-ORD-${order.id}`;

          return (
            <article key={order.id} className={`order-card-wrapper ${isPast ? 'order-card-past' : ''}`}>
              <div className="order-summary-band">
                <div className="order-meta-left">
                  <span className="order-ref-code flex items-center gap-1">
                    <span className="text-muted text-xs">Mã đơn:</span>
                    <span className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-200">
                      <HighlightText text={orderCode} query={orderSearch} />
                    </span>
                    <button
                      type="button"
                      className="btn-copy-code"
                      onClick={() => handleCopyCode(orderCode)}
                      title="Sao chép mã đơn"
                      aria-label="Sao chép mã đơn"
                    >
                      <Icon name={copiedCode === orderCode ? 'check' : 'copy'} size="xs" ariaHidden />
                    </button>
                  </span>
                  <span className="order-timestamp">
                    <Icon name="clock" size="xs" ariaHidden />
                    <span>Đặt lúc: {formatDateTime(order.created_at)}</span>
                  </span>
                  <span className={`badge ${statusInfo.badgeClass} badge-status-pill`}>
                    <span className="status-dot"></span>
                    <span>{statusInfo.label}</span>
                  </span>
                </div>

                <div className="order-meta-right">
                  <div className="order-price-cluster">
                    <span className="order-price-label">Tổng tiền:</span>
                    <span className="order-total-price">{money(order.total)}</span>
                  </div>
                </div>
              </div>

              {/* Event Title Banner with Thumbnail Poster */}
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
                      <HighlightText text={order.event_title || 'Sự kiện Ticketflow'} query={orderSearch} />
                    </Link>
                  </h2>
                  <div className="order-event-meta-row flex items-center gap-2 text-xs text-muted">
                    {order.event_location && (
                      <span className="flex items-center gap-1">
                        <Icon name="location" size="xs" className="text-primary" ariaHidden />
                        <span>
                          <HighlightText text={order.event_location} query={orderSearch} />
                        </span>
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

              {/* Tickets List with QR OR Clean Item Breakdown */}
              {order.attendees && order.attendees.length > 0 ? (
                <div className="order-tickets-list">
                  {order.attendees.map((att, idx) => {
                    const attCancelled = isCancelled || isRefunded || att.status === 'CANCELLED';
                    const isTicketValid = statusInfo.isTicketActive && !attCancelled;
                    const ticketCode = att.ticket_code || att.barcode;

                    return (
                      <div key={att.id || idx} className={`e-ticket-card ${attCancelled ? 'ticket-cancelled' : ''}`}>
                        <div className="ticket-main-body">
                          <div className="ticket-info-col">
                            <div className="ticket-fields-grid">
                              <div className="ticket-field">
                                <span className="field-label">Chủ đơn / Sử dụng</span>
                                <span className="field-value font-bold">
                                  <HighlightText text={att.name ? `${att.name} (Chuyển nhượng qua QR)` : 'Vé QR độc lập'} query={orderSearch} />
                                </span>
                              </div>

                              <div className="ticket-field">
                                <span className="field-label">Email liên hệ</span>
                                <span className="field-value font-mono text-sm">
                                  <HighlightText text={att.email || '—'} query={orderSearch} />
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
                                      onClick={() => handleCopyCode(ticketCode)}
                                      title="Sao chép mã vé"
                                      aria-label="Sao chép mã vé"
                                    >
                                      <Icon name={copiedCode === ticketCode ? 'check' : 'copy'} size="xs" ariaHidden />
                                    </button>
                                  )}
                                </div>
                              </div>

                              {attCancelled && (
                                <div className="ticket-field">
                                  <span className="field-label">Trạng thái</span>
                                  <div>
                                    <span className="badge badge-danger">Đã hủy</span>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="ticket-qr-col">
                            {isTicketValid && (att.qr_hash || ticketCode) ? (
                              <div
                                className="ticket-qr-interactive"
                                onClick={() =>
                                   setZoomTargetTicket({
                                    code: att.qr_hash || ticketCode,
                                    attendeeName: att.name || 'Khách mời',
                                    tierName: att.tier_name || 'Vé tiêu chuẩn',
                                    eventTitle: order.event_title || 'Sự kiện Ticketflow',
                                  })
                                }
                                title="Nhấp để phóng to mã QR"
                              >
                                <div className="ticket-qr-frame">
                                  <QrCodeSvg value={att.qr_hash || ticketCode} size={118} />
                                </div>
                                <div className="qr-caption">
                                  <span>Quét QR tại cổng</span>
                                </div>
                              </div>
                            ) : isPending ? (
                              <div className="ticket-inactive-box p-3 bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800/60 rounded-lg text-center text-xs flex flex-col items-center justify-center h-full min-h-120">
                                <span className="pulse-dot-amber mb-2" />
                                <span className="font-bold text-amber-800 dark:text-amber-200 mb-1">Chờ thanh toán</span>
                                <span className="text-muted text-[11px] mb-2 max-w-[130px]">Hoàn tất để kích hoạt vé & mã QR</span>
                                <button
                                  type="button"
                                  className="btn btn-primary btn-xs flex items-center gap-1 font-bold shadow-sm"
                                  onClick={() => handleResumePayment(order)}
                                  disabled={resumingOrderId === order.id}
                                >
                                  <Icon name="external-link" size="xs" ariaHidden />
                                  <span>{resumingOrderId === order.id ? 'Đang mở...' : 'Thanh toán ngay'}</span>
                                </button>
                              </div>
                            ) : (
                              <div className="ticket-inactive-box p-3 bg-slate-100 dark:bg-slate-800 rounded-lg text-center text-xs text-muted flex flex-col items-center justify-center h-full min-h-120 border">
                                <Icon name="clock" size="sm" className="mb-1 text-muted" ariaHidden />
                                <span>{attCancelled ? 'Vé đã bị hủy' : (isTicketValid ? 'Mã vé chưa phát hành, thử tải lại' : 'Mã vé chưa khả dụng')}</span>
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
                      <div className="order-item-total font-mono font-bold">
                        {money(order.total)}
                      </div>
                    </div>

                    <div className={`order-notice-strip order-notice-${order.status ? order.status.toLowerCase() : 'default'}`}>
                      {isPast ? (
                        <>
                          <Icon name="info" size="xs" ariaHidden />
                          <span>
                            {order.status === 'EXPIRED'
                              ? 'Phiên giữ chỗ này đã hết hạn do chưa hoàn tất thanh toán trong thời gian quy định.'
                              : order.status === 'CANCELLED'
                              ? 'Đơn hàng đã được hủy theo yêu cầu.'
                              : 'Đơn hàng đã được xử lý hoàn tiền thành công.'}
                          </span>
                        </>
                      ) : isPending ? (
                        <>
                          <Icon name="alert-circle" size="xs" ariaHidden />
                          <span>Đơn hàng đang chờ thanh toán. Vui lòng hoàn tất giao dịch để nhận vé và mã QR.</span>
                        </>
                      ) : (
                        <>
                          <Icon name="check-circle" size="xs" ariaHidden />
                          <span>Đơn hàng đã hoàn tất thành công và vé điện tử đã được ghi nhận trong hệ thống.</span>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Subtle 1-line BTC News Strip for active orders */}
                {!isPast && !isCancelled && !isRefunded && order.event_id && latestNewsByEventId[String(order.event_id)] && (() => {
                  const latestPost = latestNewsByEventId[String(order.event_id)];
                  return (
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
                  );
                })()}

                {/* Footer Action Bar */}
                <div className="order-card-footer">
                  <div className="order-footer-left">
                    <span className="order-safe-badge">
                      <Icon name="shield" size="xs" ariaHidden />
                      <span>Bảo vệ quyền lợi khách hàng TicketFlow</span>
                    </span>
                  </div>

                  <div className="order-footer-actions">
                    <Link
                      to={`/events/${order.event_id || order.id}`}
                      className="btn btn-secondary btn-sm flex items-center gap-1.5"
                      title="Xem chi tiết trang sự kiện"
                    >
                      <Icon name="eye" size="xs" ariaHidden />
                      <span>Xem sự kiện</span>
                    </Link>

                    {(statusInfo.isTicketActive || order.status === 'COMPLETED' || order.status === 'PAID') && (
                      <Link
                        to={`/orders/${order.id}/receipt`}
                        className="btn btn-secondary btn-sm flex items-center gap-1.5"
                        title="Xem & in biên lai điện tử"
                      >
                        <Icon name="file-text" size="xs" ariaHidden />
                        <span>Biên lai</span>
                      </Link>
                    )}

                    <button
                      type="button"
                      className="btn btn-secondary btn-sm flex items-center gap-1.5"
                      onClick={() => setReportTargetOrder(order)}
                      title="Báo cáo sự cố hoặc khiếu nại lên Admin"
                    >
                      <Icon name="shield" size="xs" ariaHidden />
                      <span>Báo cáo</span>
                    </button>

                    {isPending && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm flex items-center gap-1.5 font-bold shadow-sm shadow-teal-500/20"
                        onClick={() => handleResumePayment(order)}
                        disabled={resumingOrderId === order.id}
                        title="Tiếp tục thanh toán đơn hàng này"
                      >
                        <Icon name="credit-card" size="xs" ariaHidden />
                        <span>{resumingOrderId === order.id ? 'Đang mở...' : 'Tiếp tục thanh toán'}</span>
                      </button>
                    )}

                    {statusInfo.isRefundable && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm refund-trigger-btn flex items-center gap-1.5"
                        onClick={() => setRefundTargetOrder(order)}
                      >
                        <Icon name="refresh" size="xs" ariaHidden />
                        <span>Hủy vé</span>
                      </button>
                    )}

                    {(order.status === 'EXPIRED' || order.status === 'CANCELLED') && (
                      <Link
                        to={`/events/${order.event_id || order.id}`}
                        className="btn btn-primary btn-sm btn-reorder flex items-center gap-1.5 font-bold"
                        title="Đặt lại vé cho sự kiện này"
                      >
                        <Icon name="ticket" size="xs" ariaHidden />
                        <span>Đặt lại vé</span>
                      </Link>
                    )}
                  </div>
                </div>
            </article>
          );
        })}
      </div>

      {/* Pagination for 50+ Orders */}
      {orderVisibleCount < targetOrders.length && (
        <div className="text-center mt-xl">
          <p className="muted text-sm mb-075">
            Đang hiển thị {displayedOrders.length} trên tổng số {targetOrders.length} đơn hàng
          </p>
          <div className="flex justify-center gap-sm">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setOrderVisibleCount((prev) => prev + 10)}
            >
              + Xem thêm 10 đơn hàng
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setOrderVisibleCount(targetOrders.length)}
            >
              Xem tất cả ({targetOrders.length})
            </button>
          </div>
        </div>
      )}

      {/* Self-service Refund Modal with reusable <Modal> */}
      <Modal
        isOpen={Boolean(refundTargetOrder)}
        onClose={() => { if (!refunding) setRefundTargetOrder(null); }}
        title="Xác nhận hủy vé & hoàn tiền"
        footer={
          <div className="flex justify-end gap-sm w-full">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={refunding}
              onClick={() => setRefundTargetOrder(null)}
            >
              Quay lại
            </button>
            <button
              type="button"
              className="btn btn-danger"
              disabled={refunding}
              onClick={handleConfirmRefund}
            >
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
            {refundError && (
              <div className="alert alert-error" role="alert">
                {refundError}
              </div>
            )}

            <div className="refund-policy-summary">
              <h4 className="font-bold text-sm mb-xs">Thông tin hoàn vé:</h4>
              <ul className="text-sm muted space-y-1">
                <li>• Đơn hàng: <strong>{refundTargetOrder.orderShortId || refundTargetOrder.id}</strong></li>
                <li>• Tổng tiền hoàn: <strong>{money(refundTargetOrder.total)}</strong></li>
                <li>• Điều kiện thời gian: Thực hiện trước ngày diễn ra sự kiện ít nhất 3 ngày.</li>
                <li>• Phương thức hoàn: Hoàn về tài khoản thanh toán ban đầu.</li>
                <li>• Thu hồi vé: Mã QR và chỗ ngồi sẽ bị vô hiệu hóa sau khi hủy.</li>
              </ul>
            </div>

            <div className="form-group mb-0">
              <label htmlFor="refundReasonSelect" className="form-label font-semibold">
                Lý do yêu cầu hủy vé & hoàn tiền:
              </label>
              <select
                id="refundReasonSelect"
                required
                className="select"
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                disabled={refunding}
              >
                <option value="Bận việc đột xuất không thể tham dự">Bận việc đột xuất không thể tham dự</option>
                <option value="Thay đổi lịch trình công tác / du lịch">Thay đổi lịch trình công tác / du lịch</option>
                <option value="Đặt nhầm hạng vé / số lượng">Đặt nhầm hạng vé / số lượng</option>
                <option value="Lý do sức khỏe">Lý do sức khỏe</option>
                <option value="Khác">Lý do khác</option>
              </select>
            </div>
          </div>
        )}
      </Modal>

      {/* Attendee Report Modal */}
      {reportTargetOrder && (
        <ReportModal
          isOpen={Boolean(reportTargetOrder)}
          onClose={() => setReportTargetOrder(null)}
          targetType="EVENT"
          targetId={reportTargetOrder.event_id || reportTargetOrder.id}
          targetTitle={`Đơn #${reportTargetOrder.orderShortId || reportTargetOrder.id} - ${reportTargetOrder.event_title || 'Sự kiện'}`}
          onSuccess={() => setRefundNotice('Báo cáo của bạn đã được gửi thành công đến Ban Quản Trị!')}
        />
      )}

      {/* QR Code Zoom Modal for Entrance Gate Scanning */}
      {zoomTargetTicket && (
        <Modal
          isOpen={Boolean(zoomTargetTicket)}
          onClose={() => setZoomTargetTicket(null)}
          title="Mã vé QR Check-in Sự Kiện"
          footer={
            <div className="flex justify-between items-center w-full">
              <span className="text-xs text-muted">Xuất trình mã này tại quầy check-in cổng</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setZoomTargetTicket(null)}
              >
                Đóng
              </button>
            </div>
          }
        >
          <div className="qr-modal-container">
            <h3 className="font-bold text-base mb-1">{zoomTargetTicket.eventTitle}</h3>
            <p className="text-xs text-muted mb-3">
              {zoomTargetTicket.attendeeName} · <span className="font-semibold">{zoomTargetTicket.tierName}</span>
            </p>

            <div className="qr-modal-frame">
              <QrCodeSvg value={zoomTargetTicket.code} size={220} />
            </div>

            <div className="qr-modal-code">
              {zoomTargetTicket.code}
            </div>

            <p className="qr-modal-hint">
              Mã QR có giá trị check-in một lần duy nhất tại cổng vào của sự kiện. Vui lòng tăng độ sáng màn hình khi quét.
            </p>
          </div>
        </Modal>
      )}
      {/* VietQR / VNPay Gateway Modal */}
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
          setSimPaymentTarget(null);
          await loadOrders();
        }}
      />
    </div>
  );
};

export default MyTicketsPage;
