import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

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
  ); // [{ tier, quantity }]
  const [promoCode, setPromoCode] = useState(() => initialStored?.promoCode || '');
  const [appliedPromo, setAppliedPromo] = useState(() => initialStored?.appliedPromo || null);
  const [discountAmount, setDiscountAmount] = useState(() => Number(initialStored?.discountAmount || 0));

  // Reservation state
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

  // Persist booking hold across browser refreshes
  useEffect(() => {
    try {
      if (!selectedTickets.length && !activeOrder) {
        sessionStorage.removeItem(BOOKING_STORAGE_KEY);
        return;
      }
      sessionStorage.setItem(
        BOOKING_STORAGE_KEY,
        JSON.stringify({
          selectedEventId,
          selectedTickets,
          promoCode,
          appliedPromo,
          discountAmount,
          activeOrder,
          expiresAt,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [selectedEventId, selectedTickets, promoCode, appliedPromo, discountAmount, activeOrder, expiresAt]);

  // Compute subtotal in minor units (cents)
  const subtotal = selectedTickets.reduce((sum, item) => sum + (item.tier.price * item.quantity), 0);
  const total = Math.max(0, subtotal - discountAmount);

  // Countdown timer for 15m order hold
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
        // Automatically release backend inventory when timer expires
        if (activeOrder?.id) {
          let tokenToSend = activeOrder.token || activeOrder.session_token || guestToken || null;
          if (!tokenToSend) {
            try {
              tokenToSend = sessionStorage.getItem('tf_active_guest_token') || null;
            } catch {}
          }
          api.orders.cancel(activeOrder.id, {}, tokenToSend).catch(() => {});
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
        normalizedEventId != null &&
        selectedEventId != null &&
        Number(selectedEventId) !== normalizedEventId;

      const base = switchingEvent ? [] : prev;
      if (switchingEvent) {
        setAppliedPromo(null);
        setPromoCode('');
        setDiscountAmount(0);
        setActiveOrder(null);
        setExpiresAt(null);
      }

      if (normalizedEventId != null) {
        setSelectedEventId(normalizedEventId);
      }

      const filtered = base.filter((item) => item.tier.id !== tier.id);
      const updated = qty > 0 ? [...filtered, { tier, quantity: qty }] : filtered;

      if (updated.length === 0) {
        setAppliedPromo(null);
        setPromoCode('');
        setDiscountAmount(0);
      } else if (!switchingEvent && appliedPromo) {
        const newSub = updated.reduce((sum, item) => sum + item.tier.price * item.quantity, 0);
        const discountVal = Number(appliedPromo.discount ?? appliedPromo.discount_amount ?? 0);
        if (appliedPromo.discount_type === 'PERCENTAGE') {
          setDiscountAmount(Math.floor((newSub * discountVal) / 100));
        } else {
          setDiscountAmount(Math.min(newSub, discountVal));
        }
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
    const res = await api.post(`/events/${eventId}/promos/validate`, {
      code,
      subtotal,
    });
    if (res.valid) {
      setAppliedPromo(res.promo);
      setDiscountAmount(res.discount);
      setPromoCode(code);
    }
    return res;
  };

  const _executeReservation = async ({ eventId, itemsToReserve, ticketSelection, nextPromo = '', nextDiscount = 0, eventMeta = null }) => {
    const res = await api.post(`/public/events/${eventId}/order`, {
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

    const orderData = {
      ...(res.order || {}),
      id: res.orderId,
      event_id: Number(eventId),
      event_title: res.order?.event_title || eventMeta?.title || 'Sự kiện Ticketflow',
      event_location: res.order?.event_location || eventMeta?.location || '',
      event_date: res.order?.event_date || res.order?.starts_at || eventMeta?.starts_at || null,
      orderShortId: res.orderShortId,
      session_token: token,
      guest_session_token: token,
    };

    setSelectedEventId(Number(eventId));
    setSelectedTickets(ticketSelection);
    setPromoCode(nextPromo || '');
    setDiscountAmount(Number(res.order?.discount_amount ?? nextDiscount ?? 0));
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
      eventMeta,
    });
  };

  const finalizeCheckout = async (orderId, buyer, attendees, paymentMethod = 'VNPAY') => {
    const token =
      guestToken ||
      activeOrder?.session_token ||
      (typeof sessionStorage !== 'undefined' ? (sessionStorage.getItem(`tf_guest_token_${orderId}`) || sessionStorage.getItem('tf_active_guest_token')) : null);

    const res = await (api.orders.checkout
      ? api.orders.checkout(orderId, { buyer, attendees, payment_method: paymentMethod }, token)
      : api.post(`/orders/${orderId}/checkout`, {
          buyer,
          attendees,
          payment_method: paymentMethod,
          order_token: token,
          session_token: token,
        }));

    const finalOrder = res.order || { id: orderId, session_token: token };
    setActiveOrder({ ...finalOrder, session_token: token });
    setExpiresAt(null);
    return { ...res, order: { ...finalOrder, session_token: token }, session_token: token };
  };

  const cancelActiveOrder = async (orderId) => {
    const targetId = orderId || activeOrder?.id;
    if (!targetId) return;
    const token =
      guestToken ||
      activeOrder?.session_token ||
      (typeof sessionStorage !== 'undefined' ? (sessionStorage.getItem(`tf_guest_token_${targetId}`) || sessionStorage.getItem('tf_active_guest_token')) : null);

    const res = await (api.orders.cancel
      ? api.orders.cancel(targetId, {}, token)
      : api.post(`/orders/${targetId}/cancel`, { order_token: token }));

    clearBooking();
    return res;
  };

  const initiatePayment = async (orderId, paymentMethod = 'VNPAY') => {
    const targetId = orderId || activeOrder?.id;
    if (!targetId) throw new Error('Order ID required');
    const token =
      guestToken ||
      activeOrder?.session_token ||
      (typeof sessionStorage !== 'undefined' ? (sessionStorage.getItem(`tf_guest_token_${targetId}`) || sessionStorage.getItem('tf_active_guest_token')) : null);

    const res = await (api.orders.processPayment
      ? api.orders.processPayment(targetId, { gateway: paymentMethod, payment_method: paymentMethod }, token)
      : api.post(`/orders/${targetId}/payment`, { gateway: paymentMethod, payment_method: paymentMethod, order_token: token }));

    return res;
  };

  return (
    <BookingContext.Provider
      value={{
        selectedEventId,
        selectedTickets,
        cartItems: selectedTickets,
        guestToken,
        updateQuantity,
        clearBooking,
        clearCart: clearBooking,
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
  if (!context) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return context;
};

export default BookingContext;
