-- ============================================================================
-- TicketFlow Migration 023: Full Supabase Production Hardening & Stars Persistence
-- Target: Hosted Supabase PostgreSQL 17 (Project: kmciluchcfajlawrwbgs)
-- Features:
--   1. Create persistent `stars` and `star_follows` tables (replacing in-memory RAM store)
--   2. Index missing foreign key (`announcements.created_by`)
--   3. Fix `notifications` RLS auth_rls_initplan performance warning
--   4. Enable RLS & attach explicit least-privilege policies across ALL public tables
--   5. Enable Supabase Realtime publication for `ticket_tiers`, `news_posts`, `stars`, `announcements`
-- ============================================================================

-- 1. Persistent Stars & Artists Directory Schema (resolves DB-ISSUE-02)
CREATE TABLE IF NOT EXISTS public.stars (
  id BIGSERIAL PRIMARY KEY,
  slug VARCHAR(150) NOT NULL UNIQUE,
  name VARCHAR(200) NOT NULL,
  role VARCHAR(80) NOT NULL,
  role_type VARCHAR(30) NOT NULL DEFAULT 'ARTIST',
  verified BOOLEAN NOT NULL DEFAULT TRUE,
  avatar TEXT NOT NULL,
  cover TEXT NOT NULL,
  genre VARCHAR(150),
  bio TEXT,
  location VARCHAR(200),
  quote TEXT,
  followers_count INTEGER NOT NULL DEFAULT 0,
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  gallery JSONB NOT NULL DEFAULT '[]'::jsonb,
  top_tracks JSONB NOT NULL DEFAULT '[]'::jsonb,
  stats JSONB NOT NULL DEFAULT '{}'::jsonb,
  org_capacity JSONB DEFAULT NULL,
  services JSONB NOT NULL DEFAULT '[]'::jsonb,
  partners JSONB NOT NULL DEFAULT '[]'::jsonb,
  contact_info JSONB DEFAULT NULL,
  social_links JSONB NOT NULL DEFAULT '{}'::jsonb,
  events JSONB NOT NULL DEFAULT '[]'::jsonb,
  organizer_id BIGINT REFERENCES public.organizers(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_stars_role_type CHECK (role_type IN ('ARTIST', 'BAND', 'ORGANIZER')),
  CONSTRAINT chk_stars_followers_non_negative CHECK (followers_count >= 0)
);

CREATE INDEX IF NOT EXISTS idx_stars_slug ON public.stars(slug);
CREATE INDEX IF NOT EXISTS idx_stars_role_type ON public.stars(role_type);
CREATE INDEX IF NOT EXISTS idx_stars_followers_desc ON public.stars(followers_count DESC);
CREATE INDEX IF NOT EXISTS idx_stars_organizer_id ON public.stars(organizer_id);

CREATE TABLE IF NOT EXISTS public.star_follows (
  id BIGSERIAL PRIMARY KEY,
  star_id BIGINT NOT NULL REFERENCES public.stars(id) ON DELETE CASCADE,
  follower_key VARCHAR(120) NOT NULL,
  user_id BIGINT REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_star_follows_star_follower UNIQUE (star_id, follower_key)
);

CREATE INDEX IF NOT EXISTS idx_star_follows_star_id ON public.star_follows(star_id);
CREATE INDEX IF NOT EXISTS idx_star_follows_user_id ON public.star_follows(user_id);

-- 3. Resolve unindexed FK advisor warning
CREATE INDEX IF NOT EXISTS idx_announcements_created_by ON public.announcements(created_by);

-- 4. Enable RLS across ALL remaining public tables
ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.account_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.promo_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.migrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.escrow_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.refund_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.escrow_deficit_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seat_reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stars ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.star_follows ENABLE ROW LEVEL SECURITY;

-- 5. Lock internal tables & configure explicit per-query InitPlan RLS policies (when Supabase roles exist)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon')
     AND EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated')
     AND EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
    EXECUTE $rls$
      REVOKE ALL ON TABLE public.migrations FROM anon, authenticated;

      DROP POLICY IF EXISTS "migrations_service_role_only" ON public.migrations;
      CREATE POLICY "migrations_service_role_only" ON public.migrations
        FOR SELECT TO service_role USING (true);

      DROP POLICY IF EXISTS "authenticated_view_own_notifications" ON public.notifications;
      CREATE POLICY "authenticated_view_own_notifications" ON public.notifications
        FOR SELECT TO authenticated
        USING (user_id = NULLIF((SELECT current_setting('request.jwt.claim.sub', true)), '')::bigint);

      DROP POLICY IF EXISTS "authenticated_update_own_notifications" ON public.notifications;
      CREATE POLICY "authenticated_update_own_notifications" ON public.notifications
        FOR UPDATE TO authenticated
        USING (user_id = NULLIF((SELECT current_setting('request.jwt.claim.sub', true)), '')::bigint)
        WITH CHECK (user_id = NULLIF((SELECT current_setting('request.jwt.claim.sub', true)), '')::bigint);

      DROP POLICY IF EXISTS "accounts_select_own_or_admin" ON public.accounts;
      CREATE POLICY "accounts_select_own_or_admin" ON public.accounts
        FOR SELECT TO authenticated
        USING (
          id IN (
            SELECT u.account_id FROM public.users u
            WHERE u.id = NULLIF((SELECT current_setting('request.jwt.claim.sub', true)), '')::bigint
          )
          OR (SELECT current_setting('request.jwt.claim.role', true)) = 'ADMIN'
        );

      DROP POLICY IF EXISTS "users_select_self_or_admin" ON public.users;
      CREATE POLICY "users_select_self_or_admin" ON public.users
        FOR SELECT TO authenticated
        USING (
          id = NULLIF((SELECT current_setting('request.jwt.claim.sub', true)), '')::bigint
          OR (SELECT current_setting('request.jwt.claim.role', true)) = 'ADMIN'
        );

      DROP POLICY IF EXISTS "account_users_select_own_or_admin" ON public.account_users;
      CREATE POLICY "account_users_select_own_or_admin" ON public.account_users
        FOR SELECT TO authenticated
        USING (
          user_id = NULLIF((SELECT current_setting('request.jwt.claim.sub', true)), '')::bigint
          OR (SELECT current_setting('request.jwt.claim.role', true)) = 'ADMIN'
        );

      DROP POLICY IF EXISTS "events_select_policy" ON public.events;
      CREATE POLICY "events_select_policy" ON public.events
        FOR SELECT TO anon, authenticated
        USING (
          (deleted_at IS NULL AND status IN ('LIVE', 'PUBLISHED', 'OPEN', 'COMPLETED'))
          OR user_id = NULLIF((SELECT current_setting('request.jwt.claim.sub', true)), '')::bigint
          OR (SELECT current_setting('request.jwt.claim.role', true)) = 'ADMIN'
        );

      DROP POLICY IF EXISTS "public_read_organizers" ON public.organizers;
      CREATE POLICY "public_read_organizers" ON public.organizers
        FOR SELECT TO anon, authenticated
        USING (status = 'ACTIVE' AND deleted_at IS NULL);

      DROP POLICY IF EXISTS "public_read_event_settings" ON public.event_settings;
      CREATE POLICY "public_read_event_settings" ON public.event_settings
        FOR SELECT TO anon, authenticated
        USING (
          deleted_at IS NULL AND EXISTS (
            SELECT 1 FROM public.events e
            WHERE e.id = event_id AND e.deleted_at IS NULL
          )
        );

      DROP POLICY IF EXISTS "public_read_active_promos" ON public.promo_codes;
      CREATE POLICY "public_read_active_promos" ON public.promo_codes
        FOR SELECT TO anon, authenticated
        USING (deleted_at IS NULL);

      DROP POLICY IF EXISTS "public_read_announcements" ON public.announcements;
      CREATE POLICY "public_read_announcements" ON public.announcements
        FOR SELECT TO anon, authenticated
        USING (true);

      DROP POLICY IF EXISTS "public_read_news_posts" ON public.news_posts;
      CREATE POLICY "public_read_news_posts" ON public.news_posts
        FOR SELECT TO anon, authenticated
        USING (true);

      DROP POLICY IF EXISTS "public_read_stars" ON public.stars;
      CREATE POLICY "public_read_stars" ON public.stars
        FOR SELECT TO anon, authenticated
        USING (true);

      DROP POLICY IF EXISTS "public_read_event_media_assets" ON public.event_media_assets;
      CREATE POLICY "public_read_event_media_assets" ON public.event_media_assets
        FOR SELECT TO anon, authenticated
        USING (true);

      DROP POLICY IF EXISTS "authenticated_manage_star_follows" ON public.star_follows;
      CREATE POLICY "authenticated_manage_star_follows" ON public.star_follows
        FOR ALL TO authenticated
        USING (user_id = NULLIF((SELECT current_setting('request.jwt.claim.sub', true)), '')::bigint)
        WITH CHECK (user_id = NULLIF((SELECT current_setting('request.jwt.claim.sub', true)), '')::bigint);

      DROP POLICY IF EXISTS "authenticated_manage_favorites" ON public.event_favorites;
      CREATE POLICY "authenticated_manage_favorites" ON public.event_favorites
        FOR ALL TO authenticated
        USING (user_id = NULLIF((SELECT current_setting('request.jwt.claim.sub', true)), '')::bigint)
        WITH CHECK (user_id = NULLIF((SELECT current_setting('request.jwt.claim.sub', true)), '')::bigint);

      DROP POLICY IF EXISTS "order_items_select_own_or_admin" ON public.order_items;
      CREATE POLICY "order_items_select_own_or_admin" ON public.order_items
        FOR SELECT TO authenticated
        USING (
          order_id IN (
            SELECT id FROM public.orders
            WHERE user_id = NULLIF((SELECT current_setting('request.jwt.claim.sub', true)), '')::bigint
          )
          OR (SELECT current_setting('request.jwt.claim.role', true)) = 'ADMIN'
        );

      DROP POLICY IF EXISTS "attendees_select_own_org_or_admin" ON public.attendees;
      CREATE POLICY "attendees_select_own_org_or_admin" ON public.attendees
        FOR SELECT TO authenticated
        USING (
          order_id IN (
            SELECT id FROM public.orders
            WHERE user_id = NULLIF((SELECT current_setting('request.jwt.claim.sub', true)), '')::bigint
          )
          OR event_id IN (
            SELECT id FROM public.events
            WHERE user_id = NULLIF((SELECT current_setting('request.jwt.claim.sub', true)), '')::bigint
          )
          OR (SELECT current_setting('request.jwt.claim.role', true)) = 'ADMIN'
        );

      DROP POLICY IF EXISTS "payment_transactions_select_own_or_admin" ON public.payment_transactions;
      CREATE POLICY "payment_transactions_select_own_or_admin" ON public.payment_transactions
        FOR SELECT TO authenticated
        USING (
          order_id IN (
            SELECT id FROM public.orders
            WHERE user_id = NULLIF((SELECT current_setting('request.jwt.claim.sub', true)), '')::bigint
          )
          OR (SELECT current_setting('request.jwt.claim.role', true)) = 'ADMIN'
        );

      DROP POLICY IF EXISTS "refund_requests_select_own_or_admin" ON public.refund_requests;
      CREATE POLICY "refund_requests_select_own_or_admin" ON public.refund_requests
        FOR SELECT TO authenticated
        USING (
          order_id IN (
            SELECT id FROM public.orders
            WHERE user_id = NULLIF((SELECT current_setting('request.jwt.claim.sub', true)), '')::bigint
          )
          OR (SELECT current_setting('request.jwt.claim.role', true)) = 'ADMIN'
        );

      DROP POLICY IF EXISTS "payouts_select_own_or_admin" ON public.payouts;
      CREATE POLICY "payouts_select_own_or_admin" ON public.payouts
        FOR SELECT TO authenticated
        USING (
          account_id IN (
            SELECT account_id FROM public.users
            WHERE id = NULLIF((SELECT current_setting('request.jwt.claim.sub', true)), '')::bigint
          )
          OR (SELECT current_setting('request.jwt.claim.role', true)) = 'ADMIN'
        );

      DROP POLICY IF EXISTS "reports_select_own_or_admin" ON public.reports;
      CREATE POLICY "reports_select_own_or_admin" ON public.reports
        FOR SELECT TO authenticated
        USING (
          reporter_id = NULLIF((SELECT current_setting('request.jwt.claim.sub', true)), '')::bigint
          OR (SELECT current_setting('request.jwt.claim.role', true)) = 'ADMIN'
        );

      DROP POLICY IF EXISTS "seat_reservations_select_own_or_admin" ON public.seat_reservations;
      CREATE POLICY "seat_reservations_select_own_or_admin" ON public.seat_reservations
        FOR SELECT TO authenticated
        USING (
          order_id IN (
            SELECT id FROM public.orders
            WHERE user_id = NULLIF((SELECT current_setting('request.jwt.claim.sub', true)), '')::bigint
          )
          OR (SELECT current_setting('request.jwt.claim.role', true)) = 'ADMIN'
        );

      DROP POLICY IF EXISTS "escrow_deficit_admin_only" ON public.escrow_deficit_ledger;
      CREATE POLICY "escrow_deficit_admin_only" ON public.escrow_deficit_ledger
        FOR SELECT TO authenticated
        USING ((SELECT current_setting('request.jwt.claim.role', true)) = 'ADMIN');

      DROP POLICY IF EXISTS "audit_logs_admin_only" ON public.audit_logs;
      CREATE POLICY "audit_logs_admin_only" ON public.audit_logs
        FOR SELECT TO authenticated
        USING ((SELECT current_setting('request.jwt.claim.role', true)) = 'ADMIN');
    $rls$;
  ELSE
    RAISE NOTICE '[023] Supabase roles not found; skipping Supabase RLS policies on local PostgreSQL.';
  END IF;
END $$;

-- 6. Extend Supabase Realtime publication cleanly when available
DO $$
DECLARE
  tbl TEXT;
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    FOREACH tbl IN ARRAY ARRAY['ticket_tiers', 'news_posts', 'stars', 'announcements'] LOOP
      IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables
        WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = tbl
      ) THEN
        EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', tbl);
      END IF;
    END LOOP;
  ELSE
    RAISE NOTICE '[023] supabase_realtime publication not found; skipping realtime setup on local PostgreSQL.';
  END IF;
END $$;
