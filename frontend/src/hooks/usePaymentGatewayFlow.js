import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { getStoredGuestToken, updateLocalOrder } from '../utils/display';
import { useWindowReturn } from '../utils/blocks';

/**
 * Manages post-checkout payment gateway flow (VietQR, VNPay Sandbox, PayOS Live),
 * return-to-tab checks, and passive gateway status polling.
 */
export function usePaymentGatewayFlow({
  user,
  activeOrder,
  guestToken,
  paymentMethod,
  initiatePayment,
  clearBooking,
  toast,
  onError,
}) {
  const [completedResult, setCompletedResult] = useState(null);
  const [pendingTimer, setPendingTimer] = useState(15 * 60);
  const [isAwaitingGateway, setIsAwaitingGateway] = useState(false);
  const [isAutoConfirming, setIsAutoConfirming] = useState(false);
  const [gatewayModalOpen, setGatewayModalOpen] = useState(false);
  const [paymentCancelledInfo, setPaymentCancelledInfo] = useState(null);

  useEffect(() => {
    if (completedResult) window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [completedResult]);

  useEffect(() => {
    if (!completedResult?.isPendingPayment) return;
    const interval = setInterval(() => setPendingTimer((prev) => Math.max(0, prev - 1)), 1000);
    return () => clearInterval(interval);
  }, [completedResult?.isPendingPayment]);

  const applyPaidResult = useCallback(
    (confirmedOrder, attendeesOverride) => {
      setCompletedResult((prev) => ({
        ...prev,
        order: { ...prev?.order, ...confirmedOrder, status: 'COMPLETED', payment_status: 'PAID' },
        attendees: attendeesOverride || confirmedOrder?.attendees || prev?.attendees,
        isPendingPayment: false,
        status: 'PAID',
      }));
      clearBooking?.();
    },
    [clearBooking]
  );

  const confirmOrderPayment = useCallback(
    async (orderId, { status = 'SUCCESS', bankCode = 'NCB', silent = false } = {}) => {
      if (!orderId || isAutoConfirming) return;
      setIsAutoConfirming(true);
      try {
        const token = getStoredGuestToken(orderId, completedResult?.session_token || guestToken);
        const activeMethod = completedResult?.paymentMethod || paymentMethod || 'VNPAY';
        const simRes = await api.orders.simulatePayment(orderId, token, {
          status,
          bank_code: bankCode,
          payment_method: activeMethod,
        });

        if (status === 'FAILED' || simRes?.cancelled) {
          sessionStorage.removeItem(`tf_awaiting_payment_${orderId}`);
          setIsAwaitingGateway(false);
          setGatewayModalOpen(false);
          if (user?.id) updateLocalOrder(user.id, orderId, (o) => ({ ...o, status: 'CANCELLED' }));
          clearBooking?.();
          setPaymentCancelledInfo({
            orderId,
            orderCode: completedResult?.order?.orderShortId || `TF-ORD-${orderId}`,
            eventId: completedResult?.order?.event_id || activeOrder?.event_id,
            message: simRes?.message || 'Giao dịch thanh toán đã bị hủy. Hệ thống đã giải phóng toàn bộ vé đang giữ.',
          });
          toast.info('Giao dịch đã hủy. Vé đang giữ đã được hoàn lại kho sự kiện.', 'Thanh toán thất bại');
          return;
        }

        if (simRes?.success || simRes?.order?.status === 'PAID' || simRes?.order?.status === 'COMPLETED') {
          sessionStorage.removeItem(`tf_awaiting_payment_${orderId}`);
          setIsAwaitingGateway(false);
          setGatewayModalOpen(false);
          if (user?.id) {
            updateLocalOrder(user.id, orderId, (o) => ({ ...o, status: 'PAID', attendees: simRes.attendees || o.attendees }));
          }
          if (!silent) {
            toast.success('Thanh toán VNPay thành công! Vé điện tử của bạn đã được kích hoạt.', 'Thanh toán hoàn tất');
          }
          applyPaidResult(simRes.order || completedResult?.order, simRes.attendees);
        }
      } catch (err) {
        toast.error(err.message || 'Không thể xác thực thanh toán. Vui lòng thử lại.', 'Lỗi giao dịch');
      } finally {
        setIsAutoConfirming(false);
      }
    },
    [isAutoConfirming, completedResult, guestToken, paymentMethod, user?.id, activeOrder?.event_id, clearBooking, toast, applyPaidResult]
  );

  const checkLiveGatewayStatus = useCallback(
    async (orderId, showPendingNotice = true) => {
      if (!orderId) return false;
      try {
        const token = getStoredGuestToken(orderId, completedResult?.session_token || guestToken);
        const statusRes = await api.orders.getPaymentStatus(orderId, token).catch(() => null);
        let st = (statusRes?.status || '').toUpperCase();
        let orderRes = null;

        if (st === 'PAID' || st === 'COMPLETED' || st === 'CONFIRMED' || !statusRes) {
          orderRes = await api.orders.getById(orderId, token);
          st = (orderRes?.status || orderRes?.order?.status || st || '').toUpperCase();
        }

        if (st === 'PAID' || st === 'COMPLETED' || st === 'CONFIRMED') {
          sessionStorage.removeItem(`tf_awaiting_payment_${orderId}`);
          setIsAwaitingGateway(false);
          setGatewayModalOpen(false);
          toast.success('Đã xác nhận thanh toán thành công! Vé điện tử đã sẵn sàng.', 'Thanh toán hoàn tất');
          applyPaidResult(orderRes?.order || orderRes, orderRes?.attendees);
          return true;
        }
        if (st === 'CANCELLED' || st === 'EXPIRED') {
          setIsAwaitingGateway(false);
          setGatewayModalOpen(false);
          clearBooking?.();
          setPaymentCancelledInfo({
            orderId,
            orderCode: orderRes?.orderShortId || completedResult?.order?.orderShortId || `TF-ORD-${orderId}`,
            eventId: orderRes?.event_id || completedResult?.order?.event_id,
            message: 'Đơn hàng đã hết hạn hoặc bị hủy trên cổng thanh toán.',
          });
          return true;
        }
        if (showPendingNotice) {
          toast.info('Chưa ghi nhận giao dịch mới. Hệ thống vẫn đang tự động kiểm tra...', 'Chưa ghi nhận thanh toán');
        }
        return false;
      } catch {
        return false;
      }
    },
    [completedResult?.session_token, completedResult?.order?.orderShortId, completedResult?.order?.event_id, guestToken, clearBooking, toast, applyPaidResult]
  );

  const handleOpenGateway = useCallback(async () => {
    const orderId = completedResult?.order?.id;
    const method = completedResult?.paymentMethod || paymentMethod || 'VIETQR';
    try {
      let targetUrl = completedResult?.payment_url;
      let gatewayMode = completedResult?.gateway_mode;
      let vietqrData = completedResult?.vietqr;
      if (!gatewayMode || (method === 'VIETQR' && !vietqrData)) {
        const payRes = await initiatePayment(orderId, method);
        if (payRes?.payment_url) targetUrl = payRes.payment_url;
        if (payRes?.gateway_mode) gatewayMode = payRes.gateway_mode;
        if (payRes?.vietqr) vietqrData = payRes.vietqr;
        setCompletedResult((prev) => ({
          ...prev,
          payment_url: targetUrl || prev?.payment_url,
          gateway_mode: gatewayMode || prev?.gateway_mode,
          vietqr: vietqrData || prev?.vietqr,
        }));
      }

      if (gatewayMode === 'VNPAY_SANDBOX' && targetUrl) {
        setIsAwaitingGateway(true);
        if (orderId) sessionStorage.setItem(`tf_awaiting_payment_${orderId}`, 'true');
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
        toast.info('Đã mở cổng VNPay Sandbox. Sau khi hoàn tất trên VNPay, hãy quay lại hoặc bấm Kiểm tra trạng thái.', 'Thanh toán VNPay');
        return;
      }

      if (gatewayMode === 'PAYOS_LIVE') setIsAwaitingGateway(true);
      setGatewayModalOpen(true);
    } catch (err) {
      onError?.('Không thể mở cổng thanh toán: ' + (err.message || 'Lỗi kết nối'));
    }
  }, [completedResult, paymentMethod, initiatePayment, toast, onError]);

  const isLiveGateway = completedResult?.gateway_mode === 'VNPAY_SANDBOX' || completedResult?.gateway_mode === 'PAYOS_LIVE';

  useWindowReturn(() => {
    const orderId = completedResult?.order?.id;
    if (orderId && isLiveGateway && isAwaitingGateway) {
      checkLiveGatewayStatus(orderId, false);
    }
  }, Boolean(completedResult?.isPendingPayment && completedResult?.order?.id && isLiveGateway));

  useEffect(() => {
    if (!completedResult?.isPendingPayment || !completedResult?.order?.id || !isLiveGateway || !isAwaitingGateway) return;
    const orderId = completedResult.order.id;
    let pollCount = 0;
    const interval = setInterval(async () => {
      if (++pollCount > 100) {
        clearInterval(interval);
        return;
      }
      if (await checkLiveGatewayStatus(orderId, false)) clearInterval(interval);
    }, 3000);
    return () => clearInterval(interval);
  }, [completedResult?.isPendingPayment, completedResult?.order?.id, isLiveGateway, isAwaitingGateway, checkLiveGatewayStatus]);

  return {
    completedResult,
    setCompletedResult,
    pendingTimer,
    isAwaitingGateway,
    setIsAwaitingGateway,
    isAutoConfirming,
    gatewayModalOpen,
    setGatewayModalOpen,
    paymentCancelledInfo,
    confirmOrderPayment,
    checkLiveGatewayStatus,
    handleOpenGateway,
  };
}

export default usePaymentGatewayFlow;
