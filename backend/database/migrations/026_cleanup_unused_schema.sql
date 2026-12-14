-- ============================================================================
-- TicketFlow Migration 026: Drop Redundant Tables, Unused Columns & Duplicate Indexes
-- ============================================================================

-- 1. Drop obsolete tables (0 active application or test references)
DROP TABLE IF EXISTS public.payouts CASCADE;
DROP TABLE IF EXISTS public.seat_reservations CASCADE;
DROP TABLE IF EXISTS public.event_favorites CASCADE;

-- 2. Drop dead columns removed from Organizer Payout, Stripe Connect, Ticket Transfer,
--    and unused legacy Hi.Events event_settings fields
ALTER TABLE public.accounts
  DROP COLUMN IF EXISTS stripe_account_id,
  DROP COLUMN IF EXISTS stripe_connect_setup_complete,
  DROP COLUMN IF EXISTS account_verified_at;

ALTER TABLE public.account_users
  DROP COLUMN IF EXISTS invited_by_user_id,
  DROP COLUMN IF EXISTS last_login_at;

ALTER TABLE public.attendees
  DROP COLUMN IF EXISTS checked_in_by,
  DROP COLUMN IF EXISTS checked_out_by,
  DROP COLUMN IF EXISTS previous_barcode,
  DROP COLUMN IF EXISTS is_transferred,
  DROP COLUMN IF EXISTS transferred_at,
  DROP COLUMN IF EXISTS transfer_to_email,
  DROP COLUMN IF EXISTS barcode_history;

ALTER TABLE public.events
  DROP COLUMN IF EXISTS blog_content;

ALTER TABLE public.event_settings
  DROP COLUMN IF EXISTS pre_checkout_message,
  DROP COLUMN IF EXISTS post_checkout_message,
  DROP COLUMN IF EXISTS ticket_page_message,
  DROP COLUMN IF EXISTS continue_button_text,
  DROP COLUMN IF EXISTS email_footer_message,
  DROP COLUMN IF EXISTS support_email,
  DROP COLUMN IF EXISTS attendee_details_collection_method,
  DROP COLUMN IF EXISTS price_display_mode,
  DROP COLUMN IF EXISTS website_url,
  DROP COLUMN IF EXISTS maps_url,
  DROP COLUMN IF EXISTS homepage_background_color,
  DROP COLUMN IF EXISTS homepage_primary_color,
  DROP COLUMN IF EXISTS payment_providers,
  DROP COLUMN IF EXISTS offline_payment_instructions,
  DROP COLUMN IF EXISTS is_online_event,
  DROP COLUMN IF EXISTS online_event_connection_details;

ALTER TABLE public.order_items
  DROP COLUMN IF EXISTS price_before_discount;

ALTER TABLE public.orders
  DROP COLUMN IF EXISTS promo_code_id,
  DROP COLUMN IF EXISTS session_id,
  DROP COLUMN IF EXISTS taxes_and_fees_rollup,
  DROP COLUMN IF EXISTS settlement_audit_note;

ALTER TABLE public.organizers
  DROP COLUMN IF EXISTS payout_bank_code,
  DROP COLUMN IF EXISTS payout_bank_name,
  DROP COLUMN IF EXISTS payout_account_number,
  DROP COLUMN IF EXISTS payout_account_holder,
  DROP COLUMN IF EXISTS payout_branch,
  DROP COLUMN IF EXISTS payout_updated_at;

ALTER TABLE public.payment_transactions
  DROP COLUMN IF EXISTS raw_payload;

ALTER TABLE public.promo_codes
  DROP COLUMN IF EXISTS attendee_usage_count;

ALTER TABLE public.ticket_tiers
  DROP COLUMN IF EXISTS hide_when_sold_out,
  DROP COLUMN IF EXISTS show_quantity_remaining,
  DROP COLUMN IF EXISTS sale_end_date;

ALTER TABLE public.users
  DROP COLUMN IF EXISTS locale,
  DROP COLUMN IF EXISTS email_verified_at,
  DROP COLUMN IF EXISTS pending_email,
  DROP COLUMN IF EXISTS remember_token;

-- 3. Drop exact duplicate or strictly redundant B-tree indexes
DROP INDEX IF EXISTS public.idx_accounts_short_id;
DROP INDEX IF EXISTS public.idx_account_users_account_id;
DROP INDEX IF EXISTS public.idx_attendees_public_id;
DROP INDEX IF EXISTS public.idx_attendees_short_id;
DROP INDEX IF EXISTS public.idx_attendees_event_id;
DROP INDEX IF EXISTS public.idx_event_media_assets_storage_path;
DROP INDEX IF EXISTS public.idx_event_settings_event_id;
DROP INDEX IF EXISTS public.idx_events_short_id;
DROP INDEX IF EXISTS public.idx_news_posts_author_id;
DROP INDEX IF EXISTS public.idx_orders_public_id;
DROP INDEX IF EXISTS public.idx_orders_short_id;
DROP INDEX IF EXISTS public.idx_promo_codes_event_id;
DROP INDEX IF EXISTS public.idx_star_follows_star_id;
DROP INDEX IF EXISTS public.idx_stars_slug;
DROP INDEX IF EXISTS public.idx_users_email;
