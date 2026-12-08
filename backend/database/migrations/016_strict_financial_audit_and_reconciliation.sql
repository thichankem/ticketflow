-- ============================================================================
-- TicketFlow Migration: 016_strict_financial_audit_and_reconciliation.sql
-- Description:
--   Enforces strict verification status for payment gateway references (V9-08, V9-09).
--   Adds provider_ref_verified flag to distinguish authenticated gateway transactions
--   from mock/backfilled legacy entries.
--   Adds querydr verification tracking to refund_requests (V9-02, V9-04, V9-05).
-- NOTE: provider_ref_verified regex logic superseded by Migration 017 (evidence-based reset).
--       currency_normalization_audit INSERT removed (was logging already-VND rows with LIMIT 100 bug).
-- ============================================================================

-- 1. Orders table extensions for verified payment gateway transactions
ALTER TABLE orders ADD COLUMN IF NOT EXISTS provider_ref_verified BOOLEAN DEFAULT FALSE;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS settlement_audit_note TEXT;

CREATE INDEX IF NOT EXISTS idx_orders_provider_ref_verified ON orders(provider_ref_verified);

-- 2. Initialize all orders as UNVERIFIED_LEGACY — Migration 017 sets the authoritative verification_source.
-- (Speculative regex-based verification removed: superseded by evidence-based approach in Migration 017)
UPDATE orders
SET provider_ref_verified = FALSE,
    settlement_audit_note = 'Requires authenticated gateway webhook or querydr evidence for verification.'
WHERE provider_ref_verified IS NULL;

-- 3. Refund requests table extensions for querydr correlation
ALTER TABLE refund_requests ADD COLUMN IF NOT EXISTS verified_by_querydr BOOLEAN DEFAULT FALSE;
ALTER TABLE refund_requests ADD COLUMN IF NOT EXISTS transaction_type VARCHAR(10);

CREATE INDEX IF NOT EXISTS idx_refund_requests_verified_querydr ON refund_requests(verified_by_querydr);
