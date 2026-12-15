import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import { getStoredGuestToken } from '../utils/display';

const BookingContext = createContext(null);
const BOOKING_STORAGE_KEY = 'tf_booking_state_v1';

const readStoredBooking = () => {
  try {
    const raw = sessionStorage.getItem(BOOKING_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.expiresAt && new Date(parsed.expiresAt).getTime() <= Date.now()) {
      sessionStorage.removeItem(BOOKING_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
};

export const BookingProvider = ({ children }) => {
  const initialStored = readStoredBooking();
  const [selectedEventId, setSelectedEventId] = useState(() => initialStored?.selectedEventId || null);
  const [selectedTickets, setSelectedTickets] = useState(() =>
    Array.isArray(initialStored?.selectedTickets) ? initialStored.selectedTickets : []
  );
  const [promoCode, setPromoCode] = useState(() => initialStored?.promoCode || '');
  const [appliedPromo, setAppliedPromo] = useState(() => initialStored?.appliedPromo || null);
  const [discountAmount, setDiscountAmount] = useState(() => Number(initialStored?.discountAmount || 0));
  const [activeOrder, setActiveOrder] = useState(() => initialStored?.activeOrder || null);
  const [guestToken, setGuestToken] = useState(() => {
    try {
      return sessionStorage.getItem('tf_active_guest_token') || null;
    } catch {
      return null;
    }
  });
  const [expiresAt, setExpiresAt] = useState(() => initialStored?.expiresAt || null);
  const [remainingSeconds, setRemainingSeconds] = useState(() => {
    if (!initialStored?.expiresAt) return 0;
    return Math.max(0, Math.floor((new Date(initialStored.expiresAt).getTime() - Date.now()) / 1000));
  });

  useEffect(() => {
    try {
      if (!selectedTickets.length && !activeOrder) {
        sessionStorage.removeItem(BOOKING_STORAGE_KEY);
        return;
      }
      sessionStorage.setItem(
        BOOKING_STORAGE_KEY,
        JSON.stringify({ selectedEventId, selectedTickets, promoCode, appliedPromo, discountAmount, activeOrder, expiresAt })
      );
    } catch {}
  }, [selectedEventId, selectedTickets, promoCode, appliedPromo, discountAmount, activeOrder, expiresAt]);

  const subtotal = selectedTickets.reduce((sum, item) => sum + item.tier.price * item.quantity, 0);
  const total = Math.max(0, subtotal - discountAmount);

  const resolveOrderToken = (orderId) =>
    getStoredGuestToken(orderId, guestToken || activeOrder?.session_token || activeOrder?.token);

  useEffect(() => {
    if (!expiresAt) {
      setRemainingSeconds(0);
      return;
    }
    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000));
      setRemainingSeconds(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
        if (activeOrder?.id) {
          api.orders.cancel(activeOrder.id, {}, resolveOrderToken(activeOrder.id)).catch(() => {});
          try {
            sessionStorage.removeItem('tf_active_guest_token');
          } catch {}
        }
        setActiveOrder(null);
        setExpiresAt(null);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [expiresAt, activeOrder, guestToken]);

  const updateQuantity = (tier, quantity, eventId = null) => {
    const qty = parseInt(quantity, 10) || 0;
    const normalizedEventId = eventId != null ? Number(eventId) : (tier?.event_id != null ? Number(tier.event_id) : null);

    setSelectedTickets((prev) => {
      const switchingEvent =
        normalizedEventId != null && selectedEventId != null && Number(selectedEventId) !== normalizedEventId;
      const base = switchingEvent ? [] : prev;

      if (switchingEvent) {
        setAppliedPromo(null);
        setPromoCode('');
        setDiscountAmount(0);
        setActiveOrder(null);
        setExpiresAt(null);
      }
      if (normalizedEventId != null) setSelectedEventId(normalizedEventId);

      const updated = qty > 0
        ? [...base.filter((item) => item.tier.id !== tier.id), { tier, quantity: qty }]
        : base.filter((item) => item.tier.id !== tier.id);

      if (updated.length === 0) {
        setAppliedPromo(null);
        setPromoCode('');
        setDiscountAmount(0);
      } else if (!switchingEvent && appliedPromo) {
        const newSub = updated.reduce((sum, item) => sum + item.tier.price * item.quantity, 0);
        const discountVal = Number(appliedPromo.discount ?? appliedPromo.discount_amount ?? 0);
        setDiscountAmount(
          appliedPromo.discount_type === 'PERCENTAGE'
            ? Math.floor((newSub * discountVal) / 100)
            : Math.min(newSub, discountVal)
        );
      }
      return updated;
    });
  };

  const clearBooking = () => {
    setSelectedEventId(null);
    setSelectedTickets([]);
    setPromoCode('');
    setAppliedPromo(null);
    setDiscountAmount(0);
    setActiveOrder(null);
    setExpiresAt(null);
    try {
      sessionStorage.removeItem(BOOKING_STORAGE_KEY);
    } catch {}
  };

  const applyPromoCode = async (eventId, code) => {
    if (!code) return;
    const res = await api.events.validatePromo(eventId, { code, subtotal });
    if (res.valid) {
      setAppliedPromo(res.promo);
      setDiscountAmount(res.discount);
      setPromoCode(code);
    }
    return res;
  };

  const _executeReservation = async ({ eventId, itemsToReserve, ticketSelection, nextPromo = '', nextDiscount = 0, resetAppliedPromo = false, eventMeta = null }) => {
    const res = await api.orders.reserve(eventId, {
      items: itemsToReserve,
      promo_code: nextPromo || undefined,
    });

    const token = res.session_token || res.guest_session_token || res.order?.session_token || res.order?.guest_session_token;
    if (token) {
      setGuestToken(token);
      try {
        sessionStorage.setItem(`tf_guest_token_${res.orderId}`, token);
        sessionStorage.setItem('tf_active_guest_token', token);
      } catch {}
    }

    const authoritativeDiscount = Number(res.discount ?? res.order?.discount_amount ?? nextDiscount ?? 0);
    const orderData = {
      ...(res.order || {}),
      id: res.orderId,
      event_id: Number(eventId),
      event_title: res.order?.event_title || eventMeta?.title || 'Sự kiện Ticketflow',
      event_location: res.order?.event_location || eventMeta?.location || '',
      event_date: res.order?.event_date || res.order?.starts_at || eventMeta?.starts_at || null,
      subtotal: res.subtotal ?? res.order?.subtotal,
      discount: authoritativeDiscount,
      total: res.total ?? res.order?.total,
      orderShortId: res.orderShortId,
      session_token: token,
      guest_session_token: token,
    };

    setSelectedEventId(Number(eventId));
    setSelectedTickets(ticketSelection);
    setPromoCode(nextPromo || '');
    if (resetAppliedPromo || !nextPromo) {
      setAppliedPromo(null);
    }
    setDiscountAmount(authoritativeDiscount);
    setActiveOrder(orderData);
    setExpiresAt(res.expires_at);
    return { ...res, order: orderData, session_token: token };
  };

  const reserveTickets = async (eventId, eventMeta = null) => {
    if (selectedTickets.length === 0) {
      throw new Error('Please select at least one ticket');
    }

    const items = selectedTickets.map((item) => ({
      ticket_tier_id: item.tier.id,
      quantity: item.quantity,
    }));

    return _executeReservation({
      eventId,
      itemsToReserve: items,
      ticketSelection: selectedTickets,
      nextPromo: promoCode,
      nextDiscount: discountAmount,
      eventMeta,
    });
  };

  const reserveDirectSelection = async ({ eventId, tierId, tierName, unitPrice, quantity, promoCode: nextPromo = '', discountAmount: nextDiscount = 0, eventMeta = null }) => {
    const qty = Math.max(1, Number(quantity || 1));
    const ticketSelection = [
      {
        tier: {
          id: Number(tierId),
          name: tierName,
          title: tierName,
          price: Number(unitPrice || 0),
          event_id: Number(eventId),
        },
        quantity: qty,
      },
    ];
    return _executeReservation({
      eventId,
      itemsToReserve: [{ ticket_tier_id: Number(tierId), quantity: qty }],
      ticketSelection,
      nextPromo: nextPromo || '',
      nextDiscount,
      resetAppliedPromo: true,
      eventMeta,
    });
  };

  const finalizeCheckout = async (orderId, buyer, attendees, paymentMethod = 'VNPAY') => {
    const token = resolveOrderToken(orderId);
    const res = await api.orders.checkout(orderId, { buyer, attendees, payment_method: paymentMethod }, token);
    const finalOrder = res.order || { id: orderId, session_token: token };
    setActiveOrder({ ...finalOrder, session_token: token });
    setExpiresAt(null);
    return { ...res, order: { ...finalOrder, session_token: token }, session_token: token };
  };

  const cancelActiveOrder = async (orderId) => {
    const targetId = orderId || activeOrder?.id;
    if (!targetId) return;
    const res = await api.orders.cancel(targetId, {}, resolveOrderToken(targetId));
    clearBooking();
    return res;
  };

  const initiatePayment = (orderId, paymentMethod = 'VNPAY') => {
    const targetId = orderId || activeOrder?.id;
    if (!targetId) throw new Error('Order ID required');
    return api.orders.processPayment(
      targetId,
      { gateway: paymentMethod, payment_method: paymentMethod },
      resolveOrderToken(targetId)
    );
  };

  return (
    <BookingContext.Provider
      value={{
        selectedEventId,
        selectedTickets,
        guestToken,
        updateQuantity,
        clearBooking,
        subtotal,
        discountAmount,
        total,
        promoCode,
        appliedPromo,
        applyPromoCode,
        activeOrder,
        expiresAt,
        remainingSeconds,
        reserveTickets,
        reserveDirectSelection,
        finalizeCheckout,
        cancelActiveOrder,
        initiatePayment,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (!context) throw new Error('useBooking must be used within a BookingProvider');
  return context;
};
