-- ============================================================================
-- TicketFlow Migration: 021_sync_schema_with_codebase.sql
-- Description:
--   1. Thêm cột thiếu cho users, organizers, news_posts, orders
--   2. DROP toàn bộ bảng/object không dùng (retired, legacy, zombie)
--   3. Backfill payment_status, payment_gateway, currency sang chuẩn SPEC
--   4. Tối ưu indexes cho các query thực tế
--
-- Phân tích từ: tất cả *.service.js, *.controller.js, *.routes.js + SPEC.md v3.3.0
-- ============================================================================

-- ============================================================================
-- PHẦN A: THÊM CỘT THIẾU
-- ============================================================================

-- A1. users: avatar_url + description
--     auth.service.js dùng SELECT avatar_url, description và UPDATE avatar_url, description
ALTER TABLE "public"."users"
  ADD COLUMN IF NOT EXISTS avatar_url TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS description TEXT DEFAULT NULL;

-- A2. organizers: avatar_url
--     auth.service.js: UPDATE organizers SET avatar_url = ... khi sync profile BTC
ALTER TABLE "public"."organizers"
  ADD COLUMN IF NOT EXISTS avatar_url TEXT DEFAULT NULL;

-- A3. news_posts: author_role
--     news.service.js seed data có trường này; cần filter ORGANIZER vs ADMIN
ALTER TABLE "public"."news_posts"
  ADD COLUMN IF NOT EXISTS author_role VARCHAR(30) DEFAULT 'ORGANIZER';

-- A4. orders: updated_at (migration 001 thiếu, nhưng INSERT code dùng)
ALTER TABLE "public"."orders"
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;

UPDATE "public"."orders" SET updated_at = created_at WHERE updated_at IS NULL;

-- ============================================================================
-- PHẦN B: DROP BẢNG KHÔNG DÙNG (CHỈ DROP AUDIT VÀ ESCROW PAYOUTS THỪA)
-- ============================================================================

-- B1. currency_normalization_audit
DROP TABLE IF EXISTS "public"."currency_normalization_audit" CASCADE;

-- B2. escrow_payouts
DROP TABLE IF EXISTS "public"."escrow_payouts" CASCADE;

-- ============================================================================
-- PHẦN C: BACKFILL DATA CHO ĐÚNG CHUẨN SPEC
-- ============================================================================

-- C1. accounts.currency_code: 'USD' → 'VND'
--     auth.service.js INSERT accounts dùng 'VND'; migration 001 default 'USD' là sai
ALTER TABLE "public"."accounts" ALTER COLUMN currency_code SET DEFAULT 'VND';
UPDATE "public"."accounts" SET currency_code = 'VND'
  WHERE currency_code = 'USD' OR currency_code IS NULL;

-- C2. orders.payment_status: chuẩn hóa về SPEC §4.4
--     SPEC: UNPAID | PAYMENT_RECEIVED | NO_PAYMENT_REQUIRED | FAILED | REFUNDED
--     Migration 001: AWAITING_PAYMENT, AWAITING_OFFLINE_PAYMENT, PAYMENT_FAILED
UPDATE "public"."orders" SET payment_status = 'UNPAID'
  WHERE payment_status IN ('AWAITING_PAYMENT', 'AWAITING_OFFLINE_PAYMENT');
UPDATE "public"."orders" SET payment_status = 'FAILED'
  WHERE payment_status = 'PAYMENT_FAILED';

-- C3. orders.payment_gateway: chuẩn hóa về SPEC §4.4
--     SPEC: GATEWAY_ONLINE | ONLINE_SANDBOX | FREE  (cấm OFFLINE)
--     Migration 001: STRIPE, OFFLINE, FREE
UPDATE "public"."orders" SET payment_gateway = 'GATEWAY_ONLINE'
  WHERE payment_gateway IN ('STRIPE', 'VNPAY', 'MOMO');
UPDATE "public"."orders" SET payment_gateway = 'ONLINE_SANDBOX'
  WHERE payment_gateway IN ('SANDBOX', 'MOCK', 'TEST');
UPDATE "public"."orders"
  SET payment_gateway = 'FREE',
      settlement_audit_note = COALESCE(settlement_audit_note, '')
        || '[MIGRATED: OFFLINE payment removed per SPEC Principle 1]'
  WHERE payment_gateway IN ('OFFLINE', 'CASH', 'PAY_LATER');

-- ============================================================================
-- PHẦN D: INDEX TỐI ƯU CHO QUERY THỰC TẾ
-- ============================================================================

-- D1. events: composite index account_id + status (organizer studio queries)
CREATE INDEX IF NOT EXISTS idx_events_account_status
  ON "public"."events"(account_id, status) WHERE deleted_at IS NULL;

-- D2. events: partial index PAUSED (SPEC §3.2 lifecycle)
CREATE INDEX IF NOT EXISTS idx_events_paused
  ON "public"."events"(status) WHERE status = 'PAUSED';

-- D3. orders: user + status (trang "Vé của tôi")
CREATE INDEX IF NOT EXISTS idx_orders_user_status
  ON "public"."orders"(user_id, status) WHERE deleted_at IS NULL;

-- D4. orders: expired orders cleanup (cron job)
CREATE INDEX IF NOT EXISTS idx_orders_expiry
  ON "public"."orders"(reserved_until)
  WHERE status IN ('RESERVED', 'PENDING_PAYMENT');

-- D5. ticket_tiers: active tiers (WHERE deleted_at IS NULL)
CREATE INDEX IF NOT EXISTS idx_ticket_tiers_event_active
  ON "public"."ticket_tiers"(event_id) WHERE deleted_at IS NULL;

-- D6. attendees: barcode QR check-in lookup
CREATE INDEX IF NOT EXISTS idx_attendees_barcode
  ON "public"."attendees"(barcode) WHERE barcode IS NOT NULL;

-- D7. attendees: event + status (organizer attendee list)
CREATE INDEX IF NOT EXISTS idx_attendees_event_active
  ON "public"."attendees"(event_id, status) WHERE status = 'ACTIVE';

-- D8. news_posts: author list (organizer own posts tab)
CREATE INDEX IF NOT EXISTS idx_news_posts_author_pinned
  ON "public"."news_posts"(author_id, is_pinned DESC, created_at DESC);

-- D9. reports: admin PENDING queue
CREATE INDEX IF NOT EXISTS idx_reports_pending
  ON "public"."reports"(created_at DESC) WHERE status = 'PENDING';

-- D10. escrow_accounts: balance reconciliation
CREATE INDEX IF NOT EXISTS idx_escrow_holding
  ON "public"."escrow_accounts"(current_balance) WHERE payout_status = 'HOLDING';
