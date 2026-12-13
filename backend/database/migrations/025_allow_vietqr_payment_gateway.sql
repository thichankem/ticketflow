-- ============================================================================
-- TicketFlow Migration 025: Allow VIETQR & PAYOS in orders.payment_gateway
-- ============================================================================

ALTER TABLE public.orders
  DROP CONSTRAINT IF EXISTS chk_orders_payment_gateway;

ALTER TABLE public.orders
  ADD CONSTRAINT chk_orders_payment_gateway
  CHECK (
    payment_gateway IS NULL OR
    (payment_gateway)::text = ANY ((ARRAY[
      'VNPAY'::character varying,
      'VIETQR'::character varying,
      'PAYOS'::character varying,
      'MOMO'::character varying,
      'STRIPE'::character varying,
      'CARD'::character varying,
      'CREDIT_CARD'::character varying,
      'COMPLIMENTARY'::character varying,
      'GATEWAY_ONLINE'::character varying,
      'ONLINE_SANDBOX'::character varying,
      'FREE'::character varying,
      'OFFLINE'::character varying,
      'SANDBOX'::character varying,
      'MOCK'::character varying,
      'TEST'::character varying
    ])::text[])
  );
