-- ============================================================================
-- TicketFlow Migration 027: Persistent Recommendation Interactions
-- Features:
--   1. Create `public.event_interactions` for persistent VIEW/RESERVE/PURCHASE signals
--   2. Add FK covering indexes and lookup indexes for Collaborative Filtering
--   3. Backfill PURCHASE / RESERVE interactions from existing `orders`
--   4. Enable RLS with Supabase InitPlan policy compatibility
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.event_interactions (
  id BIGSERIAL PRIMARY KEY,
  actor_key VARCHAR(120) NOT NULL,
  user_id BIGINT REFERENCES public.users(id) ON DELETE CASCADE,
  event_id BIGINT NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  interaction_type VARCHAR(20) NOT NULL,
  interaction_count INTEGER NOT NULL DEFAULT 1,
  last_interacted_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_event_interactions_type CHECK (interaction_type IN ('VIEW', 'RESERVE', 'PURCHASE')),
  CONSTRAINT chk_event_interactions_count_positive CHECK (interaction_count >= 1),
  CONSTRAINT uq_event_interactions_actor_event_type UNIQUE (actor_key, event_id, interaction_type)
);

CREATE INDEX IF NOT EXISTS idx_event_interactions_user_id
  ON public.event_interactions (user_id);

CREATE INDEX IF NOT EXISTS idx_event_interactions_event_id
  ON public.event_interactions (event_id);

CREATE INDEX IF NOT EXISTS idx_event_interactions_actor_recent
  ON public.event_interactions (actor_key, last_interacted_at DESC);

-- Backfill implicit signals from historical orders (idempotent)
INSERT INTO public.event_interactions (
  actor_key, user_id, event_id, interaction_type, interaction_count, last_interacted_at, created_at
)
SELECT
  CASE
    WHEN o.user_id IS NOT NULL THEN 'user:' || o.user_id::text
    ELSE 'email:' || LOWER(TRIM(COALESCE(o.email, 'guest_' || o.id::text)))
  END AS actor_key,
  o.user_id,
  o.event_id,
  CASE
    WHEN o.status IN ('COMPLETED', 'PAID') THEN 'PURCHASE'
    ELSE 'RESERVE'
  END AS interaction_type,
  COUNT(*)::integer AS interaction_count,
  MAX(COALESCE(o.updated_at, o.created_at, CURRENT_TIMESTAMP)) AS last_interacted_at,
  MIN(COALESCE(o.created_at, CURRENT_TIMESTAMP)) AS created_at
FROM public.orders o
JOIN public.events e ON e.id = o.event_id AND e.deleted_at IS NULL
WHERE o.event_id IS NOT NULL
  AND o.status IN ('COMPLETED', 'PAID', 'RESERVED')
GROUP BY 1, o.user_id, o.event_id, 4
ON CONFLICT (actor_key, event_id, interaction_type) DO UPDATE SET
  interaction_count = GREATEST(public.event_interactions.interaction_count, EXCLUDED.interaction_count),
  last_interacted_at = GREATEST(public.event_interactions.last_interacted_at, EXCLUDED.last_interacted_at);

ALTER TABLE public.event_interactions ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon')
     AND EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated')
     AND EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'service_role') THEN
    EXECUTE $rls$
      DROP POLICY IF EXISTS "authenticated_manage_own_event_interactions" ON public.event_interactions;
      CREATE POLICY "authenticated_manage_own_event_interactions" ON public.event_interactions
        FOR ALL TO authenticated
        USING (
          user_id = NULLIF((SELECT current_setting('request.jwt.claim.sub', true)), '')::bigint
          OR (SELECT current_setting('request.jwt.claim.role', true)) = 'ADMIN'
        )
        WITH CHECK (
          user_id = NULLIF((SELECT current_setting('request.jwt.claim.sub', true)), '')::bigint
          OR (SELECT current_setting('request.jwt.claim.role', true)) = 'ADMIN'
        );
    $rls$;
  END IF;
END $$;
