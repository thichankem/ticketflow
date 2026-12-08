-- ============================================================================
-- TicketFlow Migration: 019_cleanup_redundancies.sql
-- Description:
--   Cleans up redundancies and deprecated schema objects identified in DB audit.
--   1. Drop redundant B-tree index on orders.refund_idempotency_key (UNIQUE partial index covers it)
--   2. Drop deprecated support_tickets and support_messages tables (eradicated in 009, retained for audit)
--   3. Deprecate legacy payouts table in favor of canonical escrow_payouts
--   4. Clean up bogus currency_normalization_audit rows inserted by migrations 015, 016, 017
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. Drop redundant B-tree index on orders.refund_idempotency_key
--    Reason: uq_orders_refund_idempotency_key (UNIQUE partial WHERE NOT NULL)
--    created in migration 011 already covers all lookup needs on this column.
--    Keeping both causes double write overhead on every INSERT/UPDATE to orders.
-- ----------------------------------------------------------------------------
DROP INDEX IF EXISTS public.idx_orders_refund_idempotency_key;

-- ----------------------------------------------------------------------------
-- 2. Drop deprecated helpdesk tables
--    Marked DEPRECATED in migration 009_retire_helpdesk_and_support_module.sql.
--    Retained since then for audit/data retention compliance.
--    CASCADE removes dependent RLS policies and remaining indexes automatically.
-- ----------------------------------------------------------------------------
DROP TABLE IF EXISTS public.support_messages CASCADE;
DROP TABLE IF EXISTS public.support_tickets CASCADE;

-- ----------------------------------------------------------------------------
-- 3. Deprecate legacy payouts table
--    escrow_payouts (migration 003) is the canonical payout disbursement table.
--    The legacy payouts table (migration 002) overlaps in purpose but uses a
--    flat column structure instead of JSONB bank_info.
--    Retained for data integrity; marked deprecated pending DBA sign-off to DROP.
-- ----------------------------------------------------------------------------
COMMENT ON TABLE public.payouts IS
  'DEPRECATED: Use escrow_payouts as the canonical payout disbursement table. '
  'This table is retained for historical data integrity only. '
  'Pending DROP after financial reconciliation audit sign-off.';

-- ----------------------------------------------------------------------------
-- 4. Clean up bogus currency_normalization_audit rows
--    Migrations 015, 016, 017 incorrectly inserted audit rows for orders that
--    were already normalized to VND — these are not genuine currency change events
--    and inflate the audit table with meaningless data.
-- ----------------------------------------------------------------------------
DELETE FROM public.currency_normalization_audit
WHERE reason IN (
  'Migration 015 verified: canonical VND currency assertion',
  'Migration 016 audit checkpoint: strict financial reconciliation schema applied',
  'Migration 017 audit checkpoint: evidence-based historical financial audit applied'
);
