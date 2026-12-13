-- ============================================================================
-- TicketFlow Migration 024: Organizer Payout Bank Config, Email Idempotency & Venue Support
-- ============================================================================

ALTER TABLE public.organizers
  ADD COLUMN IF NOT EXISTS payout_bank_code VARCHAR(32),
  ADD COLUMN IF NOT EXISTS payout_bank_name VARCHAR(150),
  ADD COLUMN IF NOT EXISTS payout_account_number VARCHAR(64),
  ADD COLUMN IF NOT EXISTS payout_account_holder VARCHAR(150),
  ADD COLUMN IF NOT EXISTS payout_branch VARCHAR(150),
  ADD COLUMN IF NOT EXISTS payout_updated_at TIMESTAMPTZ;

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS mail_sent_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS mail_error TEXT;
