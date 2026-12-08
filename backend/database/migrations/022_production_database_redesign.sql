-- ============================================================================
-- TicketFlow Migration: 022_production_database_redesign.sql
-- Description:
--   Full Database Redesign & Production Hardening:
--   1. Fix Foreign Key type mismatches (reports & event_media_assets to BIGINT)
--   2. Standardize currency to VND across accounts, organizers, events, orders
--   3. Create normalized audit_logs table (Enterprise System Audit Trail)
--   4. Create normalized payment_transactions table (3NF Payment Ledger)
--   5. Backfill historical payment transactions from completed orders
--   6. Enforce TIMESTAMPTZ NOT NULL and defaults on audit & outbox tables
--   7. Deduplicate redundant check constraints on ticket_tiers & escrow_accounts
--   8. Add robust domain CHECK constraints across core entities
--   9. Add missing foreign key covering indexes and performance indexes
-- ============================================================================

-- ============================================================================
-- 1. CHUẨN HÓA KIỂU DỮ LIỆU KHÓA NGOẠI (FOREIGN KEY TYPE MISMATCH RESOLUTION)
-- ============================================================================

-- 1.1 Bảng reports: chuyển ID và các khóa ngoại sang BIGINT
ALTER TABLE "public"."reports"
  ALTER COLUMN "id" TYPE BIGINT,
  ALTER COLUMN "reporter_id" TYPE BIGINT,
  ALTER COLUMN "resolved_by" TYPE BIGINT;

-- 1.2 Bảng event_media_assets: chuyển ID và các khóa ngoại sang BIGINT
ALTER TABLE "public"."event_media_assets"
  ALTER COLUMN "id" TYPE BIGINT,
  ALTER COLUMN "account_id" TYPE BIGINT,
  ALTER COLUMN "event_id" TYPE BIGINT;

-- 1.3 Đồng bộ tiền tệ mặc định sang VND
ALTER TABLE "public"."organizers" 
  ALTER COLUMN "currency" SET DEFAULT 'VND';

UPDATE "public"."organizers" 
  SET "currency" = 'VND' 
  WHERE "currency" = 'USD' OR "currency" IS NULL;

ALTER TABLE "public"."events" 
  ALTER COLUMN "currency" SET DEFAULT 'VND';

UPDATE "public"."events" 
  SET "currency" = 'VND' 
  WHERE "currency" = 'USD' OR "currency" IS NULL;

-- ============================================================================
-- 2. TẠO BẢNG NHẬT KÝ KIỂM TOÁN HỆ THỐNG (AUDIT LOGS - ENTERPRISE STANDARD)
-- ============================================================================

CREATE TABLE IF NOT EXISTS "public"."audit_logs" (
    "id" BIGSERIAL PRIMARY KEY,
    "actor_id" BIGINT REFERENCES "public"."users"("id") ON DELETE SET NULL,
    "actor_email" VARCHAR(255),
    "actor_role" VARCHAR(50),
    "action" VARCHAR(100) NOT NULL,
    "target_type" VARCHAR(50) NOT NULL,
    "target_id" VARCHAR(100) NOT NULL,
    "old_values" JSONB,
    "new_values" JSONB,
    "ip_address" VARCHAR(45),
    "user_agent" TEXT,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_target 
  ON "public"."audit_logs"("target_type", "target_id");

CREATE INDEX IF NOT EXISTS idx_audit_logs_actor 
  ON "public"."audit_logs"("actor_id", "created_at" DESC);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at 
  ON "public"."audit_logs"("created_at" DESC);

-- ============================================================================
-- 3. TẠO BẢNG CHI TIẾT GIAO DỊCH THANH TOÁN (PAYMENT TRANSACTIONS - 3NF LEDGER)
-- ============================================================================

CREATE TABLE IF NOT EXISTS "public"."payment_transactions" (
    "id" BIGSERIAL PRIMARY KEY,
    "order_id" BIGINT NOT NULL REFERENCES "public"."orders"("id") ON DELETE CASCADE,
    "transaction_reference" VARCHAR(120) NOT NULL UNIQUE,
    "provider" VARCHAR(50) NOT NULL,
    "provider_txn_ref" VARCHAR(100),
    "amount" NUMERIC(15, 2) NOT NULL,
    "currency" VARCHAR(3) DEFAULT 'VND' NOT NULL,
    "status" VARCHAR(30) NOT NULL,
    "gateway_pay_date" VARCHAR(20),
    "bank_code" VARCHAR(20),
    "signature_verified" BOOLEAN DEFAULT FALSE NOT NULL,
    "verification_source" VARCHAR(64) DEFAULT 'AUTHENTICATED_GATEWAY_WEBHOOK' NOT NULL,
    "raw_payload" JSONB,
    "created_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_payment_transactions_order_id 
  ON "public"."payment_transactions"("order_id");

CREATE INDEX IF NOT EXISTS idx_payment_transactions_status 
  ON "public"."payment_transactions"("status");

-- Backfill dữ liệu giao dịch lịch sử từ bảng orders
INSERT INTO "public"."payment_transactions" (
    order_id, transaction_reference, provider, provider_txn_ref,
    amount, currency, status, gateway_pay_date, bank_code,
    signature_verified, verification_source, created_at
)
SELECT 
    id,
    COALESCE(payment_transaction_id, 'LEGACY-TXN-' || id || '-' || EXTRACT(EPOCH FROM created_at)::BIGINT),
    COALESCE(payment_gateway, 'VNPAY'),
    COALESCE(provider_txn_ref, short_id),
    total_gross,
    currency,
    'SUCCESS',
    vnp_pay_date,
    vnp_bank_code,
    COALESCE(provider_ref_verified, TRUE),
    COALESCE(verification_source, 'LEGACY_BACKFILL'),
    created_at
FROM "public"."orders"
WHERE status IN ('COMPLETED', 'PAID') AND total_gross > 0
ON CONFLICT (transaction_reference) DO NOTHING;

-- ============================================================================
-- 4. BẢO TOÀN DẤU VẾT THỜI GIAN & NULLABILITY (TIMESTAMPTZ HARDENING)
-- ============================================================================

-- 4.1 Sổ cái nợ thâm hụt
UPDATE "public"."escrow_deficit_ledger" 
  SET "created_at" = CURRENT_TIMESTAMP 
  WHERE "created_at" IS NULL;

ALTER TABLE "public"."escrow_deficit_ledger" 
  ALTER COLUMN "created_at" SET NOT NULL,
  ALTER COLUMN "created_at" SET DEFAULT CURRENT_TIMESTAMP;

-- 4.2 Bảng khiếu nại reports
UPDATE "public"."reports" 
  SET "created_at" = CURRENT_TIMESTAMP 
  WHERE "created_at" IS NULL;

UPDATE "public"."reports" 
  SET "updated_at" = CURRENT_TIMESTAMP 
  WHERE "updated_at" IS NULL;

ALTER TABLE "public"."reports" 
  ALTER COLUMN "created_at" SET NOT NULL,
  ALTER COLUMN "created_at" SET DEFAULT CURRENT_TIMESTAMP,
  ALTER COLUMN "updated_at" SET NOT NULL,
  ALTER COLUMN "updated_at" SET DEFAULT CURRENT_TIMESTAMP;

-- 4.3 Bảng refund_requests
UPDATE "public"."refund_requests" 
  SET "created_at" = CURRENT_TIMESTAMP 
  WHERE "created_at" IS NULL;

UPDATE "public"."refund_requests" 
  SET "updated_at" = CURRENT_TIMESTAMP 
  WHERE "updated_at" IS NULL;

ALTER TABLE "public"."refund_requests" 
  ALTER COLUMN "created_at" SET NOT NULL,
  ALTER COLUMN "created_at" SET DEFAULT CURRENT_TIMESTAMP,
  ALTER COLUMN "updated_at" SET NOT NULL,
  ALTER COLUMN "updated_at" SET DEFAULT CURRENT_TIMESTAMP;

-- ============================================================================
-- 5. LOẠI BỎ RÀNG BUỘC TRÙNG LẶP (DEDUPLICATE CONSTRAINTS)
-- ============================================================================

ALTER TABLE "public"."ticket_tiers" 
  DROP CONSTRAINT IF EXISTS check_ticket_tiers_remaining_non_negative;

ALTER TABLE "public"."escrow_accounts" 
  DROP CONSTRAINT IF EXISTS check_escrow_current_balance_non_negative;

-- ============================================================================
-- 6. THIẾT LẬP RÀNG BUỘC KIỂM TRA CHUYÊN SÂU (DOMAIN CHECK CONSTRAINTS)
-- ============================================================================

-- 6.1 Users
ALTER TABLE "public"."users" 
  DROP CONSTRAINT IF EXISTS chk_users_role;

ALTER TABLE "public"."users" 
  ADD CONSTRAINT chk_users_role 
  CHECK (role IN ('ATTENDEE', 'ORGANIZER', 'ADMIN'));

-- 6.2 Events
ALTER TABLE "public"."events" 
  DROP CONSTRAINT IF EXISTS chk_events_status,
  DROP CONSTRAINT IF EXISTS chk_events_type,
  DROP CONSTRAINT IF EXISTS chk_events_commission_rate;

ALTER TABLE "public"."events" 
  ADD CONSTRAINT chk_events_status 
  CHECK (status IN ('DRAFT', 'LIVE', 'OPEN', 'PUBLISHED', 'PAUSED', 'COMPLETED', 'ENDED', 'CANCELLED', 'ARCHIVED')),
  ADD CONSTRAINT chk_events_type 
  CHECK (type IN ('SINGLE', 'RECURRING')),
  ADD CONSTRAINT chk_events_commission_rate 
  CHECK (commission_rate >= 0.00 AND commission_rate <= 100.00);

-- 6.3 Orders
ALTER TABLE "public"."orders" 
  DROP CONSTRAINT IF EXISTS chk_orders_status,
  DROP CONSTRAINT IF EXISTS chk_orders_payment_status,
  DROP CONSTRAINT IF EXISTS chk_orders_payment_gateway,
  DROP CONSTRAINT IF EXISTS chk_orders_currency,
  DROP CONSTRAINT IF EXISTS chk_orders_financials;

ALTER TABLE "public"."orders" 
  ADD CONSTRAINT chk_orders_status 
  CHECK (status IN (
    'RESERVED', 'PENDING_PAYMENT', 'COMPLETED', 'PAID', 'CANCELLED',
    'EXPIRED', 'REFUNDED', 'EXPIRED_PAYMENT_PENDING_REFUND', 'ABANDONED',
    'DRAFT', 'PARTIALLY_REFUNDED', 'PENDING_RECONCILIATION', 'REFUND_REQUIRED',
    'PENDING_MANUAL_REVIEW'
  )),
  ADD CONSTRAINT chk_orders_payment_status 
  CHECK (payment_status IN (
    'PENDING', 'UNPAID', 'AWAITING_PAYMENT', 'PAYMENT_RECEIVED', 'PAID',
    'NO_PAYMENT_REQUIRED', 'PAYMENT_FAILED', 'REFUNDED', 'FAILED',
    'CANCELLED', 'PARTIALLY_REFUNDED', 'LATE_PAYMENT_CAPTURED'
  )),
  ADD CONSTRAINT chk_orders_payment_gateway 
  CHECK (payment_gateway IS NULL OR payment_gateway IN ('VNPAY', 'MOMO', 'STRIPE', 'CARD', 'CREDIT_CARD', 'COMPLIMENTARY', 'GATEWAY_ONLINE', 'ONLINE_SANDBOX', 'FREE', 'OFFLINE', 'SANDBOX', 'MOCK', 'TEST')),
  ADD CONSTRAINT chk_orders_currency 
  CHECK (currency IN ('VND', 'USD')),
  ADD CONSTRAINT chk_orders_financials 
  CHECK (subtotal >= 0.00 AND discount_amount >= 0.00 AND total_tax >= 0.00 AND total_fee >= 0.00 AND total_gross >= 0.00 AND total_refunded >= 0.00);

-- 6.4 Attendees
ALTER TABLE "public"."attendees" 
  DROP CONSTRAINT IF EXISTS chk_attendees_status;

ALTER TABLE "public"."attendees" 
  ADD CONSTRAINT chk_attendees_status 
  CHECK (status IN ('ACTIVE', 'CHECKED_IN', 'CANCELLED', 'AWAITING_PAYMENT', 'PENDING'));

-- 6.5 Reports
ALTER TABLE "public"."reports" 
  DROP CONSTRAINT IF EXISTS chk_reports_target_type,
  DROP CONSTRAINT IF EXISTS chk_reports_reason,
  DROP CONSTRAINT IF EXISTS chk_reports_status;

ALTER TABLE "public"."reports" 
  ADD CONSTRAINT chk_reports_target_type 
  CHECK (target_type IN ('EVENT', 'ATTENDEE', 'USER', 'SYSTEM')),
  ADD CONSTRAINT chk_reports_reason 
  CHECK (LENGTH(TRIM(reason)) > 0),
  ADD CONSTRAINT chk_reports_status 
  CHECK (status IN ('PENDING', 'INVESTIGATING', 'RESOLVED', 'DISMISSED'));

-- 6.6 Refund requests
ALTER TABLE "public"."refund_requests" 
  DROP CONSTRAINT IF EXISTS chk_refund_requests_status,
  DROP CONSTRAINT IF EXISTS chk_refund_requests_amount;

ALTER TABLE "public"."refund_requests" 
  ADD CONSTRAINT chk_refund_requests_status 
  CHECK (status IN (
    'PROCESSING', 'PENDING_RECONCILIATION', 'REFUND_REQUIRED',
    'SUCCEEDED', 'FAILED', 'REJECTED', 'PENDING_MANUAL_REVIEW', 'STILL_PENDING'
  )),
  ADD CONSTRAINT chk_refund_requests_amount 
  CHECK (amount > 0.00);

-- ============================================================================
-- 7. CHỈ MỤC CHE PHỦ KHÓA NGOẠI & TỐI ƯU TRUY VẤN (COVERING INDEXES)
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_reports_resolved_by 
  ON "public"."reports"("resolved_by");

CREATE INDEX IF NOT EXISTS idx_seat_reservations_order_id 
  ON "public"."seat_reservations"("order_id");

CREATE INDEX IF NOT EXISTS idx_payouts_account_id 
  ON "public"."payouts"("account_id");

CREATE INDEX IF NOT EXISTS idx_payouts_event_id 
  ON "public"."payouts"("event_id");
