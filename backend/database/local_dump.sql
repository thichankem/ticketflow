--
-- PostgreSQL database dump
--

\restrict TWznoT1fX6V4kJYefbuL9IAUpSUZneQ703sDOsGVkhewFJeIVred5lpEtbZIcvp

-- Dumped from database version 17.11
-- Dumped by pg_dump version 17.11

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_account_id_fkey;
ALTER TABLE IF EXISTS ONLY public.ticket_tiers DROP CONSTRAINT IF EXISTS ticket_tiers_event_id_fkey;
ALTER TABLE IF EXISTS ONLY public.stars DROP CONSTRAINT IF EXISTS stars_organizer_id_fkey;
ALTER TABLE IF EXISTS ONLY public.star_follows DROP CONSTRAINT IF EXISTS star_follows_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.star_follows DROP CONSTRAINT IF EXISTS star_follows_star_id_fkey;
ALTER TABLE IF EXISTS ONLY public.seat_reservations DROP CONSTRAINT IF EXISTS seat_reservations_order_id_fkey;
ALTER TABLE IF EXISTS ONLY public.seat_reservations DROP CONSTRAINT IF EXISTS seat_reservations_event_id_fkey;
ALTER TABLE IF EXISTS ONLY public.reports DROP CONSTRAINT IF EXISTS reports_resolved_by_fkey;
ALTER TABLE IF EXISTS ONLY public.reports DROP CONSTRAINT IF EXISTS reports_reporter_id_fkey;
ALTER TABLE IF EXISTS ONLY public.refund_requests DROP CONSTRAINT IF EXISTS refund_requests_order_id_fkey;
ALTER TABLE IF EXISTS ONLY public.promo_codes DROP CONSTRAINT IF EXISTS promo_codes_event_id_fkey;
ALTER TABLE IF EXISTS ONLY public.payouts DROP CONSTRAINT IF EXISTS payouts_reviewed_by_fkey;
ALTER TABLE IF EXISTS ONLY public.payouts DROP CONSTRAINT IF EXISTS payouts_event_id_fkey;
ALTER TABLE IF EXISTS ONLY public.payouts DROP CONSTRAINT IF EXISTS payouts_account_id_fkey;
ALTER TABLE IF EXISTS ONLY public.payment_transactions DROP CONSTRAINT IF EXISTS payment_transactions_order_id_fkey;
ALTER TABLE IF EXISTS ONLY public.organizers DROP CONSTRAINT IF EXISTS organizers_account_id_fkey;
ALTER TABLE IF EXISTS ONLY public.orders DROP CONSTRAINT IF EXISTS orders_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.orders DROP CONSTRAINT IF EXISTS orders_promo_code_id_fkey;
ALTER TABLE IF EXISTS ONLY public.orders DROP CONSTRAINT IF EXISTS orders_event_id_fkey;
ALTER TABLE IF EXISTS ONLY public.order_items DROP CONSTRAINT IF EXISTS order_items_ticket_tier_id_fkey;
ALTER TABLE IF EXISTS ONLY public.order_items DROP CONSTRAINT IF EXISTS order_items_order_id_fkey;
ALTER TABLE IF EXISTS ONLY public.notifications DROP CONSTRAINT IF EXISTS notifications_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.notifications DROP CONSTRAINT IF EXISTS notifications_event_id_fkey;
ALTER TABLE IF EXISTS ONLY public.news_posts DROP CONSTRAINT IF EXISTS news_posts_event_id_fkey;
ALTER TABLE IF EXISTS ONLY public.news_posts DROP CONSTRAINT IF EXISTS news_posts_author_id_fkey;
ALTER TABLE IF EXISTS ONLY public.events DROP CONSTRAINT IF EXISTS events_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.events DROP CONSTRAINT IF EXISTS events_organizer_id_fkey;
ALTER TABLE IF EXISTS ONLY public.events DROP CONSTRAINT IF EXISTS events_account_id_fkey;
ALTER TABLE IF EXISTS ONLY public.event_settings DROP CONSTRAINT IF EXISTS event_settings_event_id_fkey;
ALTER TABLE IF EXISTS ONLY public.event_media_assets DROP CONSTRAINT IF EXISTS event_media_assets_event_id_fkey;
ALTER TABLE IF EXISTS ONLY public.event_media_assets DROP CONSTRAINT IF EXISTS event_media_assets_account_id_fkey;
ALTER TABLE IF EXISTS ONLY public.event_favorites DROP CONSTRAINT IF EXISTS event_favorites_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.event_favorites DROP CONSTRAINT IF EXISTS event_favorites_event_id_fkey;
ALTER TABLE IF EXISTS ONLY public.escrow_accounts DROP CONSTRAINT IF EXISTS escrow_accounts_event_id_fkey;
ALTER TABLE IF EXISTS ONLY public.audit_logs DROP CONSTRAINT IF EXISTS audit_logs_actor_id_fkey;
ALTER TABLE IF EXISTS ONLY public.attendees DROP CONSTRAINT IF EXISTS attendees_ticket_tier_id_fkey;
ALTER TABLE IF EXISTS ONLY public.attendees DROP CONSTRAINT IF EXISTS attendees_order_id_fkey;
ALTER TABLE IF EXISTS ONLY public.attendees DROP CONSTRAINT IF EXISTS attendees_event_id_fkey;
ALTER TABLE IF EXISTS ONLY public.attendees DROP CONSTRAINT IF EXISTS attendees_checked_out_by_fkey;
ALTER TABLE IF EXISTS ONLY public.attendees DROP CONSTRAINT IF EXISTS attendees_checked_in_by_fkey;
ALTER TABLE IF EXISTS ONLY public.announcements DROP CONSTRAINT IF EXISTS announcements_created_by_fkey;
ALTER TABLE IF EXISTS ONLY public.account_users DROP CONSTRAINT IF EXISTS account_users_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.account_users DROP CONSTRAINT IF EXISTS account_users_invited_by_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.account_users DROP CONSTRAINT IF EXISTS account_users_account_id_fkey;
DROP INDEX IF EXISTS public.uq_orders_refund_idempotency_key;
DROP INDEX IF EXISTS public.idx_users_role;
DROP INDEX IF EXISTS public.idx_users_phone;
DROP INDEX IF EXISTS public.idx_users_is_suspended;
DROP INDEX IF EXISTS public.idx_users_email;
DROP INDEX IF EXISTS public.idx_users_account_id;
DROP INDEX IF EXISTS public.idx_ticket_tiers_sort_order;
DROP INDEX IF EXISTS public.idx_ticket_tiers_is_hidden;
DROP INDEX IF EXISTS public.idx_ticket_tiers_event_id;
DROP INDEX IF EXISTS public.idx_ticket_tiers_event_active;
DROP INDEX IF EXISTS public.idx_stars_slug;
DROP INDEX IF EXISTS public.idx_stars_role_type;
DROP INDEX IF EXISTS public.idx_stars_organizer_id;
DROP INDEX IF EXISTS public.idx_stars_followers_desc;
DROP INDEX IF EXISTS public.idx_star_follows_user_id;
DROP INDEX IF EXISTS public.idx_star_follows_star_id;
DROP INDEX IF EXISTS public.idx_seat_reservations_order_id;
DROP INDEX IF EXISTS public.idx_seat_reservations_event_id;
DROP INDEX IF EXISTS public.idx_reports_target;
DROP INDEX IF EXISTS public.idx_reports_status;
DROP INDEX IF EXISTS public.idx_reports_resolved_by;
DROP INDEX IF EXISTS public.idx_reports_reporter;
DROP INDEX IF EXISTS public.idx_reports_pending;
DROP INDEX IF EXISTS public.idx_refund_requests_verified_querydr;
DROP INDEX IF EXISTS public.idx_refund_requests_status;
DROP INDEX IF EXISTS public.idx_refund_requests_order_id;
DROP INDEX IF EXISTS public.idx_refund_requests_lease;
DROP INDEX IF EXISTS public.idx_promo_codes_event_id;
DROP INDEX IF EXISTS public.idx_promo_codes_code;
DROP INDEX IF EXISTS public.idx_payouts_status;
DROP INDEX IF EXISTS public.idx_payouts_reviewed_by;
DROP INDEX IF EXISTS public.idx_payouts_event_id;
DROP INDEX IF EXISTS public.idx_payouts_account_id;
DROP INDEX IF EXISTS public.idx_payment_transactions_status;
DROP INDEX IF EXISTS public.idx_payment_transactions_order_id;
DROP INDEX IF EXISTS public.idx_organizers_account_id;
DROP INDEX IF EXISTS public.idx_orders_verification_source;
DROP INDEX IF EXISTS public.idx_orders_user_status;
DROP INDEX IF EXISTS public.idx_orders_user_id;
DROP INDEX IF EXISTS public.idx_orders_status;
DROP INDEX IF EXISTS public.idx_orders_short_id;
DROP INDEX IF EXISTS public.idx_orders_session_secret_hash;
DROP INDEX IF EXISTS public.idx_orders_session_id;
DROP INDEX IF EXISTS public.idx_orders_reserved_until;
DROP INDEX IF EXISTS public.idx_orders_public_id;
DROP INDEX IF EXISTS public.idx_orders_provider_txn_ref;
DROP INDEX IF EXISTS public.idx_orders_provider_ref_verified;
DROP INDEX IF EXISTS public.idx_orders_promo_code_id;
DROP INDEX IF EXISTS public.idx_orders_payment_transaction_id;
DROP INDEX IF EXISTS public.idx_orders_inventory_released_at;
DROP INDEX IF EXISTS public.idx_orders_expiry;
DROP INDEX IF EXISTS public.idx_orders_event_id;
DROP INDEX IF EXISTS public.idx_orders_email;
DROP INDEX IF EXISTS public.idx_order_items_ticket_tier_id;
DROP INDEX IF EXISTS public.idx_order_items_order_id;
DROP INDEX IF EXISTS public.idx_notifications_user_id;
DROP INDEX IF EXISTS public.idx_notifications_is_read;
DROP INDEX IF EXISTS public.idx_notifications_event_id;
DROP INDEX IF EXISTS public.idx_news_posts_is_pinned;
DROP INDEX IF EXISTS public.idx_news_posts_event_id;
DROP INDEX IF EXISTS public.idx_news_posts_created_at;
DROP INDEX IF EXISTS public.idx_news_posts_category;
DROP INDEX IF EXISTS public.idx_news_posts_author_pinned;
DROP INDEX IF EXISTS public.idx_news_posts_author_id;
DROP INDEX IF EXISTS public.idx_events_user_id;
DROP INDEX IF EXISTS public.idx_events_status_start;
DROP INDEX IF EXISTS public.idx_events_status;
DROP INDEX IF EXISTS public.idx_events_start_date;
DROP INDEX IF EXISTS public.idx_events_slug;
DROP INDEX IF EXISTS public.idx_events_short_id;
DROP INDEX IF EXISTS public.idx_events_province_code;
DROP INDEX IF EXISTS public.idx_events_paused;
DROP INDEX IF EXISTS public.idx_events_organizer_id;
DROP INDEX IF EXISTS public.idx_events_account_status;
DROP INDEX IF EXISTS public.idx_events_account_id;
DROP INDEX IF EXISTS public.idx_event_settings_event_id;
DROP INDEX IF EXISTS public.idx_event_media_assets_storage_path;
DROP INDEX IF EXISTS public.idx_event_media_assets_event_id;
DROP INDEX IF EXISTS public.idx_event_media_assets_account_id;
DROP INDEX IF EXISTS public.idx_event_favorites_user_id;
DROP INDEX IF EXISTS public.idx_event_favorites_event_id;
DROP INDEX IF EXISTS public.idx_escrow_holding;
DROP INDEX IF EXISTS public.idx_escrow_deficit_ledger_order_id;
DROP INDEX IF EXISTS public.idx_escrow_deficit_ledger_event_id;
DROP INDEX IF EXISTS public.idx_escrow_accounts_payout_status;
DROP INDEX IF EXISTS public.idx_audit_logs_target;
DROP INDEX IF EXISTS public.idx_audit_logs_created_at;
DROP INDEX IF EXISTS public.idx_audit_logs_actor;
DROP INDEX IF EXISTS public.idx_attendees_ticket_tier_id;
DROP INDEX IF EXISTS public.idx_attendees_status_event;
DROP INDEX IF EXISTS public.idx_attendees_status;
DROP INDEX IF EXISTS public.idx_attendees_short_id;
DROP INDEX IF EXISTS public.idx_attendees_public_id;
DROP INDEX IF EXISTS public.idx_attendees_previous_barcode;
DROP INDEX IF EXISTS public.idx_attendees_order_id;
DROP INDEX IF EXISTS public.idx_attendees_event_id;
DROP INDEX IF EXISTS public.idx_attendees_event_active;
DROP INDEX IF EXISTS public.idx_attendees_email;
DROP INDEX IF EXISTS public.idx_attendees_barcode;
DROP INDEX IF EXISTS public.idx_announcements_type;
DROP INDEX IF EXISTS public.idx_announcements_target_role;
DROP INDEX IF EXISTS public.idx_announcements_created_by;
DROP INDEX IF EXISTS public.idx_announcements_created_at;
DROP INDEX IF EXISTS public.idx_accounts_short_id;
DROP INDEX IF EXISTS public.idx_accounts_is_suspended;
DROP INDEX IF EXISTS public.idx_accounts_email;
DROP INDEX IF EXISTS public.idx_account_users_user_id;
DROP INDEX IF EXISTS public.idx_account_users_role;
DROP INDEX IF EXISTS public.idx_account_users_account_id;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_pkey;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_email_key;
ALTER TABLE IF EXISTS ONLY public.event_favorites DROP CONSTRAINT IF EXISTS uq_user_event_favorite;
ALTER TABLE IF EXISTS ONLY public.star_follows DROP CONSTRAINT IF EXISTS uq_star_follows_star_follower;
ALTER TABLE IF EXISTS ONLY public.promo_codes DROP CONSTRAINT IF EXISTS uq_promo_codes_event_id_code;
ALTER TABLE IF EXISTS ONLY public.seat_reservations DROP CONSTRAINT IF EXISTS uq_event_seat;
ALTER TABLE IF EXISTS ONLY public.account_users DROP CONSTRAINT IF EXISTS uq_account_users_account_user_role;
ALTER TABLE IF EXISTS ONLY public.ticket_tiers DROP CONSTRAINT IF EXISTS ticket_tiers_pkey;
ALTER TABLE IF EXISTS ONLY public.stars DROP CONSTRAINT IF EXISTS stars_slug_key;
ALTER TABLE IF EXISTS ONLY public.stars DROP CONSTRAINT IF EXISTS stars_pkey;
ALTER TABLE IF EXISTS ONLY public.star_follows DROP CONSTRAINT IF EXISTS star_follows_pkey;
ALTER TABLE IF EXISTS ONLY public.seat_reservations DROP CONSTRAINT IF EXISTS seat_reservations_pkey;
ALTER TABLE IF EXISTS ONLY public.reports DROP CONSTRAINT IF EXISTS reports_pkey;
ALTER TABLE IF EXISTS ONLY public.refund_requests DROP CONSTRAINT IF EXISTS refund_requests_pkey;
ALTER TABLE IF EXISTS ONLY public.refund_requests DROP CONSTRAINT IF EXISTS refund_requests_idempotency_key_key;
ALTER TABLE IF EXISTS ONLY public.promo_codes DROP CONSTRAINT IF EXISTS promo_codes_pkey;
ALTER TABLE IF EXISTS ONLY public.payouts DROP CONSTRAINT IF EXISTS payouts_pkey;
ALTER TABLE IF EXISTS ONLY public.payment_transactions DROP CONSTRAINT IF EXISTS payment_transactions_transaction_reference_key;
ALTER TABLE IF EXISTS ONLY public.payment_transactions DROP CONSTRAINT IF EXISTS payment_transactions_pkey;
ALTER TABLE IF EXISTS ONLY public.organizers DROP CONSTRAINT IF EXISTS organizers_pkey;
ALTER TABLE IF EXISTS ONLY public.orders DROP CONSTRAINT IF EXISTS orders_short_id_key;
ALTER TABLE IF EXISTS ONLY public.orders DROP CONSTRAINT IF EXISTS orders_public_id_key;
ALTER TABLE IF EXISTS ONLY public.orders DROP CONSTRAINT IF EXISTS orders_pkey;
ALTER TABLE IF EXISTS ONLY public.order_items DROP CONSTRAINT IF EXISTS order_items_pkey;
ALTER TABLE IF EXISTS ONLY public.notifications DROP CONSTRAINT IF EXISTS notifications_pkey;
ALTER TABLE IF EXISTS ONLY public.news_posts DROP CONSTRAINT IF EXISTS news_posts_pkey;
ALTER TABLE IF EXISTS ONLY public.migrations DROP CONSTRAINT IF EXISTS migrations_pkey;
ALTER TABLE IF EXISTS ONLY public.migrations DROP CONSTRAINT IF EXISTS migrations_name_key;
ALTER TABLE IF EXISTS ONLY public.events DROP CONSTRAINT IF EXISTS events_short_id_key;
ALTER TABLE IF EXISTS ONLY public.events DROP CONSTRAINT IF EXISTS events_pkey;
ALTER TABLE IF EXISTS ONLY public.event_settings DROP CONSTRAINT IF EXISTS event_settings_pkey;
ALTER TABLE IF EXISTS ONLY public.event_settings DROP CONSTRAINT IF EXISTS event_settings_event_id_key;
ALTER TABLE IF EXISTS ONLY public.event_media_assets DROP CONSTRAINT IF EXISTS event_media_assets_storage_path_key;
ALTER TABLE IF EXISTS ONLY public.event_media_assets DROP CONSTRAINT IF EXISTS event_media_assets_pkey;
ALTER TABLE IF EXISTS ONLY public.event_favorites DROP CONSTRAINT IF EXISTS event_favorites_pkey;
ALTER TABLE IF EXISTS ONLY public.escrow_deficit_ledger DROP CONSTRAINT IF EXISTS escrow_deficit_ledger_pkey;
ALTER TABLE IF EXISTS ONLY public.escrow_accounts DROP CONSTRAINT IF EXISTS escrow_accounts_pkey;
ALTER TABLE IF EXISTS ONLY public.audit_logs DROP CONSTRAINT IF EXISTS audit_logs_pkey;
ALTER TABLE IF EXISTS ONLY public.attendees DROP CONSTRAINT IF EXISTS attendees_short_id_key;
ALTER TABLE IF EXISTS ONLY public.attendees DROP CONSTRAINT IF EXISTS attendees_public_id_key;
ALTER TABLE IF EXISTS ONLY public.attendees DROP CONSTRAINT IF EXISTS attendees_pkey;
ALTER TABLE IF EXISTS ONLY public.announcements DROP CONSTRAINT IF EXISTS announcements_pkey;
ALTER TABLE IF EXISTS ONLY public.accounts DROP CONSTRAINT IF EXISTS accounts_short_id_key;
ALTER TABLE IF EXISTS ONLY public.accounts DROP CONSTRAINT IF EXISTS accounts_pkey;
ALTER TABLE IF EXISTS ONLY public.account_users DROP CONSTRAINT IF EXISTS account_users_pkey;
ALTER TABLE IF EXISTS public.users ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.ticket_tiers ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.stars ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.star_follows ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.seat_reservations ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.reports ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.refund_requests ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.promo_codes ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.payouts ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.payment_transactions ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.organizers ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.orders ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.order_items ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.notifications ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.news_posts ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.migrations ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.events ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.event_settings ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.event_media_assets ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.event_favorites ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.escrow_deficit_ledger ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.audit_logs ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.attendees ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.announcements ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.accounts ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.account_users ALTER COLUMN id DROP DEFAULT;
DROP SEQUENCE IF EXISTS public.users_id_seq;
DROP TABLE IF EXISTS public.users;
DROP VIEW IF EXISTS public.tickets;
DROP SEQUENCE IF EXISTS public.ticket_tiers_id_seq;
DROP TABLE IF EXISTS public.ticket_tiers;
DROP SEQUENCE IF EXISTS public.stars_id_seq;
DROP TABLE IF EXISTS public.stars;
DROP SEQUENCE IF EXISTS public.star_follows_id_seq;
DROP TABLE IF EXISTS public.star_follows;
DROP SEQUENCE IF EXISTS public.seat_reservations_id_seq;
DROP TABLE IF EXISTS public.seat_reservations;
DROP SEQUENCE IF EXISTS public.reports_id_seq;
DROP TABLE IF EXISTS public.reports;
DROP SEQUENCE IF EXISTS public.refund_requests_id_seq;
DROP TABLE IF EXISTS public.refund_requests;
DROP SEQUENCE IF EXISTS public.promo_codes_id_seq;
DROP TABLE IF EXISTS public.promo_codes;
DROP SEQUENCE IF EXISTS public.payouts_id_seq;
DROP TABLE IF EXISTS public.payouts;
DROP SEQUENCE IF EXISTS public.payment_transactions_id_seq;
DROP TABLE IF EXISTS public.payment_transactions;
DROP SEQUENCE IF EXISTS public.organizers_id_seq;
DROP TABLE IF EXISTS public.organizers;
DROP SEQUENCE IF EXISTS public.orders_id_seq;
DROP TABLE IF EXISTS public.orders;
DROP SEQUENCE IF EXISTS public.order_items_id_seq;
DROP TABLE IF EXISTS public.order_items;
DROP SEQUENCE IF EXISTS public.notifications_id_seq;
DROP TABLE IF EXISTS public.notifications;
DROP SEQUENCE IF EXISTS public.news_posts_id_seq;
DROP TABLE IF EXISTS public.news_posts;
DROP SEQUENCE IF EXISTS public.migrations_id_seq;
DROP TABLE IF EXISTS public.migrations;
DROP SEQUENCE IF EXISTS public.events_id_seq;
DROP TABLE IF EXISTS public.events;
DROP SEQUENCE IF EXISTS public.event_settings_id_seq;
DROP TABLE IF EXISTS public.event_settings;
DROP SEQUENCE IF EXISTS public.event_media_assets_id_seq;
DROP TABLE IF EXISTS public.event_media_assets;
DROP SEQUENCE IF EXISTS public.event_favorites_id_seq;
DROP TABLE IF EXISTS public.event_favorites;
DROP SEQUENCE IF EXISTS public.escrow_deficit_ledger_id_seq;
DROP TABLE IF EXISTS public.escrow_deficit_ledger;
DROP TABLE IF EXISTS public.escrow_accounts;
DROP SEQUENCE IF EXISTS public.audit_logs_id_seq;
DROP TABLE IF EXISTS public.audit_logs;
DROP SEQUENCE IF EXISTS public.attendees_id_seq;
DROP TABLE IF EXISTS public.attendees;
DROP SEQUENCE IF EXISTS public.announcements_id_seq;
DROP TABLE IF EXISTS public.announcements;
DROP SEQUENCE IF EXISTS public.accounts_id_seq;
DROP TABLE IF EXISTS public.accounts;
DROP SEQUENCE IF EXISTS public.account_users_id_seq;
DROP TABLE IF EXISTS public.account_users;
DROP EXTENSION IF EXISTS "uuid-ossp";
--
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA public;


--
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: account_users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.account_users (
    id bigint NOT NULL,
    account_id bigint NOT NULL,
    user_id bigint NOT NULL,
    role character varying(50) DEFAULT 'ORGANIZER'::character varying NOT NULL,
    is_account_owner boolean DEFAULT false NOT NULL,
    status character varying(40) DEFAULT 'ACTIVE'::character varying NOT NULL,
    invited_by_user_id bigint,
    last_login_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp with time zone
);


--
-- Name: account_users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.account_users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: account_users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.account_users_id_seq OWNED BY public.account_users.id;


--
-- Name: accounts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.accounts (
    id bigint NOT NULL,
    name character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    currency_code character varying(3) DEFAULT 'VND'::character varying NOT NULL,
    timezone character varying(64) DEFAULT 'UTC'::character varying NOT NULL,
    short_id character varying(32) NOT NULL,
    stripe_account_id character varying(50),
    stripe_connect_setup_complete boolean DEFAULT false NOT NULL,
    is_suspended boolean DEFAULT false NOT NULL,
    account_verified_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp with time zone
);


--
-- Name: accounts_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.accounts_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: accounts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.accounts_id_seq OWNED BY public.accounts.id;


--
-- Name: announcements; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.announcements (
    id bigint NOT NULL,
    title character varying(255) NOT NULL,
    message text NOT NULL,
    type character varying(50) DEFAULT 'GENERAL'::character varying NOT NULL,
    target_role character varying(50) DEFAULT 'ALL'::character varying NOT NULL,
    recipients_count integer DEFAULT 0,
    created_by bigint,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: announcements_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.announcements_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: announcements_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.announcements_id_seq OWNED BY public.announcements.id;


--
-- Name: attendees; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.attendees (
    id bigint NOT NULL,
    short_id character varying(32) NOT NULL,
    public_id character varying(64) NOT NULL,
    order_id bigint NOT NULL,
    ticket_tier_id bigint NOT NULL,
    event_id bigint NOT NULL,
    first_name character varying(100) DEFAULT ''::character varying NOT NULL,
    last_name character varying(100) DEFAULT ''::character varying NOT NULL,
    email character varying(255) NOT NULL,
    status character varying(20) DEFAULT 'ACTIVE'::character varying NOT NULL,
    barcode character varying(100),
    checked_in_at timestamp with time zone,
    checked_in_by bigint,
    checked_out_by bigint,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp with time zone,
    previous_barcode character varying(100),
    is_transferred boolean DEFAULT false,
    transferred_at timestamp with time zone,
    transfer_to_email character varying(255),
    barcode_history jsonb DEFAULT '[]'::jsonb,
    CONSTRAINT chk_attendees_status CHECK (((status)::text = ANY ((ARRAY['ACTIVE'::character varying, 'CHECKED_IN'::character varying, 'CANCELLED'::character varying, 'AWAITING_PAYMENT'::character varying, 'PENDING'::character varying])::text[])))
);


--
-- Name: attendees_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.attendees_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: attendees_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.attendees_id_seq OWNED BY public.attendees.id;


--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.audit_logs (
    id bigint NOT NULL,
    actor_id bigint,
    actor_email character varying(255),
    actor_role character varying(50),
    action character varying(100) NOT NULL,
    target_type character varying(50) NOT NULL,
    target_id character varying(100) NOT NULL,
    old_values jsonb,
    new_values jsonb,
    ip_address character varying(45),
    user_agent text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: audit_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.audit_logs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: audit_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.audit_logs_id_seq OWNED BY public.audit_logs.id;


--
-- Name: escrow_accounts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.escrow_accounts (
    event_id bigint NOT NULL,
    gross_revenue numeric(15,2) DEFAULT 0.00 NOT NULL,
    refunded_amount numeric(15,2) DEFAULT 0.00 NOT NULL,
    current_balance numeric(15,2) DEFAULT 0.00 NOT NULL,
    commission_held numeric(15,2) DEFAULT 0.00 NOT NULL,
    payout_status character varying(20) DEFAULT 'HOLDING'::character varying NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deficit_amount numeric(15,2) DEFAULT 0.00 NOT NULL,
    deficit_occurred_at timestamp with time zone,
    CONSTRAINT chk_escrow_commission_held CHECK ((commission_held >= 0.00)),
    CONSTRAINT chk_escrow_current_balance CHECK ((current_balance >= 0.00)),
    CONSTRAINT chk_escrow_gross_revenue CHECK ((gross_revenue >= 0.00)),
    CONSTRAINT chk_escrow_payout_status CHECK (((payout_status)::text = ANY ((ARRAY['HOLDING'::character varying, 'REQUESTED'::character varying, 'APPROVED'::character varying, 'RELEASED'::character varying, 'DISPUTED'::character varying, 'DEFICIT_RECOVERY'::character varying])::text[]))),
    CONSTRAINT chk_escrow_refunded_amount CHECK ((refunded_amount >= 0.00))
);


--
-- Name: escrow_deficit_ledger; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.escrow_deficit_ledger (
    id bigint NOT NULL,
    event_id bigint NOT NULL,
    order_id bigint,
    refund_request_id bigint,
    refund_amount numeric(15,2) NOT NULL,
    balance_before numeric(15,2) NOT NULL,
    balance_after numeric(15,2) NOT NULL,
    shortage_amount numeric(15,2) NOT NULL,
    reason text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: escrow_deficit_ledger_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.escrow_deficit_ledger_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: escrow_deficit_ledger_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.escrow_deficit_ledger_id_seq OWNED BY public.escrow_deficit_ledger.id;


--
-- Name: event_favorites; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.event_favorites (
    id bigint NOT NULL,
    user_id bigint NOT NULL,
    event_id bigint NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: event_favorites_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.event_favorites_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: event_favorites_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.event_favorites_id_seq OWNED BY public.event_favorites.id;


--
-- Name: event_media_assets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.event_media_assets (
    id bigint NOT NULL,
    account_id bigint NOT NULL,
    event_id bigint,
    bucket character varying(100) DEFAULT 'event-images'::character varying NOT NULL,
    storage_path character varying(500) NOT NULL,
    public_url text NOT NULL,
    media_type character varying(50) NOT NULL,
    original_filename character varying(255),
    mime_type character varying(100) NOT NULL,
    size_bytes integer NOT NULL,
    width integer,
    height integer,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: event_media_assets_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.event_media_assets_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: event_media_assets_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.event_media_assets_id_seq OWNED BY public.event_media_assets.id;


--
-- Name: event_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.event_settings (
    id bigint NOT NULL,
    event_id bigint NOT NULL,
    pre_checkout_message text,
    post_checkout_message text,
    ticket_page_message text,
    continue_button_text character varying(100) DEFAULT 'Continue'::character varying NOT NULL,
    email_footer_message text,
    support_email character varying(255),
    require_attendee_details boolean DEFAULT true NOT NULL,
    attendee_details_collection_method character varying(20) DEFAULT 'PER_TICKET'::character varying NOT NULL,
    order_timeout_in_minutes integer DEFAULT 15 NOT NULL,
    price_display_mode character varying(20) DEFAULT 'INCLUSIVE'::character varying NOT NULL,
    website_url character varying(400),
    maps_url character varying(400),
    homepage_background_color character varying(20),
    homepage_primary_color character varying(20),
    payment_providers jsonb DEFAULT '["STRIPE", "OFFLINE"]'::jsonb NOT NULL,
    offline_payment_instructions text,
    is_online_event boolean DEFAULT false NOT NULL,
    online_event_connection_details text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp with time zone
);


--
-- Name: event_settings_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.event_settings_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: event_settings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.event_settings_id_seq OWNED BY public.event_settings.id;


--
-- Name: events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.events (
    id bigint NOT NULL,
    short_id character varying(32) NOT NULL,
    account_id bigint NOT NULL,
    organizer_id bigint,
    user_id bigint,
    title character varying(255) NOT NULL,
    slug character varying(255) NOT NULL,
    description text,
    status character varying(30) DEFAULT 'DRAFT'::character varying NOT NULL,
    type character varying(30) DEFAULT 'SINGLE'::character varying NOT NULL,
    category character varying(50) DEFAULT 'MUSIC'::character varying NOT NULL,
    currency character varying(3) DEFAULT 'VND'::character varying NOT NULL,
    timezone character varying(64) DEFAULT 'UTC'::character varying NOT NULL,
    location character varying(255),
    location_details jsonb,
    start_date timestamp with time zone,
    end_date timestamp with time zone,
    ticket_quantity_available integer,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp with time zone,
    province_code character varying(10) DEFAULT 'HCM'::character varying,
    location_name character varying(255),
    tags text[] DEFAULT '{}'::text[],
    refund_policy jsonb DEFAULT '{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}'::jsonb,
    commission_rate numeric(4,2) DEFAULT 5.00,
    blog_content jsonb DEFAULT '[]'::jsonb,
    pdf_attachments jsonb DEFAULT '[]'::jsonb,
    cover text,
    banner text,
    CONSTRAINT chk_events_commission_rate CHECK (((commission_rate >= 0.00) AND (commission_rate <= 100.00))),
    CONSTRAINT chk_events_status CHECK (((status)::text = ANY ((ARRAY['DRAFT'::character varying, 'LIVE'::character varying, 'OPEN'::character varying, 'PUBLISHED'::character varying, 'PAUSED'::character varying, 'COMPLETED'::character varying, 'ENDED'::character varying, 'CANCELLED'::character varying, 'ARCHIVED'::character varying])::text[]))),
    CONSTRAINT chk_events_type CHECK (((type)::text = ANY ((ARRAY['SINGLE'::character varying, 'RECURRING'::character varying])::text[])))
);


--
-- Name: events_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.events_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: events_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.events_id_seq OWNED BY public.events.id;


--
-- Name: migrations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.migrations (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    applied_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: migrations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.migrations_id_seq OWNED BY public.migrations.id;


--
-- Name: news_posts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.news_posts (
    id bigint NOT NULL,
    title character varying(255) NOT NULL,
    summary text,
    content text NOT NULL,
    category character varying(50) DEFAULT 'ANNOUNCEMENT'::character varying NOT NULL,
    cover_image text,
    event_id bigint,
    author_id bigint,
    author_name character varying(150),
    views_count integer DEFAULT 0,
    is_pinned boolean DEFAULT false,
    blocks jsonb DEFAULT '[]'::jsonb,
    pdf_attachments jsonb DEFAULT '[]'::jsonb,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    author_role character varying(30) DEFAULT 'ORGANIZER'::character varying
);


--
-- Name: news_posts_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.news_posts_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: news_posts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.news_posts_id_seq OWNED BY public.news_posts.id;


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notifications (
    id bigint NOT NULL,
    user_id bigint,
    event_id bigint,
    type character varying(50) DEFAULT 'RESTOCK'::character varying NOT NULL,
    title character varying(255) NOT NULL,
    message text NOT NULL,
    is_read boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: notifications_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.notifications_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: notifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.notifications_id_seq OWNED BY public.notifications.id;


--
-- Name: order_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.order_items (
    id bigint NOT NULL,
    order_id bigint NOT NULL,
    ticket_tier_id bigint NOT NULL,
    item_name character varying(255) NOT NULL,
    quantity integer NOT NULL,
    price numeric(14,2) NOT NULL,
    price_before_discount numeric(14,2),
    total_before_additions numeric(14,2) NOT NULL,
    total_tax numeric(14,2) DEFAULT 0.00 NOT NULL,
    total_service_fee numeric(14,2) DEFAULT 0.00 NOT NULL,
    total_gross numeric(14,2) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp with time zone,
    CONSTRAINT chk_order_items_quantity CHECK ((quantity > 0))
);


--
-- Name: order_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.order_items_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: order_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.order_items_id_seq OWNED BY public.order_items.id;


--
-- Name: orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.orders (
    id bigint NOT NULL,
    short_id character varying(32) NOT NULL,
    public_id character varying(64) NOT NULL,
    event_id bigint NOT NULL,
    user_id bigint,
    first_name character varying(100),
    last_name character varying(100),
    email character varying(255),
    status character varying(30) DEFAULT 'RESERVED'::character varying NOT NULL,
    payment_status character varying(30) DEFAULT 'AWAITING_PAYMENT'::character varying NOT NULL,
    payment_gateway character varying(50),
    currency character varying(3) DEFAULT 'VND'::character varying NOT NULL,
    subtotal numeric(14,2) DEFAULT 0.00 NOT NULL,
    total_before_additions numeric(14,2) DEFAULT 0.00 NOT NULL,
    discount_amount numeric(14,2) DEFAULT 0.00 NOT NULL,
    total_tax numeric(14,2) DEFAULT 0.00 NOT NULL,
    total_fee numeric(14,2) DEFAULT 0.00 NOT NULL,
    total_gross numeric(14,2) DEFAULT 0.00 NOT NULL,
    total_refunded numeric(14,2) DEFAULT 0.00 NOT NULL,
    promo_code_id bigint,
    promo_code character varying(50),
    session_id character varying(64),
    address jsonb,
    taxes_and_fees_rollup jsonb,
    reserved_until timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp with time zone,
    payment_transaction_id character varying(255),
    session_secret_hash character varying(64),
    refund_status character varying(30) DEFAULT 'NONE'::character varying,
    refund_idempotency_key character varying(100),
    refund_gateway_ref character varying(100),
    provider_txn_ref character varying(100),
    vnp_pay_date character varying(20),
    vnp_bank_code character varying(20),
    inventory_released_at timestamp with time zone,
    provider_ref_verified boolean DEFAULT false,
    settlement_audit_note text,
    verification_source character varying(64) DEFAULT 'UNVERIFIED_LEGACY'::character varying,
    CONSTRAINT chk_orders_currency CHECK (((currency)::text = ANY ((ARRAY['VND'::character varying, 'USD'::character varying])::text[]))),
    CONSTRAINT chk_orders_financials CHECK (((subtotal >= 0.00) AND (discount_amount >= 0.00) AND (total_tax >= 0.00) AND (total_fee >= 0.00) AND (total_gross >= 0.00) AND (total_refunded >= 0.00))),
    CONSTRAINT chk_orders_payment_gateway CHECK (((payment_gateway IS NULL) OR ((payment_gateway)::text = ANY ((ARRAY['VNPAY'::character varying, 'MOMO'::character varying, 'STRIPE'::character varying, 'CARD'::character varying, 'CREDIT_CARD'::character varying, 'COMPLIMENTARY'::character varying, 'GATEWAY_ONLINE'::character varying, 'ONLINE_SANDBOX'::character varying, 'FREE'::character varying, 'OFFLINE'::character varying, 'SANDBOX'::character varying, 'MOCK'::character varying, 'TEST'::character varying])::text[])))),
    CONSTRAINT chk_orders_payment_status CHECK (((payment_status)::text = ANY ((ARRAY['PENDING'::character varying, 'UNPAID'::character varying, 'AWAITING_PAYMENT'::character varying, 'PAYMENT_RECEIVED'::character varying, 'PAID'::character varying, 'NO_PAYMENT_REQUIRED'::character varying, 'PAYMENT_FAILED'::character varying, 'REFUNDED'::character varying, 'FAILED'::character varying, 'CANCELLED'::character varying, 'PARTIALLY_REFUNDED'::character varying, 'LATE_PAYMENT_CAPTURED'::character varying])::text[]))),
    CONSTRAINT chk_orders_status CHECK (((status)::text = ANY ((ARRAY['RESERVED'::character varying, 'PENDING_PAYMENT'::character varying, 'COMPLETED'::character varying, 'PAID'::character varying, 'CANCELLED'::character varying, 'EXPIRED'::character varying, 'REFUNDED'::character varying, 'EXPIRED_PAYMENT_PENDING_REFUND'::character varying, 'ABANDONED'::character varying, 'DRAFT'::character varying, 'PARTIALLY_REFUNDED'::character varying, 'PENDING_RECONCILIATION'::character varying, 'REFUND_REQUIRED'::character varying, 'PENDING_MANUAL_REVIEW'::character varying])::text[])))
);


--
-- Name: orders_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.orders_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: orders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.orders_id_seq OWNED BY public.orders.id;


--
-- Name: organizers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.organizers (
    id bigint NOT NULL,
    account_id bigint NOT NULL,
    name character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    phone character varying(50),
    website character varying(255),
    description text,
    currency character varying(3) DEFAULT 'VND'::character varying NOT NULL,
    timezone character varying(64) DEFAULT 'UTC'::character varying NOT NULL,
    status character varying(30) DEFAULT 'ACTIVE'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp with time zone,
    avatar_url text
);


--
-- Name: organizers_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.organizers_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: organizers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.organizers_id_seq OWNED BY public.organizers.id;


--
-- Name: payment_transactions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payment_transactions (
    id bigint NOT NULL,
    order_id bigint NOT NULL,
    transaction_reference character varying(120) NOT NULL,
    provider character varying(50) NOT NULL,
    provider_txn_ref character varying(100),
    amount numeric(15,2) NOT NULL,
    currency character varying(3) DEFAULT 'VND'::character varying NOT NULL,
    status character varying(30) NOT NULL,
    gateway_pay_date character varying(20),
    bank_code character varying(20),
    signature_verified boolean DEFAULT false NOT NULL,
    verification_source character varying(64) DEFAULT 'AUTHENTICATED_GATEWAY_WEBHOOK'::character varying NOT NULL,
    raw_payload jsonb,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: payment_transactions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.payment_transactions_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payment_transactions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.payment_transactions_id_seq OWNED BY public.payment_transactions.id;


--
-- Name: payouts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payouts (
    id bigint NOT NULL,
    account_id bigint NOT NULL,
    event_id bigint NOT NULL,
    requested_amount numeric(14,2) NOT NULL,
    commission_rate numeric(5,2) DEFAULT 5.00 NOT NULL,
    commission_amount numeric(14,2) NOT NULL,
    net_amount numeric(14,2) NOT NULL,
    bank_name character varying(100),
    bank_account_number character varying(100),
    bank_account_name character varying(150),
    status character varying(30) DEFAULT 'REQUESTED'::character varying NOT NULL,
    notes text,
    reviewed_by bigint,
    reviewed_at timestamp with time zone,
    disbursed_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: TABLE payouts; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.payouts IS 'DEPRECATED: Use escrow_payouts as the canonical payout disbursement table. This table is retained for historical data integrity only. Pending DROP after financial reconciliation audit sign-off.';


--
-- Name: payouts_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.payouts_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: payouts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.payouts_id_seq OWNED BY public.payouts.id;


--
-- Name: promo_codes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.promo_codes (
    id bigint NOT NULL,
    event_id bigint NOT NULL,
    code character varying(50) NOT NULL,
    discount_type character varying(20) DEFAULT 'PERCENTAGE'::character varying NOT NULL,
    discount numeric(14,2) DEFAULT 0.00 NOT NULL,
    discount_applies_to character varying(20) DEFAULT 'EACH_PRODUCT'::character varying NOT NULL,
    applicable_ticket_ids jsonb,
    max_allowed_usages integer,
    order_usage_count integer DEFAULT 0 NOT NULL,
    attendee_usage_count integer DEFAULT 0 NOT NULL,
    expiry_date timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp with time zone,
    CONSTRAINT chk_promo_codes_discount CHECK ((discount >= 0.00)),
    CONSTRAINT chk_promo_codes_usage CHECK (((order_usage_count >= 0) AND ((max_allowed_usages IS NULL) OR (order_usage_count <= max_allowed_usages))))
);


--
-- Name: promo_codes_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.promo_codes_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: promo_codes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.promo_codes_id_seq OWNED BY public.promo_codes.id;


--
-- Name: refund_requests; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.refund_requests (
    id bigint NOT NULL,
    order_id bigint NOT NULL,
    idempotency_key character varying(120) NOT NULL,
    provider character varying(50) DEFAULT 'VNPAY'::character varying NOT NULL,
    amount numeric(15,2) NOT NULL,
    status character varying(30) DEFAULT 'PROCESSING'::character varying NOT NULL,
    provider_request_id character varying(120),
    provider_response_id character varying(120),
    provider_response_code character varying(30),
    reason text,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    worker_lease_id character varying(100),
    lease_expires_at timestamp with time zone,
    verified_by_querydr boolean DEFAULT false,
    transaction_type character varying(10),
    CONSTRAINT chk_refund_requests_amount CHECK ((amount > 0.00)),
    CONSTRAINT chk_refund_requests_status CHECK (((status)::text = ANY ((ARRAY['PROCESSING'::character varying, 'PENDING_RECONCILIATION'::character varying, 'REFUND_REQUIRED'::character varying, 'SUCCEEDED'::character varying, 'FAILED'::character varying, 'REJECTED'::character varying, 'PENDING_MANUAL_REVIEW'::character varying, 'STILL_PENDING'::character varying])::text[])))
);


--
-- Name: refund_requests_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.refund_requests_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: refund_requests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.refund_requests_id_seq OWNED BY public.refund_requests.id;


--
-- Name: reports; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.reports (
    id bigint NOT NULL,
    reporter_id bigint,
    reporter_name character varying(255),
    reporter_email character varying(255),
    reporter_role character varying(50) DEFAULT 'ATTENDEE'::character varying,
    target_type character varying(50) NOT NULL,
    target_id character varying(100),
    target_title character varying(255),
    reason character varying(100) NOT NULL,
    description text NOT NULL,
    status character varying(50) DEFAULT 'PENDING'::character varying,
    admin_notes text,
    resolved_by bigint,
    resolved_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_reports_reason CHECK ((length(TRIM(BOTH FROM reason)) > 0)),
    CONSTRAINT chk_reports_status CHECK (((status)::text = ANY ((ARRAY['PENDING'::character varying, 'INVESTIGATING'::character varying, 'RESOLVED'::character varying, 'DISMISSED'::character varying])::text[]))),
    CONSTRAINT chk_reports_target_type CHECK (((target_type)::text = ANY ((ARRAY['EVENT'::character varying, 'ATTENDEE'::character varying, 'USER'::character varying, 'SYSTEM'::character varying])::text[])))
);


--
-- Name: reports_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.reports_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: reports_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.reports_id_seq OWNED BY public.reports.id;


--
-- Name: seat_reservations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.seat_reservations (
    id bigint NOT NULL,
    event_id bigint NOT NULL,
    order_id bigint,
    seat_key character varying(50) NOT NULL,
    status character varying(30) DEFAULT 'LOCKED'::character varying NOT NULL,
    expires_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: seat_reservations_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.seat_reservations_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: seat_reservations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.seat_reservations_id_seq OWNED BY public.seat_reservations.id;


--
-- Name: star_follows; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.star_follows (
    id bigint NOT NULL,
    star_id bigint NOT NULL,
    follower_key character varying(120) NOT NULL,
    user_id bigint,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


--
-- Name: star_follows_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.star_follows_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: star_follows_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.star_follows_id_seq OWNED BY public.star_follows.id;


--
-- Name: stars; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.stars (
    id bigint NOT NULL,
    slug character varying(150) NOT NULL,
    name character varying(200) NOT NULL,
    role character varying(80) NOT NULL,
    role_type character varying(30) DEFAULT 'ARTIST'::character varying NOT NULL,
    verified boolean DEFAULT true NOT NULL,
    avatar text NOT NULL,
    cover text NOT NULL,
    genre character varying(150),
    bio text,
    location character varying(200),
    quote text,
    followers_count integer DEFAULT 0 NOT NULL,
    highlights jsonb DEFAULT '[]'::jsonb NOT NULL,
    gallery jsonb DEFAULT '[]'::jsonb NOT NULL,
    top_tracks jsonb DEFAULT '[]'::jsonb NOT NULL,
    stats jsonb DEFAULT '{}'::jsonb NOT NULL,
    org_capacity jsonb,
    services jsonb DEFAULT '[]'::jsonb NOT NULL,
    partners jsonb DEFAULT '[]'::jsonb NOT NULL,
    contact_info jsonb,
    social_links jsonb DEFAULT '{}'::jsonb NOT NULL,
    events jsonb DEFAULT '[]'::jsonb NOT NULL,
    organizer_id bigint,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT chk_stars_followers_non_negative CHECK ((followers_count >= 0)),
    CONSTRAINT chk_stars_role_type CHECK (((role_type)::text = ANY ((ARRAY['ARTIST'::character varying, 'BAND'::character varying, 'ORGANIZER'::character varying])::text[])))
);


--
-- Name: stars_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.stars_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: stars_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.stars_id_seq OWNED BY public.stars.id;


--
-- Name: ticket_tiers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ticket_tiers (
    id bigint NOT NULL,
    event_id bigint NOT NULL,
    title character varying(255) NOT NULL,
    description text,
    price numeric(14,2) DEFAULT 0.00 NOT NULL,
    type character varying(20) DEFAULT 'PAID'::character varying NOT NULL,
    initial_quantity integer NOT NULL,
    remaining_quantity integer NOT NULL,
    min_per_order integer DEFAULT 1 NOT NULL,
    max_per_order integer DEFAULT 10 NOT NULL,
    is_hidden boolean DEFAULT false NOT NULL,
    hide_when_sold_out boolean DEFAULT false NOT NULL,
    show_quantity_remaining boolean DEFAULT false NOT NULL,
    sort_order integer DEFAULT 1 NOT NULL,
    sale_start_date timestamp with time zone,
    sale_end_date timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp with time zone,
    CONSTRAINT chk_ticket_tiers_min_max CHECK ((min_per_order <= max_per_order)),
    CONSTRAINT chk_ticket_tiers_price CHECK ((price >= 0.00)),
    CONSTRAINT chk_ticket_tiers_remaining_quantity CHECK (((remaining_quantity >= 0) AND (remaining_quantity <= initial_quantity)))
);


--
-- Name: ticket_tiers_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.ticket_tiers_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: ticket_tiers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.ticket_tiers_id_seq OWNED BY public.ticket_tiers.id;


--
-- Name: tickets; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.tickets WITH (security_invoker='true') AS
 SELECT id,
    event_id,
    title,
    description,
    price,
    type,
    initial_quantity,
    remaining_quantity,
    min_per_order,
    max_per_order,
    is_hidden,
    sort_order,
    created_at,
    updated_at,
    deleted_at
   FROM public.ticket_tiers;


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id bigint NOT NULL,
    email character varying(255) NOT NULL,
    password character varying(255) NOT NULL,
    first_name character varying(100) NOT NULL,
    last_name character varying(100),
    role character varying(30) DEFAULT 'ATTENDEE'::character varying NOT NULL,
    account_id bigint,
    timezone character varying(64) DEFAULT 'UTC'::character varying NOT NULL,
    locale character varying(10) DEFAULT 'vi'::character varying NOT NULL,
    email_verified_at timestamp with time zone,
    pending_email character varying(255),
    remember_token character varying(100),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp with time zone,
    phone character varying(50),
    is_suspended boolean DEFAULT false,
    avatar_url text,
    description text,
    CONSTRAINT chk_users_role CHECK (((role)::text = ANY ((ARRAY['ATTENDEE'::character varying, 'ORGANIZER'::character varying, 'ADMIN'::character varying])::text[])))
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: account_users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.account_users ALTER COLUMN id SET DEFAULT nextval('public.account_users_id_seq'::regclass);


--
-- Name: accounts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounts ALTER COLUMN id SET DEFAULT nextval('public.accounts_id_seq'::regclass);


--
-- Name: announcements id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.announcements ALTER COLUMN id SET DEFAULT nextval('public.announcements_id_seq'::regclass);


--
-- Name: attendees id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.attendees ALTER COLUMN id SET DEFAULT nextval('public.attendees_id_seq'::regclass);


--
-- Name: audit_logs id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_logs ALTER COLUMN id SET DEFAULT nextval('public.audit_logs_id_seq'::regclass);


--
-- Name: escrow_deficit_ledger id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.escrow_deficit_ledger ALTER COLUMN id SET DEFAULT nextval('public.escrow_deficit_ledger_id_seq'::regclass);


--
-- Name: event_favorites id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_favorites ALTER COLUMN id SET DEFAULT nextval('public.event_favorites_id_seq'::regclass);


--
-- Name: event_media_assets id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_media_assets ALTER COLUMN id SET DEFAULT nextval('public.event_media_assets_id_seq'::regclass);


--
-- Name: event_settings id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_settings ALTER COLUMN id SET DEFAULT nextval('public.event_settings_id_seq'::regclass);


--
-- Name: events id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.events ALTER COLUMN id SET DEFAULT nextval('public.events_id_seq'::regclass);


--
-- Name: migrations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.migrations ALTER COLUMN id SET DEFAULT nextval('public.migrations_id_seq'::regclass);


--
-- Name: news_posts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.news_posts ALTER COLUMN id SET DEFAULT nextval('public.news_posts_id_seq'::regclass);


--
-- Name: notifications id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications ALTER COLUMN id SET DEFAULT nextval('public.notifications_id_seq'::regclass);


--
-- Name: order_items id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items ALTER COLUMN id SET DEFAULT nextval('public.order_items_id_seq'::regclass);


--
-- Name: orders id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders ALTER COLUMN id SET DEFAULT nextval('public.orders_id_seq'::regclass);


--
-- Name: organizers id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organizers ALTER COLUMN id SET DEFAULT nextval('public.organizers_id_seq'::regclass);


--
-- Name: payment_transactions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_transactions ALTER COLUMN id SET DEFAULT nextval('public.payment_transactions_id_seq'::regclass);


--
-- Name: payouts id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payouts ALTER COLUMN id SET DEFAULT nextval('public.payouts_id_seq'::regclass);


--
-- Name: promo_codes id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.promo_codes ALTER COLUMN id SET DEFAULT nextval('public.promo_codes_id_seq'::regclass);


--
-- Name: refund_requests id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.refund_requests ALTER COLUMN id SET DEFAULT nextval('public.refund_requests_id_seq'::regclass);


--
-- Name: reports id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reports ALTER COLUMN id SET DEFAULT nextval('public.reports_id_seq'::regclass);


--
-- Name: seat_reservations id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.seat_reservations ALTER COLUMN id SET DEFAULT nextval('public.seat_reservations_id_seq'::regclass);


--
-- Name: star_follows id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.star_follows ALTER COLUMN id SET DEFAULT nextval('public.star_follows_id_seq'::regclass);


--
-- Name: stars id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stars ALTER COLUMN id SET DEFAULT nextval('public.stars_id_seq'::regclass);


--
-- Name: ticket_tiers id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_tiers ALTER COLUMN id SET DEFAULT nextval('public.ticket_tiers_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: account_users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.account_users (id, account_id, user_id, role, is_account_owner, status, invited_by_user_id, last_login_at, created_at, updated_at, deleted_at) FROM stdin;
1	1	1	SUPERADMIN	t	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
2	2	2	ORGANIZER	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
3	3	3	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
4	1	4	SUPERADMIN	t	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
5	2	5	ORGANIZER	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
6	3	6	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
7	2	7	ORGANIZER	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
8	2	8	ORGANIZER	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
9	2	9	ORGANIZER	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
10	2	10	ORGANIZER	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
11	3	11	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
12	3	12	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
13	3	13	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
14	3	14	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
15	3	15	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
16	3	16	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
17	3	17	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
18	3	18	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
19	3	19	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
20	3	20	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
21	3	21	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
22	3	22	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
23	3	23	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
24	3	24	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
25	3	25	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
26	3	26	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
27	3	27	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
28	3	28	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
29	3	29	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
30	3	30	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
31	3	31	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
32	3	32	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
33	3	33	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
34	3	34	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
35	3	35	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
36	3	36	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
37	3	37	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
38	3	38	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
39	3	39	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
40	3	40	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
41	3	41	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
42	3	42	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
43	3	43	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
44	3	44	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
45	3	45	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
46	3	46	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
47	3	47	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
48	3	48	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
49	3	49	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
50	3	50	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
51	3	51	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
52	3	52	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
53	3	53	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
54	3	54	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
55	3	55	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
56	3	56	ATTENDEE	f	ACTIVE	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
\.


--
-- Data for Name: accounts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.accounts (id, name, email, currency_code, timezone, short_id, stripe_account_id, stripe_connect_setup_complete, is_suspended, account_verified_at, created_at, updated_at, deleted_at) FROM stdin;
1	Ticketflow Platform Org	admin@ticketflow.local	VND	Asia/Ho_Chi_Minh	acc_admin	acct_mock_admin	t	f	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
2	Global Events Producer Org	organizer@ticketflow.local	VND	Asia/Ho_Chi_Minh	acc_organizer	acct_mock_org	t	f	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
3	Community Attendee Org	attendee@ticketflow.local	VND	Asia/Ho_Chi_Minh	acc_attendee	acct_mock_att	t	f	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
\.


--
-- Data for Name: announcements; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.announcements (id, title, message, type, target_role, recipients_count, created_by, created_at) FROM stdin;
1	Chào mừng đến với nền tảng Ticketflow 2026	Hệ thống bán vé trực tuyến bảo mật, chống đầu cơ và thanh toán 100% online đã chính thức vận hành.	GENERAL	ALL	56	1	2026-12-03 21:57:51.633623+07
2	Cập nhật chính sách hoàn hủy vé sự kiện	Chính sách hoàn tiền tự động 100% khi sự kiện dời ngày hoặc hủy bỏ đã có hiệu lực trên toàn sàn.	POLICY	ALL	56	1	2026-12-06 21:57:51.633623+07
\.


--
-- Data for Name: attendees; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.attendees (id, short_id, public_id, order_id, ticket_tier_id, event_id, first_name, last_name, email, status, barcode, checked_in_at, checked_in_by, checked_out_by, created_at, updated_at, deleted_at, previous_barcode, is_transferred, transferred_at, transfer_to_email, barcode_history) FROM stdin;
1	att_2001	att_pub_1796741871975_1_8t55	1	3	2	Bình 1	Trần	attendee1@ticketflow.local	ACTIVE	TKT-1-1-Y5B6SO	\N	\N	\N	2026-12-08 20:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
2	att_2002	att_pub_1796741871981_2_1jib	1	3	2	Bình 2	Trần	attendee2@ticketflow.local	ACTIVE	TKT-1-2-KWOYBF	\N	\N	\N	2026-12-08 20:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
3	att_2003	att_pub_1796741871983_3_c40k	2	5	3	Chi 1	Lê	attendee3@ticketflow.local	ACTIVE	TKT-2-3-CXIURC	\N	\N	\N	2026-12-08 19:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
4	att_2004	att_pub_1796741871983_4_o9r9	2	5	3	Chi 2	Lê	attendee4@ticketflow.local	ACTIVE	TKT-2-4-OHGEBG	\N	\N	\N	2026-12-08 19:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
5	att_2005	att_pub_1796741871983_5_luk1	2	5	3	Chi 3	Lê	attendee5@ticketflow.local	ACTIVE	TKT-2-5-UJ5W2A	\N	\N	\N	2026-12-08 19:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
6	att_2006	att_pub_1796741871985_6_g2n3	3	7	4	Dũng 1	Phạm	attendee6@ticketflow.local	CANCELLED	TKT-3-6-VOBO4N	\N	\N	\N	2026-12-08 18:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
7	att_2007	att_pub_1796741871986_7_q0i2	4	9	5	Em 1	Hoàng	attendee7@ticketflow.local	ACTIVE	TKT-4-7-GBU3H8	\N	\N	\N	2026-12-08 17:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
8	att_2008	att_pub_1796741871987_8_qa0x	4	9	5	Em 2	Hoàng	attendee8@ticketflow.local	ACTIVE	TKT-4-8-KOAFTM	\N	\N	\N	2026-12-08 17:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
12	att_2012	att_pub_1796741871990_12_g3iv	6	13	7	Huy 1	Vũ	attendee12@ticketflow.local	CANCELLED	TKT-6-12-XX4SZI	\N	\N	\N	2026-12-08 15:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
13	att_2013	att_pub_1796741871991_13_3gb2	7	15	8	Khoa 1	Đặng	attendee13@ticketflow.local	ACTIVE	TKT-7-13-HWCFYM	\N	\N	\N	2026-12-08 14:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
14	att_2014	att_pub_1796741871991_14_ebaw	7	15	8	Khoa 2	Đặng	attendee14@ticketflow.local	ACTIVE	TKT-7-14-MEWNDS	\N	\N	\N	2026-12-08 14:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
15	att_2015	att_pub_1796741871992_15_up5m	8	102	9	Lan 1	Bùi	attendee15@ticketflow.local	ACTIVE	TKT-8-15-TOE11S	\N	\N	\N	2026-12-08 13:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
16	att_2016	att_pub_1796741871992_16_ere9	8	102	9	Lan 2	Bùi	attendee16@ticketflow.local	ACTIVE	TKT-8-16-BB93VK	\N	\N	\N	2026-12-08 13:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
17	att_2017	att_pub_1796741871992_17_yh39	8	102	9	Lan 3	Bùi	attendee17@ticketflow.local	ACTIVE	TKT-8-17-JSHMHY	\N	\N	\N	2026-12-08 13:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
18	att_2018	att_pub_1796741871993_18_pn2y	9	201	10	Mai 1	Đỗ	attendee18@ticketflow.local	ACTIVE	TKT-9-18-2UDW2S	\N	\N	\N	2026-12-08 12:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
19	att_2019	att_pub_1796741871994_19_sgn1	10	201	11	Nam 1	Hồ	attendee19@ticketflow.local	CANCELLED	TKT-10-19-6IQGGJ	\N	\N	\N	2026-12-08 11:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
20	att_2020	att_pub_1796741871994_20_gesb	10	201	11	Nam 2	Hồ	attendee20@ticketflow.local	CANCELLED	TKT-10-20-3542ST	\N	\N	\N	2026-12-08 11:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
21	att_2021	att_pub_1796741871995_21_sfmj	11	201	12	Oanh 1	Ngô	attendee21@ticketflow.local	ACTIVE	TKT-11-21-KYB2X1	\N	\N	\N	2026-12-08 10:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
22	att_2022	att_pub_1796741871995_22_dipb	11	201	12	Oanh 2	Ngô	attendee22@ticketflow.local	ACTIVE	TKT-11-22-630FID	\N	\N	\N	2026-12-08 10:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
23	att_2023	att_pub_1796741871996_23_lmqg	11	201	12	Oanh 3	Ngô	attendee23@ticketflow.local	ACTIVE	TKT-11-23-WEOFMT	\N	\N	\N	2026-12-08 10:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
25	att_2025	att_pub_1796741871998_25_atzp	13	201	14	Quang 1	Lý	attendee25@ticketflow.local	CANCELLED	TKT-13-25-SB76VN	\N	\N	\N	2026-12-08 08:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
26	att_2026	att_pub_1796741871999_26_3rsi	13	201	14	Quang 2	Lý	attendee26@ticketflow.local	CANCELLED	TKT-13-26-XQE2HR	\N	\N	\N	2026-12-08 08:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
27	att_2027	att_pub_1796741872000_27_rbrm	14	201	15	Sơn 1	Nguyễn	attendee27@ticketflow.local	ACTIVE	TKT-14-27-XIMN5M	\N	\N	\N	2026-12-08 07:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
28	att_2028	att_pub_1796741872000_28_yzri	14	201	15	Sơn 2	Nguyễn	attendee28@ticketflow.local	ACTIVE	TKT-14-28-NDPLAG	\N	\N	\N	2026-12-08 07:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
29	att_2029	att_pub_1796741872001_29_t7ju	14	201	15	Sơn 3	Nguyễn	attendee29@ticketflow.local	ACTIVE	TKT-14-29-0PY3EU	\N	\N	\N	2026-12-08 07:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
30	att_2030	att_pub_1796741872001_30_xzxg	15	201	16	Thảo 1	Trần	attendee30@ticketflow.local	ACTIVE	TKT-15-30-7HLEYG	\N	\N	\N	2026-12-08 06:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
31	att_2031	att_pub_1796741872002_31_rzka	16	201	17	Uyên 1	Lê	attendee31@ticketflow.local	ACTIVE	TKT-16-31-3YQC9X	\N	\N	\N	2026-12-08 05:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
32	att_2032	att_pub_1796741872002_32_g7sv	16	201	17	Uyên 2	Lê	attendee32@ticketflow.local	ACTIVE	TKT-16-32-EWL0QT	\N	\N	\N	2026-12-08 05:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
33	att_2033	att_pub_1796741872004_33_4cv5	17	201	18	Việt 1	Phạm	attendee33@ticketflow.local	CANCELLED	TKT-17-33-3WNNZD	\N	\N	\N	2026-12-08 04:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
34	att_2034	att_pub_1796741872004_34_wl2r	17	201	18	Việt 2	Phạm	attendee34@ticketflow.local	CANCELLED	TKT-17-34-P2UIDN	\N	\N	\N	2026-12-08 04:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
35	att_2035	att_pub_1796741872004_35_vv6c	17	201	18	Việt 3	Phạm	attendee35@ticketflow.local	CANCELLED	TKT-17-35-QDID3Y	\N	\N	\N	2026-12-08 04:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
36	att_2036	att_pub_1796741872005_36_033w	18	201	19	Xuân 1	Hoàng	attendee36@ticketflow.local	ACTIVE	TKT-18-36-8YRLLK	\N	\N	\N	2026-12-08 03:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
39	att_2039	att_pub_1796741872008_39_etfy	20	201	21	An 1	Vũ	attendee39@ticketflow.local	CANCELLED	TKT-20-39-2J8R19	\N	\N	\N	2026-12-08 01:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
40	att_2040	att_pub_1796741872008_40_fivq	20	201	21	An 2	Vũ	attendee40@ticketflow.local	CANCELLED	TKT-20-40-DCTCG4	\N	\N	\N	2026-12-08 01:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
24	att_2024	att_pub_1796741871997_24_9hc7	12	201	13	Phúc 1	Dương	attendee24@ticketflow.local	CANCELLED	TKT-12-24-9G3RKP	\N	\N	\N	2026-12-08 09:57:51.633623+07	2026-12-08 22:12:56.491152+07	\N	\N	f	\N	\N	[]
37	att_2037	att_pub_1796741872007_37_jbb7	19	201	20	Yến 1	Phan	attendee37@ticketflow.local	CANCELLED	TKT-19-37-Y854I8	\N	\N	\N	2026-12-08 02:57:51.633623+07	2026-12-08 22:12:56.496502+07	\N	\N	f	\N	\N	[]
38	att_2038	att_pub_1796741872007_38_3l46	19	201	20	Yến 2	Phan	attendee38@ticketflow.local	CANCELLED	TKT-19-38-PYA5QB	\N	\N	\N	2026-12-08 02:57:51.633623+07	2026-12-08 22:12:56.496502+07	\N	\N	f	\N	\N	[]
41	att_2041	att_pub_1796741872008_41_w069	20	201	21	An 3	Vũ	attendee41@ticketflow.local	CANCELLED	TKT-20-41-QCFIJX	\N	\N	\N	2026-12-08 01:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
42	att_2042	att_pub_1796741872009_42_8k92	21	201	22	Bình 1	Đặng	attendee42@ticketflow.local	ACTIVE	TKT-21-42-V46MSO	\N	\N	\N	2026-12-08 00:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
43	att_2043	att_pub_1796741872010_43_hyn8	22	201	23	Chi 1	Bùi	attendee43@ticketflow.local	ACTIVE	TKT-22-43-A0LCWF	\N	\N	\N	2026-12-07 23:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
44	att_2044	att_pub_1796741872010_44_d9v8	22	201	23	Chi 2	Bùi	attendee44@ticketflow.local	ACTIVE	TKT-22-44-PZTG1D	\N	\N	\N	2026-12-07 23:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
45	att_2045	att_pub_1796741872011_45_o8r1	23	201	24	Dũng 1	Đỗ	attendee45@ticketflow.local	ACTIVE	TKT-23-45-PXO93X	\N	\N	\N	2026-12-07 22:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
46	att_2046	att_pub_1796741872011_46_y2jx	23	201	24	Dũng 2	Đỗ	attendee46@ticketflow.local	ACTIVE	TKT-23-46-G1U3VT	\N	\N	\N	2026-12-07 22:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
47	att_2047	att_pub_1796741872012_47_dmvq	23	201	24	Dũng 3	Đỗ	attendee47@ticketflow.local	ACTIVE	TKT-23-47-GRJ52U	\N	\N	\N	2026-12-07 22:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
48	att_2048	att_pub_1796741872013_48_hkrt	24	201	25	Em 1	Hồ	attendee48@ticketflow.local	CANCELLED	TKT-24-48-J1AFX0	\N	\N	\N	2026-12-07 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
49	att_2049	att_pub_1796741872014_49_olrb	25	201	26	Giang 1	Ngô	attendee49@ticketflow.local	ACTIVE	TKT-25-49-LYGRK3	\N	\N	\N	2026-12-07 20:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
50	att_2050	att_pub_1796741872014_50_dpye	25	201	26	Giang 2	Ngô	attendee50@ticketflow.local	ACTIVE	TKT-25-50-UEQM8O	\N	\N	\N	2026-12-07 20:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
54	att_2054	att_pub_1796741872017_54_n54g	27	201	28	Khoa 1	Lý	attendee54@ticketflow.local	CANCELLED	TKT-27-54-QYVHRF	\N	\N	\N	2026-12-07 18:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
55	att_2055	att_pub_1796741872017_55_dvt5	28	201	29	Lan 1	Nguyễn	attendee55@ticketflow.local	ACTIVE	TKT-28-55-ZXL88C	\N	\N	\N	2026-12-07 17:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
56	att_2056	att_pub_1796741872018_56_xq7z	28	201	29	Lan 2	Nguyễn	attendee56@ticketflow.local	ACTIVE	TKT-28-56-E12KRN	\N	\N	\N	2026-12-07 17:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
57	att_2057	att_pub_1796741872018_57_6hhz	29	201	30	Mai 1	Trần	attendee57@ticketflow.local	ACTIVE	TKT-29-57-HTSSMW	\N	\N	\N	2026-12-07 16:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
58	att_2058	att_pub_1796741872018_58_nxyv	29	201	30	Mai 2	Trần	attendee58@ticketflow.local	ACTIVE	TKT-29-58-WA86P6	\N	\N	\N	2026-12-07 16:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
59	att_2059	att_pub_1796741872019_59_kaaq	29	201	30	Mai 3	Trần	attendee59@ticketflow.local	ACTIVE	TKT-29-59-PRVYVE	\N	\N	\N	2026-12-07 16:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
60	att_2060	att_pub_1796741872019_60_d7lz	30	201	31	Nam 1	Lê	attendee60@ticketflow.local	ACTIVE	TKT-30-60-S73IMH	\N	\N	\N	2026-12-07 15:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
61	att_2061	att_pub_1796741872020_61_4ude	31	201	32	Oanh 1	Phạm	attendee61@ticketflow.local	CANCELLED	TKT-31-61-S0DY2S	\N	\N	\N	2026-12-07 14:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
62	att_2062	att_pub_1796741872021_62_4g9k	31	201	32	Oanh 2	Phạm	attendee62@ticketflow.local	CANCELLED	TKT-31-62-U6MIK8	\N	\N	\N	2026-12-07 14:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
63	att_2063	att_pub_1796741872022_63_1m9p	32	201	33	Phúc 1	Hoàng	attendee63@ticketflow.local	ACTIVE	TKT-32-63-49OJSP	\N	\N	\N	2026-12-07 13:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
64	att_2064	att_pub_1796741872022_64_l23t	32	201	33	Phúc 2	Hoàng	attendee64@ticketflow.local	ACTIVE	TKT-32-64-7Q0NXO	\N	\N	\N	2026-12-07 13:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
65	att_2065	att_pub_1796741872022_65_4lnv	32	201	33	Phúc 3	Hoàng	attendee65@ticketflow.local	ACTIVE	TKT-32-65-Q2NPLM	\N	\N	\N	2026-12-07 13:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
67	att_2067	att_pub_1796741872024_67_xfxe	34	201	35	Sơn 1	Vũ	attendee67@ticketflow.local	CANCELLED	TKT-34-67-EAM4Y0	\N	\N	\N	2026-12-07 11:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
68	att_2068	att_pub_1796741872025_68_cdms	34	201	35	Sơn 2	Vũ	attendee68@ticketflow.local	CANCELLED	TKT-34-68-1BX130	\N	\N	\N	2026-12-07 11:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
69	att_2069	att_pub_1796741872025_69_y6w5	35	201	36	Thảo 1	Đặng	attendee69@ticketflow.local	ACTIVE	TKT-35-69-GAJ4MN	\N	\N	\N	2026-12-07 10:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
70	att_2070	att_pub_1796741872026_70_6zjf	35	201	36	Thảo 2	Đặng	attendee70@ticketflow.local	ACTIVE	TKT-35-70-CSQUAZ	\N	\N	\N	2026-12-07 10:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
71	att_2071	att_pub_1796741872026_71_sxq0	35	201	36	Thảo 3	Đặng	attendee71@ticketflow.local	ACTIVE	TKT-35-71-PEHWZ2	\N	\N	\N	2026-12-07 10:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
72	att_2072	att_pub_1796741872027_72_vp14	36	201	37	Uyên 1	Bùi	attendee72@ticketflow.local	ACTIVE	TKT-36-72-LLSBBI	\N	\N	\N	2026-12-07 09:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
73	att_2073	att_pub_1796741872028_73_9d7o	37	201	38	Việt 1	Đỗ	attendee73@ticketflow.local	ACTIVE	TKT-37-73-L6Z81W	\N	\N	\N	2026-12-07 08:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
74	att_2074	att_pub_1796741872028_74_aw07	37	201	38	Việt 2	Đỗ	attendee74@ticketflow.local	ACTIVE	TKT-37-74-C9DFH7	\N	\N	\N	2026-12-07 08:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
75	att_2075	att_pub_1796741872029_75_0gdx	38	201	39	Xuân 1	Hồ	attendee75@ticketflow.local	CANCELLED	TKT-38-75-E2USXU	\N	\N	\N	2026-12-07 07:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
76	att_2076	att_pub_1796741872029_76_m9xr	38	201	39	Xuân 2	Hồ	attendee76@ticketflow.local	CANCELLED	TKT-38-76-8J79EF	\N	\N	\N	2026-12-07 07:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
77	att_2077	att_pub_1796741872030_77_03b7	38	201	39	Xuân 3	Hồ	attendee77@ticketflow.local	CANCELLED	TKT-38-77-0MCNIK	\N	\N	\N	2026-12-07 07:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
78	att_2078	att_pub_1796741872030_78_eqsk	39	201	40	Yến 1	Ngô	attendee78@ticketflow.local	ACTIVE	TKT-39-78-DE1SBF	\N	\N	\N	2026-12-07 06:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
66	att_2066	att_pub_1796741872024_66_8nvt	33	201	34	Quang 1	Phan	attendee66@ticketflow.local	CANCELLED	TKT-33-66-N6X5NI	\N	\N	\N	2026-12-07 12:57:51.633623+07	2026-12-08 22:12:56.507067+07	\N	\N	f	\N	\N	[]
79	att_2079	att_pub_1796741872031_79_6asw	40	201	41	An 1	Dương	attendee79@ticketflow.local	CANCELLED	TKT-40-79-2J9RZQ	\N	\N	\N	2026-12-07 05:57:51.633623+07	2026-12-08 22:12:56.509788+07	\N	\N	f	\N	\N	[]
80	att_2080	att_pub_1796741872032_80_aki7	40	201	41	An 2	Dương	attendee80@ticketflow.local	CANCELLED	TKT-40-80-O3K4IW	\N	\N	\N	2026-12-07 05:57:51.633623+07	2026-12-08 22:12:56.509788+07	\N	\N	f	\N	\N	[]
81	att_2081	att_pub_1796741872032_81_fk93	41	201	42	Bình 1	Lý	attendee81@ticketflow.local	CANCELLED	TKT-41-81-OEXWZ1	\N	\N	\N	2026-12-07 04:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
82	att_2082	att_pub_1796741872032_82_x255	41	201	42	Bình 2	Lý	attendee82@ticketflow.local	CANCELLED	TKT-41-82-65YGBQ	\N	\N	\N	2026-12-07 04:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
83	att_2083	att_pub_1796741872033_83_5gz4	41	201	42	Bình 3	Lý	attendee83@ticketflow.local	CANCELLED	TKT-41-83-D6LADW	\N	\N	\N	2026-12-07 04:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
84	att_2084	att_pub_1796741872033_84_zdji	42	201	43	Chi 1	Nguyễn	attendee84@ticketflow.local	ACTIVE	TKT-42-84-OU4Z71	\N	\N	\N	2026-12-07 03:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
85	att_2085	att_pub_1796741872034_85_hycc	43	201	44	Dũng 1	Trần	attendee85@ticketflow.local	ACTIVE	TKT-43-85-06R389	\N	\N	\N	2026-12-07 02:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
86	att_2086	att_pub_1796741872035_86_tmtl	43	201	44	Dũng 2	Trần	attendee86@ticketflow.local	ACTIVE	TKT-43-86-JTWX0T	\N	\N	\N	2026-12-07 02:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
87	att_2087	att_pub_1796741872036_87_br8f	44	201	45	Em 1	Lê	attendee87@ticketflow.local	ACTIVE	TKT-44-87-JVDQTI	\N	\N	\N	2026-12-07 01:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
88	att_2088	att_pub_1796741872036_88_pyqs	44	201	45	Em 2	Lê	attendee88@ticketflow.local	ACTIVE	TKT-44-88-58XY72	\N	\N	\N	2026-12-07 01:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
89	att_2089	att_pub_1796741872037_89_bnq5	44	201	45	Em 3	Lê	attendee89@ticketflow.local	ACTIVE	TKT-44-89-8SMNOL	\N	\N	\N	2026-12-07 01:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
90	att_2090	att_pub_1796741872037_90_xygq	45	201	46	Giang 1	Phạm	attendee90@ticketflow.local	CANCELLED	TKT-45-90-9UD30Z	\N	\N	\N	2026-12-07 00:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
91	att_2091	att_pub_1796741872038_91_qjf6	46	201	47	Huy 1	Hoàng	attendee91@ticketflow.local	ACTIVE	TKT-46-91-CUXV8E	\N	\N	\N	2026-12-06 23:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
92	att_2092	att_pub_1796741872038_92_5xzt	46	201	47	Huy 2	Hoàng	attendee92@ticketflow.local	ACTIVE	TKT-46-92-GYICT2	\N	\N	\N	2026-12-06 23:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
96	att_2096	att_pub_1796741872040_96_kcw1	48	201	49	Lan 1	Vũ	attendee96@ticketflow.local	CANCELLED	TKT-48-96-422YB5	\N	\N	\N	2026-12-06 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
97	att_2097	att_pub_1796741872041_97_0kub	49	201	50	Mai 1	Đặng	attendee97@ticketflow.local	ACTIVE	TKT-49-97-15SDXY	\N	\N	\N	2026-12-06 20:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
98	att_2098	att_pub_1796741872041_98_pzq8	49	201	50	Mai 2	Đặng	attendee98@ticketflow.local	ACTIVE	TKT-49-98-ZGTRMT	\N	\N	\N	2026-12-06 20:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
99	att_2099	att_pub_1796741872042_99_sh7w	50	1	1	Nam 1	Bùi	attendee99@ticketflow.local	ACTIVE	TKT-50-99-XYI9S5	\N	\N	\N	2026-12-06 19:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
100	att_2100	att_pub_1796741872043_100_798e	50	1	1	Nam 2	Bùi	attendee100@ticketflow.local	ACTIVE	TKT-50-100-QPCAPW	\N	\N	\N	2026-12-06 19:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
101	att_2101	att_pub_1796741872043_101_z9ck	50	1	1	Nam 3	Bùi	attendee101@ticketflow.local	ACTIVE	TKT-50-101-6VJLJA	\N	\N	\N	2026-12-06 19:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
102	att_2102	att_pub_1796741872044_102_ey66	51	3	2	Oanh 1	Đỗ	attendee102@ticketflow.local	ACTIVE	TKT-51-102-U9HG3G	\N	\N	\N	2026-12-06 18:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
103	att_2103	att_pub_1796741872044_103_nxj5	52	5	3	Phúc 1	Hồ	attendee103@ticketflow.local	CANCELLED	TKT-52-103-XW9FBV	\N	\N	\N	2026-12-06 17:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
104	att_2104	att_pub_1796741872045_104_t1sg	52	5	3	Phúc 2	Hồ	attendee104@ticketflow.local	CANCELLED	TKT-52-104-8IP2B4	\N	\N	\N	2026-12-06 17:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
105	att_2105	att_pub_1796741872046_105_pxeo	53	7	4	Quang 1	Ngô	attendee105@ticketflow.local	ACTIVE	TKT-53-105-T8ULX9	\N	\N	\N	2026-12-06 16:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
106	att_2106	att_pub_1796741872046_106_1r60	53	7	4	Quang 2	Ngô	attendee106@ticketflow.local	ACTIVE	TKT-53-106-9VZNGR	\N	\N	\N	2026-12-06 16:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
107	att_2107	att_pub_1796741872047_107_4441	53	7	4	Quang 3	Ngô	attendee107@ticketflow.local	ACTIVE	TKT-53-107-4R18AU	\N	\N	\N	2026-12-06 16:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
109	att_2109	att_pub_1796741872048_109_un8v	55	11	6	Thảo 1	Lý	attendee109@ticketflow.local	CANCELLED	TKT-55-109-TB3WIJ	\N	\N	\N	2026-12-06 14:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
110	att_2110	att_pub_1796741872049_110_lpqc	55	11	6	Thảo 2	Lý	attendee110@ticketflow.local	CANCELLED	TKT-55-110-7XS8FF	\N	\N	\N	2026-12-06 14:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
111	att_2111	att_pub_1796741872050_111_f12n	56	13	7	Uyên 1	Nguyễn	attendee111@ticketflow.local	ACTIVE	TKT-56-111-XAXG2S	\N	\N	\N	2026-12-06 13:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
112	att_2112	att_pub_1796741872050_112_k7oc	56	13	7	Uyên 2	Nguyễn	attendee112@ticketflow.local	ACTIVE	TKT-56-112-ZO19MU	\N	\N	\N	2026-12-06 13:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
113	att_2113	att_pub_1796741872051_113_14y5	56	13	7	Uyên 3	Nguyễn	attendee113@ticketflow.local	ACTIVE	TKT-56-113-MHBMOY	\N	\N	\N	2026-12-06 13:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
114	att_2114	att_pub_1796741872052_114_frmp	57	15	8	Việt 1	Trần	attendee114@ticketflow.local	ACTIVE	TKT-57-114-DNGVZL	\N	\N	\N	2026-12-06 12:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
115	att_2115	att_pub_1796741872053_115_8kqq	58	102	9	Xuân 1	Lê	attendee115@ticketflow.local	ACTIVE	TKT-58-115-9DKEWJ	\N	\N	\N	2026-12-06 11:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
116	att_2116	att_pub_1796741872053_116_5tn5	58	102	9	Xuân 2	Lê	attendee116@ticketflow.local	ACTIVE	TKT-58-116-MGU73C	\N	\N	\N	2026-12-06 11:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
117	att_2117	att_pub_1796741872054_117_2m7w	59	201	10	Yến 1	Phạm	attendee117@ticketflow.local	CANCELLED	TKT-59-117-9BBOGV	\N	\N	\N	2026-12-06 10:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
118	att_2118	att_pub_1796741872054_118_lw9z	59	201	10	Yến 2	Phạm	attendee118@ticketflow.local	CANCELLED	TKT-59-118-C6ZUSZ	\N	\N	\N	2026-12-06 10:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
119	att_2119	att_pub_1796741872055_119_g2pt	59	201	10	Yến 3	Phạm	attendee119@ticketflow.local	CANCELLED	TKT-59-119-KL65QE	\N	\N	\N	2026-12-06 10:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
120	att_2120	att_pub_1796741872056_120_217g	60	201	11	An 1	Hoàng	attendee120@ticketflow.local	ACTIVE	TKT-60-120-K3U6S3	\N	\N	\N	2026-12-06 09:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
108	att_2108	att_pub_1796741872047_108_j3vr	54	9	5	Sơn 1	Dương	attendee108@ticketflow.local	CANCELLED	TKT-54-108-X7N7ER	\N	\N	\N	2026-12-06 15:57:51.633623+07	2026-12-08 22:12:56.515689+07	\N	\N	f	\N	\N	[]
123	att_2123	att_pub_1796741872059_123_1tlt	62	201	13	Chi 1	Vũ	attendee123@ticketflow.local	CANCELLED	TKT-62-123-1BMRJP	\N	\N	\N	2026-12-06 07:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
124	att_2124	att_pub_1796741872059_124_8mjv	62	201	13	Chi 2	Vũ	attendee124@ticketflow.local	CANCELLED	TKT-62-124-HN35S6	\N	\N	\N	2026-12-06 07:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
125	att_2125	att_pub_1796741872059_125_msck	62	201	13	Chi 3	Vũ	attendee125@ticketflow.local	CANCELLED	TKT-62-125-QT83Z1	\N	\N	\N	2026-12-06 07:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
126	att_2126	att_pub_1796741872060_126_g3o4	63	201	14	Dũng 1	Đặng	attendee126@ticketflow.local	ACTIVE	TKT-63-126-YEZ73A	\N	\N	\N	2026-12-06 06:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
127	att_2127	att_pub_1796741872060_127_vzzj	64	201	15	Em 1	Bùi	attendee127@ticketflow.local	ACTIVE	TKT-64-127-1E73L8	\N	\N	\N	2026-12-06 05:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
128	att_2128	att_pub_1796741872061_128_whhj	64	201	15	Em 2	Bùi	attendee128@ticketflow.local	ACTIVE	TKT-64-128-OUFL3A	\N	\N	\N	2026-12-06 05:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
129	att_2129	att_pub_1796741872062_129_67z6	65	201	16	Giang 1	Đỗ	attendee129@ticketflow.local	ACTIVE	TKT-65-129-AVY3EV	\N	\N	\N	2026-12-06 04:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
130	att_2130	att_pub_1796741872062_130_gjk7	65	201	16	Giang 2	Đỗ	attendee130@ticketflow.local	ACTIVE	TKT-65-130-KUWUYR	\N	\N	\N	2026-12-06 04:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
131	att_2131	att_pub_1796741872063_131_xf3v	65	201	16	Giang 3	Đỗ	attendee131@ticketflow.local	ACTIVE	TKT-65-131-RUH8P9	\N	\N	\N	2026-12-06 04:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
132	att_2132	att_pub_1796741872064_132_5kvc	66	201	17	Huy 1	Hồ	attendee132@ticketflow.local	CANCELLED	TKT-66-132-UGZDN5	\N	\N	\N	2026-12-06 03:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
133	att_2133	att_pub_1796741872066_133_s6i7	67	201	18	Khoa 1	Ngô	attendee133@ticketflow.local	ACTIVE	TKT-67-133-HFGQKR	\N	\N	\N	2026-12-06 02:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
134	att_2134	att_pub_1796741872066_134_xw9i	67	201	18	Khoa 2	Ngô	attendee134@ticketflow.local	ACTIVE	TKT-67-134-OT8B3U	\N	\N	\N	2026-12-06 02:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
138	att_2138	att_pub_1796741872068_138_edrk	69	201	20	Mai 1	Lý	attendee138@ticketflow.local	CANCELLED	TKT-69-138-8SBA88	\N	\N	\N	2026-12-06 00:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
139	att_2139	att_pub_1796741872069_139_3ejl	70	201	21	Nam 1	Nguyễn	attendee139@ticketflow.local	ACTIVE	TKT-70-139-CKFLKP	\N	\N	\N	2026-12-05 23:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
140	att_2140	att_pub_1796741872069_140_jtyr	70	201	21	Nam 2	Nguyễn	attendee140@ticketflow.local	ACTIVE	TKT-70-140-KH1GEO	\N	\N	\N	2026-12-05 23:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
141	att_2141	att_pub_1796741872070_141_psic	71	201	22	Oanh 1	Trần	attendee141@ticketflow.local	ACTIVE	TKT-71-141-Q4YCWR	\N	\N	\N	2026-12-05 22:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
142	att_2142	att_pub_1796741872071_142_tr38	71	201	22	Oanh 2	Trần	attendee142@ticketflow.local	ACTIVE	TKT-71-142-60U408	\N	\N	\N	2026-12-05 22:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
143	att_2143	att_pub_1796741872071_143_6ggp	71	201	22	Oanh 3	Trần	attendee143@ticketflow.local	ACTIVE	TKT-71-143-EL0VPV	\N	\N	\N	2026-12-05 22:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
144	att_2144	att_pub_1796741872072_144_nw7w	72	201	23	Phúc 1	Lê	attendee144@ticketflow.local	ACTIVE	TKT-72-144-S9ZGL5	\N	\N	\N	2026-12-05 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
145	att_2145	att_pub_1796741872072_145_bya3	73	201	24	Quang 1	Phạm	attendee145@ticketflow.local	CANCELLED	TKT-73-145-UN02ET	\N	\N	\N	2026-12-05 20:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
146	att_2146	att_pub_1796741872073_146_75tb	73	201	24	Quang 2	Phạm	attendee146@ticketflow.local	CANCELLED	TKT-73-146-I3VZYV	\N	\N	\N	2026-12-05 20:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
147	att_2147	att_pub_1796741872073_147_mmq3	74	201	25	Sơn 1	Hoàng	attendee147@ticketflow.local	ACTIVE	TKT-74-147-X6SZ4D	\N	\N	\N	2026-12-05 19:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
148	att_2148	att_pub_1796741872073_148_qse9	74	201	25	Sơn 2	Hoàng	attendee148@ticketflow.local	ACTIVE	TKT-74-148-JCVDT4	\N	\N	\N	2026-12-05 19:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
149	att_2149	att_pub_1796741872074_149_8lhl	74	201	25	Sơn 3	Hoàng	attendee149@ticketflow.local	ACTIVE	TKT-74-149-MKRUVB	\N	\N	\N	2026-12-05 19:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
151	att_2151	att_pub_1796741872075_151_rx9t	76	201	27	Uyên 1	Vũ	attendee151@ticketflow.local	CANCELLED	TKT-76-151-YZR762	\N	\N	\N	2026-12-05 17:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
152	att_2152	att_pub_1796741872075_152_tiyw	76	201	27	Uyên 2	Vũ	attendee152@ticketflow.local	CANCELLED	TKT-76-152-9DIBFH	\N	\N	\N	2026-12-05 17:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
153	att_2153	att_pub_1796741872077_153_nei3	77	201	28	Việt 1	Đặng	attendee153@ticketflow.local	ACTIVE	TKT-77-153-8MJ0HC	\N	\N	\N	2026-12-05 16:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
154	att_2154	att_pub_1796741872077_154_ewpv	77	201	28	Việt 2	Đặng	attendee154@ticketflow.local	ACTIVE	TKT-77-154-PLCI95	\N	\N	\N	2026-12-05 16:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
155	att_2155	att_pub_1796741872077_155_h3ud	77	201	28	Việt 3	Đặng	attendee155@ticketflow.local	ACTIVE	TKT-77-155-GGXYGS	\N	\N	\N	2026-12-05 16:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
156	att_2156	att_pub_1796741872078_156_36cn	78	201	29	Xuân 1	Bùi	attendee156@ticketflow.local	ACTIVE	TKT-78-156-CMC4TV	\N	\N	\N	2026-12-05 15:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
157	att_2157	att_pub_1796741872079_157_84nl	79	201	30	Yến 1	Đỗ	attendee157@ticketflow.local	ACTIVE	TKT-79-157-I47WMY	\N	\N	\N	2026-12-05 14:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
158	att_2158	att_pub_1796741872079_158_2odf	79	201	30	Yến 2	Đỗ	attendee158@ticketflow.local	ACTIVE	TKT-79-158-3J07CT	\N	\N	\N	2026-12-05 14:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
159	att_2159	att_pub_1796741872080_159_xi47	80	201	31	An 1	Hồ	attendee159@ticketflow.local	CANCELLED	TKT-80-159-EVDT0C	\N	\N	\N	2026-12-05 13:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
160	att_2160	att_pub_1796741872081_160_cbcx	80	201	31	An 2	Hồ	attendee160@ticketflow.local	CANCELLED	TKT-80-160-IYUMVX	\N	\N	\N	2026-12-05 13:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
135	att_2135	att_pub_1796741872067_135_pn5m	68	201	19	Lan 1	Dương	attendee135@ticketflow.local	CANCELLED	TKT-68-135-PEE4BB	\N	\N	\N	2026-12-06 01:57:51.633623+07	2026-12-08 22:12:56.523015+07	\N	\N	f	\N	\N	[]
136	att_2136	att_pub_1796741872067_136_1wu7	68	201	19	Lan 2	Dương	attendee136@ticketflow.local	CANCELLED	TKT-68-136-1UDDCV	\N	\N	\N	2026-12-06 01:57:51.633623+07	2026-12-08 22:12:56.523015+07	\N	\N	f	\N	\N	[]
150	att_2150	att_pub_1796741872074_150_yeha	75	201	26	Thảo 1	Phan	attendee150@ticketflow.local	CANCELLED	TKT-75-150-MB62JN	\N	\N	\N	2026-12-05 18:57:51.633623+07	2026-12-08 22:12:56.526493+07	\N	\N	f	\N	\N	[]
161	att_2161	att_pub_1796741872081_161_4q7c	80	201	31	An 3	Hồ	attendee161@ticketflow.local	CANCELLED	TKT-80-161-DQXUTN	\N	\N	\N	2026-12-05 13:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
162	att_2162	att_pub_1796741872082_162_pug8	81	201	32	Bình 1	Ngô	attendee162@ticketflow.local	ACTIVE	TKT-81-162-4E696S	\N	\N	\N	2026-12-05 12:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
165	att_2165	att_pub_1796741872084_165_ally	83	201	34	Dũng 1	Lý	attendee165@ticketflow.local	CANCELLED	TKT-83-165-03AHM8	\N	\N	\N	2026-12-05 10:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
166	att_2166	att_pub_1796741872085_166_yxgn	83	201	34	Dũng 2	Lý	attendee166@ticketflow.local	CANCELLED	TKT-83-166-PIKNYS	\N	\N	\N	2026-12-05 10:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
167	att_2167	att_pub_1796741872085_167_addp	83	201	34	Dũng 3	Lý	attendee167@ticketflow.local	CANCELLED	TKT-83-167-N72LX1	\N	\N	\N	2026-12-05 10:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
168	att_2168	att_pub_1796741872086_168_zxek	84	201	35	Em 1	Nguyễn	attendee168@ticketflow.local	ACTIVE	TKT-84-168-KI0Q6G	\N	\N	\N	2026-12-05 09:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
169	att_2169	att_pub_1796741872087_169_wmir	85	201	36	Giang 1	Trần	attendee169@ticketflow.local	ACTIVE	TKT-85-169-4XJH3V	\N	\N	\N	2026-12-05 08:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
170	att_2170	att_pub_1796741872087_170_j485	85	201	36	Giang 2	Trần	attendee170@ticketflow.local	ACTIVE	TKT-85-170-N5QMI1	\N	\N	\N	2026-12-05 08:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N	[]
9	att_2009	att_pub_1796741871989_9_kywm	5	11	6	Giang 1	Phan	attendee9@ticketflow.local	CANCELLED	TKT-5-9-6CCFBB	\N	\N	\N	2026-12-08 16:57:51.633623+07	2026-12-08 22:12:56.469785+07	\N	\N	f	\N	\N	[]
10	att_2010	att_pub_1796741871989_10_7j5w	5	11	6	Giang 2	Phan	attendee10@ticketflow.local	CANCELLED	TKT-5-10-S84UVJ	\N	\N	\N	2026-12-08 16:57:51.633623+07	2026-12-08 22:12:56.469785+07	\N	\N	f	\N	\N	[]
11	att_2011	att_pub_1796741871989_11_qthi	5	11	6	Giang 3	Phan	attendee11@ticketflow.local	CANCELLED	TKT-5-11-X2WCOY	\N	\N	\N	2026-12-08 16:57:51.633623+07	2026-12-08 22:12:56.469785+07	\N	\N	f	\N	\N	[]
51	att_2051	att_pub_1796741872015_51_q69s	26	201	27	Huy 1	Dương	attendee51@ticketflow.local	CANCELLED	TKT-26-51-DE7OJ1	\N	\N	\N	2026-12-07 19:57:51.633623+07	2026-12-08 22:12:56.503219+07	\N	\N	f	\N	\N	[]
52	att_2052	att_pub_1796741872015_52_h7e5	26	201	27	Huy 2	Dương	attendee52@ticketflow.local	CANCELLED	TKT-26-52-COGHLQ	\N	\N	\N	2026-12-07 19:57:51.633623+07	2026-12-08 22:12:56.503219+07	\N	\N	f	\N	\N	[]
53	att_2053	att_pub_1796741872016_53_l8mx	26	201	27	Huy 3	Dương	attendee53@ticketflow.local	CANCELLED	TKT-26-53-XLBH4G	\N	\N	\N	2026-12-07 19:57:51.633623+07	2026-12-08 22:12:56.503219+07	\N	\N	f	\N	\N	[]
93	att_2093	att_pub_1796741872039_93_kigj	47	201	48	Khoa 1	Phan	attendee93@ticketflow.local	CANCELLED	TKT-47-93-MPSCNB	\N	\N	\N	2026-12-06 22:57:51.633623+07	2026-12-08 22:12:56.513428+07	\N	\N	f	\N	\N	[]
94	att_2094	att_pub_1796741872039_94_0z8p	47	201	48	Khoa 2	Phan	attendee94@ticketflow.local	CANCELLED	TKT-47-94-JFDS55	\N	\N	\N	2026-12-06 22:57:51.633623+07	2026-12-08 22:12:56.513428+07	\N	\N	f	\N	\N	[]
95	att_2095	att_pub_1796741872039_95_940k	47	201	48	Khoa 3	Phan	attendee95@ticketflow.local	CANCELLED	TKT-47-95-4PX85Y	\N	\N	\N	2026-12-06 22:57:51.633623+07	2026-12-08 22:12:56.513428+07	\N	\N	f	\N	\N	[]
121	att_2121	att_pub_1796741872057_121_6iu5	61	201	12	Bình 1	Phan	attendee121@ticketflow.local	CANCELLED	TKT-61-121-24OQAD	\N	\N	\N	2026-12-06 08:57:51.633623+07	2026-12-08 22:12:56.518902+07	\N	\N	f	\N	\N	[]
122	att_2122	att_pub_1796741872057_122_m08x	61	201	12	Bình 2	Phan	attendee122@ticketflow.local	CANCELLED	TKT-61-122-22QDYN	\N	\N	\N	2026-12-06 08:57:51.633623+07	2026-12-08 22:12:56.518902+07	\N	\N	f	\N	\N	[]
137	att_2137	att_pub_1796741872067_137_jr7c	68	201	19	Lan 3	Dương	attendee137@ticketflow.local	CANCELLED	TKT-68-137-AQMGHZ	\N	\N	\N	2026-12-06 01:57:51.633623+07	2026-12-08 22:12:56.523015+07	\N	\N	f	\N	\N	[]
163	att_2163	att_pub_1796741872083_163_qezu	82	201	33	Chi 1	Dương	attendee163@ticketflow.local	CANCELLED	TKT-82-163-M9VJZB	\N	\N	\N	2026-12-05 11:57:51.633623+07	2026-12-08 22:12:56.530351+07	\N	\N	f	\N	\N	[]
164	att_2164	att_pub_1796741872083_164_c88m	82	201	33	Chi 2	Dương	attendee164@ticketflow.local	CANCELLED	TKT-82-164-S11RYV	\N	\N	\N	2026-12-05 11:57:51.633623+07	2026-12-08 22:12:56.530351+07	\N	\N	f	\N	\N	[]
171	att_019209	att_pub_1796743019209_8a7f2c	88	1	1	John Attendee		attendee@ticketflow.local	ACTIVE	TKT-88-171-05E7B7	\N	\N	\N	2026-12-08 22:16:59.208763+07	2026-12-08 22:17:08.692127+07	\N	\N	f	\N	\N	[]
172	att_019213	att_pub_1796743019213_2af3bc	88	1	1	egds		dfgsdf@gmail.com	ACTIVE	TKT-88-172-343329	\N	\N	\N	2026-12-08 22:16:59.208763+07	2026-12-08 22:17:08.692127+07	\N	\N	f	\N	\N	[]
\.


--
-- Data for Name: audit_logs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.audit_logs (id, actor_id, actor_email, actor_role, action, target_type, target_id, old_values, new_values, ip_address, user_agent, created_at) FROM stdin;
\.


--
-- Data for Name: escrow_accounts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.escrow_accounts (event_id, gross_revenue, refunded_amount, current_balance, commission_held, payout_status, updated_at, deficit_amount, deficit_occurred_at) FROM stdin;
54	0.00	0.00	0.00	0.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
29	850000.00	0.00	850000.00	4250000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
4	1150000.00	250000.00	900000.00	5750000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
34	0.00	0.00	0.00	0.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
51	0.00	0.00	0.00	0.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
52	0.00	0.00	0.00	0.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
10	1150000.00	900000.00	250000.00	5750000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
35	250000.00	0.00	250000.00	1250000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
45	900000.00	0.00	900000.00	4500000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
6	0.00	0.00	0.00	0.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
39	900000.00	900000.00	0.00	4500000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
36	1500000.00	0.00	1500000.00	7500000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
31	1150000.00	900000.00	250000.00	5750000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
50	600000.00	0.00	600000.00	3000000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
14	250000.00	0.00	250000.00	1250000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
22	1150000.00	0.00	1150000.00	5750000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
13	0.00	0.00	0.00	0.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
2	850000.00	0.00	850000.00	4250000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
16	1150000.00	0.00	1150000.00	5750000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
44	600000.00	0.00	600000.00	3000000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
11	850000.00	600000.00	250000.00	4250000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
42	0.00	0.00	0.00	0.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
41	0.00	0.00	0.00	0.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
46	250000.00	250000.00	0.00	1250000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
40	250000.00	0.00	250000.00	1250000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
43	250000.00	0.00	250000.00	1250000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
53	0.00	0.00	0.00	0.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
32	850000.00	600000.00	250000.00	4250000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
9	1500000.00	0.00	1500000.00	7500000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
7	900000.00	0.00	900000.00	4500000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
38	600000.00	0.00	600000.00	3000000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
15	1500000.00	0.00	1500000.00	7500000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
48	0.00	0.00	0.00	0.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
26	600000.00	0.00	600000.00	3000000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
12	900000.00	0.00	900000.00	4500000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
24	1500000.00	600000.00	900000.00	7500000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
19	250000.00	0.00	250000.00	1250000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
25	1150000.00	250000.00	900000.00	5750000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
30	1500000.00	0.00	1500000.00	7500000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
21	600000.00	0.00	600000.00	3000000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
49	0.00	0.00	0.00	0.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
47	600000.00	0.00	600000.00	3000000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
3	1500000.00	600000.00	900000.00	7500000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
17	850000.00	250000.00	600000.00	4250000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
37	250000.00	0.00	250000.00	1250000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
28	900000.00	0.00	900000.00	4500000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
20	0.00	0.00	0.00	0.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
33	900000.00	0.00	900000.00	4500000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
5	600000.00	0.00	600000.00	3000000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
18	1500000.00	900000.00	600000.00	7500000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
27	0.00	0.00	0.00	0.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
23	850000.00	0.00	850000.00	4250000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
8	850000.00	0.00	850000.00	4250000.00	HOLDING	2026-12-08 21:57:51.633623+07	0.00	\N
1	909800.00	0.00	909310.00	4500490.00	HOLDING	2026-12-08 22:17:08.692127+07	0.00	\N
\.


--
-- Data for Name: escrow_deficit_ledger; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.escrow_deficit_ledger (id, event_id, order_id, refund_request_id, refund_amount, balance_before, balance_after, shortage_amount, reason, created_at) FROM stdin;
\.


--
-- Data for Name: event_favorites; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.event_favorites (id, user_id, event_id, created_at) FROM stdin;
\.


--
-- Data for Name: event_media_assets; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.event_media_assets (id, account_id, event_id, bucket, storage_path, public_url, media_type, original_filename, mime_type, size_bytes, width, height, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: event_settings; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.event_settings (id, event_id, pre_checkout_message, post_checkout_message, ticket_page_message, continue_button_text, email_footer_message, support_email, require_attendee_details, attendee_details_collection_method, order_timeout_in_minutes, price_display_mode, website_url, maps_url, homepage_background_color, homepage_primary_color, payment_providers, offline_payment_instructions, is_online_event, online_event_connection_details, created_at, updated_at, deleted_at) FROM stdin;
1	1	Vui lòng kiểm tra kỹ vé trước khi thanh toán. Bạn có 15 phút để hoàn tất.	Đơn hàng của bạn đã được xác nhận! Mã QR vào cửa đã sẵn sàng.	Số lượng ghế có hạn. Tự động xếp chỗ liền kề.	Tiếp tục điền thông tin	Ticketflow Hỗ trợ: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua VNPay, Momo, Thẻ quốc tế.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
2	2	Vui lòng kiểm tra kỹ vé trước khi thanh toán. Bạn có 15 phút để hoàn tất.	Đơn hàng của bạn đã được xác nhận! Mã QR vào cửa đã sẵn sàng.	Số lượng ghế có hạn. Tự động xếp chỗ liền kề.	Tiếp tục điền thông tin	Ticketflow Hỗ trợ: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua VNPay, Momo, Thẻ quốc tế.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
3	3	Vui lòng kiểm tra kỹ vé trước khi thanh toán. Bạn có 15 phút để hoàn tất.	Đơn hàng của bạn đã được xác nhận! Mã QR vào cửa đã sẵn sàng.	Số lượng ghế có hạn. Tự động xếp chỗ liền kề.	Tiếp tục điền thông tin	Ticketflow Hỗ trợ: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua VNPay, Momo, Thẻ quốc tế.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
4	4	Vui lòng kiểm tra kỹ vé trước khi thanh toán. Bạn có 15 phút để hoàn tất.	Đơn hàng của bạn đã được xác nhận! Mã QR vào cửa đã sẵn sàng.	Số lượng ghế có hạn. Tự động xếp chỗ liền kề.	Tiếp tục điền thông tin	Ticketflow Hỗ trợ: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua VNPay, Momo, Thẻ quốc tế.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
5	5	Vui lòng kiểm tra kỹ vé trước khi thanh toán. Bạn có 15 phút để hoàn tất.	Đơn hàng của bạn đã được xác nhận! Mã QR vào cửa đã sẵn sàng.	Số lượng ghế có hạn. Tự động xếp chỗ liền kề.	Tiếp tục điền thông tin	Ticketflow Hỗ trợ: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua VNPay, Momo, Thẻ quốc tế.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
6	6	Vui lòng kiểm tra kỹ vé trước khi thanh toán. Bạn có 15 phút để hoàn tất.	Đơn hàng của bạn đã được xác nhận! Mã QR vào cửa đã sẵn sàng.	Số lượng ghế có hạn. Tự động xếp chỗ liền kề.	Tiếp tục điền thông tin	Ticketflow Hỗ trợ: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua VNPay, Momo, Thẻ quốc tế.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
7	7	Vui lòng kiểm tra kỹ vé trước khi thanh toán. Bạn có 15 phút để hoàn tất.	Đơn hàng của bạn đã được xác nhận! Mã QR vào cửa đã sẵn sàng.	Số lượng ghế có hạn. Tự động xếp chỗ liền kề.	Tiếp tục điền thông tin	Ticketflow Hỗ trợ: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua VNPay, Momo, Thẻ quốc tế.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
8	8	Vui lòng kiểm tra kỹ vé trước khi thanh toán. Bạn có 15 phút để hoàn tất.	Đơn hàng của bạn đã được xác nhận! Mã QR vào cửa đã sẵn sàng.	Số lượng ghế có hạn. Tự động xếp chỗ liền kề.	Tiếp tục điền thông tin	Ticketflow Hỗ trợ: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua VNPay, Momo, Thẻ quốc tế.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
9	9	Please review your ticket selection. You have 15 minutes to complete checkout.	Your registration is confirmed!	Seats available.	Continue to Attendee Information	support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Online payment only	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
10	10	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
11	11	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
12	12	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
13	13	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
14	14	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
15	15	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
16	16	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
17	17	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
18	18	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
19	19	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
20	20	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
21	21	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
22	22	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
23	23	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
24	24	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
25	25	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
26	26	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
27	27	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
28	28	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
29	29	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
30	30	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
31	31	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
32	32	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
33	33	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
34	34	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
35	35	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
36	36	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
37	37	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
38	38	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
39	39	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
40	40	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
41	41	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
42	42	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
43	43	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
44	44	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
45	45	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
46	46	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
47	47	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
48	48	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
49	49	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
50	50	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
51	51	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
52	52	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
53	53	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
54	54	Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.	Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.	Tự động xếp chỗ liền kề cho đơn hàng nhóm.	Tiếp tục đặt vé	Hỗ trợ khách hàng: support@ticketflow.local	support@ticketflow.local	t	PER_TICKET	15	INCLUSIVE	\N	\N	\N	\N	["STRIPE", "OFFLINE"]	Thanh toán trực tuyến 100% qua cổng điện tử.	f	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
\.


--
-- Data for Name: events; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.events (id, short_id, account_id, organizer_id, user_id, title, slug, description, status, type, category, currency, timezone, location, location_details, start_date, end_date, ticket_quantity_available, created_at, updated_at, deleted_at, province_code, location_name, tags, refund_policy, commission_rate, blog_content, pdf_attachments, cover, banner) FROM stdin;
1	event-1	2	2	2	Global Tech Summit 2026	event-1	<p>Premier developer conference on cloud, AI and distributed systems.</p><p>Three days of keynotes, hallway tracks, and late-night architecture reviews at Moscone Center.</p>	LIVE	SINGLE	TECH	VND	Asia/Ho_Chi_Minh	TP. Hồ Chí Minh	{"tags": ["TECH", "TicketFlow", "Sự kiện nổi bật"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/001/cover.webp", "venue": "TP. Hồ Chí Minh", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/001/banner.webp", "blog_blocks": [{"text": "<p>Premier developer conference on cloud, AI and distributed systems.</p><p>Three days of keynotes, hallway tracks, and late-night architecture reviews at Moscone Center.</p>", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:30", "title": "Đón tiếp khách tham dự"}, {"time": "09:30", "title": "Phiên thảo luận chính"}, {"time": "16:30", "title": "Bế mạc & Giao lưu"}]}], "seat_map_url": null, "location_name": "TP. Hồ Chí Minh", "province_code": "HCM", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 7, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_1_1", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_001.pdf", "size": "1.4 MB", "title": "Cẩm nang tham dự sự kiện (PDF)", "filename": "document_001.pdf", "uploaded_at": "2026-12-08T14:57:51.877Z"}]}	2026-12-22 16:00:00+07	2026-12-25 01:00:00+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	HCM	TP. Hồ Chí Minh	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/001/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/001/banner.webp
2	event-2	2	2	2	Saigon Jazz Night	event-2	<p>A seated evening of quartet sets, vinyl interludes, and a late trumpet encore on the Saigon riverfront.</p><ul><li>Doors 19:00</li><li>Two sets, no standing pit</li></ul>	LIVE	SINGLE	MUSIC	VND	Asia/Ho_Chi_Minh	Riverside Hall, Ho Chi Minh City	{"tags": ["MUSIC", "TicketFlow", "Sự kiện nổi bật"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/002/cover.webp", "venue": "Riverside Hall, Ho Chi Minh City", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/002/banner.webp", "blog_blocks": [{"text": "<p>A seated evening of quartet sets, vinyl interludes, and a late trumpet encore on the Saigon riverfront.</p><ul><li>Doors 19:00</li><li>Two sets, no standing pit</li></ul>", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:30", "title": "Đón tiếp khách tham dự"}, {"time": "09:30", "title": "Phiên thảo luận chính"}, {"time": "16:30", "title": "Bế mạc & Giao lưu"}]}], "seat_map_url": null, "location_name": "Riverside Hall, Ho Chi Minh City", "province_code": "HCM", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 7, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_2_1", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_002.pdf", "size": "1.4 MB", "title": "Cẩm nang tham dự sự kiện (PDF)", "filename": "document_002.pdf", "uploaded_at": "2026-12-08T14:57:51.887Z"}]}	2026-12-29 19:00:00+07	2026-12-29 23:00:00+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	HCM	Riverside Hall, Ho Chi Minh City	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/002/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/002/banner.webp
3	event-3	2	2	2	Dalat Highland Marathon	event-3	<p>Pine-ridge start, mist on the switchbacks, and a finish festival in the old market square.</p><p>10K and half-marathon share the same bib pickup window.</p>	LIVE	SINGLE	SPORTS	VND	Asia/Ho_Chi_Minh	Xuan Huong Lake, Dalat	{"tags": ["SPORTS", "TicketFlow", "Sự kiện nổi bật"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/003/cover.webp", "venue": "Xuan Huong Lake, Dalat", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/003/banner.webp", "blog_blocks": [{"text": "<p>Pine-ridge start, mist on the switchbacks, and a finish festival in the old market square.</p><p>10K and half-marathon share the same bib pickup window.</p>", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:30", "title": "Đón tiếp khách tham dự"}, {"time": "09:30", "title": "Phiên thảo luận chính"}, {"time": "16:30", "title": "Bế mạc & Giao lưu"}]}], "seat_map_url": null, "location_name": "Xuan Huong Lake, Dalat", "province_code": "LD", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 7, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_3_1", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_003.pdf", "size": "1.4 MB", "title": "Cẩm nang tham dự sự kiện (PDF)", "filename": "document_003.pdf", "uploaded_at": "2026-12-08T14:57:51.888Z"}]}	2027-01-05 13:00:00+07	2027-01-05 22:00:00+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	LD	Xuan Huong Lake, Dalat	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/003/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/003/banner.webp
4	event-4	2	2	2	Indie Film Weekend	event-4	<p>Four features, two shorts blocks, and a director conversation under a single weekend pass.</p><p>Seats are numbered. Late entry waits for the next reel.</p>	LIVE	SINGLE	FILM	VND	Asia/Ho_Chi_Minh	National Cinema, Hanoi	{"tags": ["FILM", "TicketFlow", "Sự kiện nổi bật"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/004/cover.webp", "venue": "National Cinema, Hanoi", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/004/banner.webp", "blog_blocks": [{"text": "<p>Four features, two shorts blocks, and a director conversation under a single weekend pass.</p><p>Seats are numbered. Late entry waits for the next reel.</p>", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:30", "title": "Đón tiếp khách tham dự"}, {"time": "09:30", "title": "Phiên thảo luận chính"}, {"time": "16:30", "title": "Bế mạc & Giao lưu"}]}], "seat_map_url": null, "location_name": "National Cinema, Hanoi", "province_code": "HN", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 7, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_4_1", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_004.pdf", "size": "1.4 MB", "title": "Cẩm nang tham dự sự kiện (PDF)", "filename": "document_004.pdf", "uploaded_at": "2026-12-08T14:57:51.888Z"}]}	2027-01-12 15:00:00+07	2027-01-14 01:00:00+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	HN	National Cinema, Hanoi	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/004/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/004/banner.webp
5	event-5	2	2	2	Riverside Community Meetup	event-5	<p>A free Saturday meetup for neighborhood organizers, student clubs, and first-time speakers.</p><p>Bring a name tag. Supporter tickets keep the coffee table stocked.</p>	LIVE	SINGLE	COMMUNITY	VND	Asia/Ho_Chi_Minh	Bach Dang Wharf, Ho Chi Minh City	{"tags": ["COMMUNITY", "TicketFlow", "Sự kiện nổi bật"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/005/cover.webp", "venue": "Bach Dang Wharf, Ho Chi Minh City", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/005/banner.webp", "blog_blocks": [{"text": "<p>A free Saturday meetup for neighborhood organizers, student clubs, and first-time speakers.</p><p>Bring a name tag. Supporter tickets keep the coffee table stocked.</p>", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:30", "title": "Đón tiếp khách tham dự"}, {"time": "09:30", "title": "Phiên thảo luận chính"}, {"time": "16:30", "title": "Bế mạc & Giao lưu"}]}], "seat_map_url": null, "location_name": "Bach Dang Wharf, Ho Chi Minh City", "province_code": "HCM", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 7, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_5_1", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_005.pdf", "size": "1.4 MB", "title": "Cẩm nang tham dự sự kiện (PDF)", "filename": "document_005.pdf", "uploaded_at": "2026-12-08T14:57:51.889Z"}]}	2027-01-19 09:00:00+07	2027-01-19 13:00:00+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	HCM	Bach Dang Wharf, Ho Chi Minh City	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/005/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/005/banner.webp
6	event-6	2	2	2	Midnight EDM Flash Sale	event-6	<p>One warehouse, three rooms, and a deliberately small floor allocation.</p><p>When the last ticket is held, the next buyer gets a sold-out response. No oversell.</p>	LIVE	SINGLE	MUSIC	VND	Asia/Ho_Chi_Minh	Warehouse 9, District 4, Ho Chi Minh City	{"tags": ["MUSIC", "TicketFlow", "Sự kiện nổi bật"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/006/cover.webp", "venue": "Warehouse 9, District 4, Ho Chi Minh City", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/006/banner.webp", "blog_blocks": [{"text": "<p>One warehouse, three rooms, and a deliberately small floor allocation.</p><p>When the last ticket is held, the next buyer gets a sold-out response. No oversell.</p>", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:30", "title": "Đón tiếp khách tham dự"}, {"time": "09:30", "title": "Phiên thảo luận chính"}, {"time": "16:30", "title": "Bế mạc & Giao lưu"}]}], "seat_map_url": null, "location_name": "Warehouse 9, District 4, Ho Chi Minh City", "province_code": "HCM", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 7, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_6_1", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_006.pdf", "size": "1.4 MB", "title": "Cẩm nang tham dự sự kiện (PDF)", "filename": "document_006.pdf", "uploaded_at": "2026-12-08T14:57:51.890Z"}]}	2027-01-26 22:00:00+07	2027-01-27 11:00:00+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	HCM	Warehouse 9, District 4, Ho Chi Minh City	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/006/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/006/banner.webp
7	event-7	2	2	2	Startup Pitch Night	event-7	<p>Eight founders, five minutes each, and a room of operators who actually stay for the questions.</p><p>Audience seats are free. Founder badges include rehearsal time.</p>	LIVE	SINGLE	BUSINESS	VND	Asia/Ho_Chi_Minh	The Hive, Da Nang	{"tags": ["BUSINESS", "TicketFlow", "Sự kiện nổi bật"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/007/cover.webp", "venue": "The Hive, Da Nang", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/007/banner.webp", "blog_blocks": [{"text": "<p>Eight founders, five minutes each, and a room of operators who actually stay for the questions.</p><p>Audience seats are free. Founder badges include rehearsal time.</p>", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:30", "title": "Đón tiếp khách tham dự"}, {"time": "09:30", "title": "Phiên thảo luận chính"}, {"time": "16:30", "title": "Bế mạc & Giao lưu"}]}], "seat_map_url": null, "location_name": "The Hive, Da Nang", "province_code": "DN", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 7, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_7_1", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_007.pdf", "size": "1.4 MB", "title": "Cẩm nang tham dự sự kiện (PDF)", "filename": "document_007.pdf", "uploaded_at": "2026-12-08T14:57:51.891Z"}]}	2027-02-06 18:00:00+07	2027-02-06 22:00:00+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	DN	The Hive, Da Nang	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/007/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/007/banner.webp
8	event-8	2	2	2	UX Studio Workshop	event-8	<p>A full-day critique studio: research walls, interface redlines, and a printed take-home brief.</p><p>Student pricing is a separate tier with the same seat.</p>	LIVE	SINGLE	DESIGN	VND	Asia/Ho_Chi_Minh	Design Hall, District 1, Ho Chi Minh City	{"tags": ["DESIGN", "TicketFlow", "Sự kiện nổi bật"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/008/cover.webp", "venue": "Design Hall, District 1, Ho Chi Minh City", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/008/banner.webp", "blog_blocks": [{"text": "<p>A full-day critique studio: research walls, interface redlines, and a printed take-home brief.</p><p>Student pricing is a separate tier with the same seat.</p>", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:30", "title": "Đón tiếp khách tham dự"}, {"time": "09:30", "title": "Phiên thảo luận chính"}, {"time": "16:30", "title": "Bế mạc & Giao lưu"}]}], "seat_map_url": null, "location_name": "Design Hall, District 1, Ho Chi Minh City", "province_code": "HCM", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 7, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_8_1", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_008.pdf", "size": "1.4 MB", "title": "Cẩm nang tham dự sự kiện (PDF)", "filename": "document_008.pdf", "uploaded_at": "2026-12-08T14:57:51.892Z"}]}	2027-02-21 09:00:00+07	2027-02-21 17:00:00+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	HCM	Design Hall, District 1, Ho Chi Minh City	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/008/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/008/banner.webp
9	tech-conf-2026	2	2	2	Tech Conference 2026	tech-conf-2026	Premier developer conference on cloud, AI and distributed systems.	LIVE	SINGLE	TECH	VND	Asia/Ho_Chi_Minh	TP. Hồ Chí Minh	{"venue": "SECC Convention Center"}	2026-12-28 21:57:51.633623+07	2026-12-30 21:57:51.633623+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	HCM	SECC Convention Center, TP. Hồ Chí Minh	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	\N	\N
10	ev-10-hanoi-ai-cloud-expo-2026	2	2	2	Hanoi AI & Cloud Expo 2026	hanoi-ai-cloud-expo-2026	<p>Hanoi AI & Cloud Expo 2026 diễn ra tại Trung tâm Hội nghị Quốc gia, Hà Nội, Hà Nội. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	TECH	VND	Asia/Ho_Chi_Minh	Hà Nội	{"tags": ["TECH", "Hà Nội", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/010/cover.webp", "venue": "Trung tâm Hội nghị Quốc gia, Hà Nội", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/010/banner.webp", "blog_blocks": [{"text": "Tổng quan về Hanoi AI & Cloud Expo 2026", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Hanoi AI & Cloud Expo 2026 tổ chức tại Trung tâm Hội nghị Quốc gia, Hà Nội, Hà Nội. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": false, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_10_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_010.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Hanoi AI & Cloud Expo 2026 (PDF)", "filename": "document_010.pdf", "uploaded_at": "2026-12-08T14:57:51.905Z"}]}	2026-12-10 21:57:51.905+07	2026-12-12 21:57:51.905+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	HN	Trung tâm Hội nghị Quốc gia, Hà Nội	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/010/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/010/banner.webp
11	ev-11-vietnam-symphony-autumn	2	2	2	Vietnam Symphony Autumn Concert	vietnam-symphony-autumn-concert	<p>Vietnam Symphony Autumn Concert diễn ra tại Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7, TP. Hồ Chí Minh. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	MUSIC	VND	Asia/Ho_Chi_Minh	TP. Hồ Chí Minh	{"tags": ["MUSIC", "TP. Hồ Chí Minh", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/011/cover.webp", "venue": "Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/011/banner.webp", "blog_blocks": [{"text": "Tổng quan về Vietnam Symphony Autumn Concert", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Vietnam Symphony Autumn Concert tổ chức tại Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7, TP. Hồ Chí Minh. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_11_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_011.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Vietnam Symphony Autumn Concert (PDF)", "filename": "document_011.pdf", "uploaded_at": "2026-12-08T14:57:51.907Z"}]}	2026-12-13 21:57:51.907+07	2026-12-15 21:57:51.907+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	HCM	Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/011/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/011/banner.webp
12	ev-12-da-nang-beach-volleyball	2	2	2	Da Nang Beach Volleyball Open	da-nang-beach-volleyball-open	<p>Da Nang Beach Volleyball Open diễn ra tại Cung Thể thao Tiên Sơn, Đà Nẵng, Đà Nẵng. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	SPORTS	VND	Asia/Ho_Chi_Minh	Đà Nẵng	{"tags": ["SPORTS", "Đà Nẵng", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/012/cover.webp", "venue": "Cung Thể thao Tiên Sơn, Đà Nẵng", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/012/banner.webp", "blog_blocks": [{"text": "Tổng quan về Da Nang Beach Volleyball Open", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Da Nang Beach Volleyball Open tổ chức tại Cung Thể thao Tiên Sơn, Đà Nẵng, Đà Nẵng. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_12_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_012.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Da Nang Beach Volleyball Open (PDF)", "filename": "document_012.pdf", "uploaded_at": "2026-12-08T14:57:51.908Z"}]}	2026-12-16 21:57:51.908+07	2026-12-18 21:57:51.908+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	DN	Cung Thể thao Tiên Sơn, Đà Nẵng	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/012/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/012/banner.webp
13	ev-13-hue-heritage-film-festiv	2	2	2	Hue Heritage Film Festival	hue-heritage-film-festival	<p>Hue Heritage Film Festival diễn ra tại Nhà hát Lớn Hải Phòng, Hải Phòng. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	FILM	VND	Asia/Ho_Chi_Minh	Hải Phòng	{"tags": ["FILM", "Hải Phòng", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/013/cover.webp", "venue": "Nhà hát Lớn Hải Phòng", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/013/banner.webp", "blog_blocks": [{"text": "Tổng quan về Hue Heritage Film Festival", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Hue Heritage Film Festival tổ chức tại Nhà hát Lớn Hải Phòng, Hải Phòng. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_13_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_013.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Hue Heritage Film Festival (PDF)", "filename": "document_013.pdf", "uploaded_at": "2026-12-08T14:57:51.910Z"}]}	2026-12-19 21:57:51.91+07	2026-12-21 21:57:51.91+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	HP	Nhà hát Lớn Hải Phòng	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/013/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/013/banner.webp
14	ev-14-can-tho-tech-startups-fo	2	2	2	Can Tho Tech Startups Forum	can-tho-tech-startups-forum	<p>Can Tho Tech Startups Forum diễn ra tại Trung tâm Văn hóa TP. Cần Thơ, Ninh Kiều, Cần Thơ. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	COMMUNITY	VND	Asia/Ho_Chi_Minh	Cần Thơ	{"tags": ["COMMUNITY", "Cần Thơ", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/014/cover.webp", "venue": "Trung tâm Văn hóa TP. Cần Thơ, Ninh Kiều", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/014/banner.webp", "blog_blocks": [{"text": "Tổng quan về Can Tho Tech Startups Forum", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Can Tho Tech Startups Forum tổ chức tại Trung tâm Văn hóa TP. Cần Thơ, Ninh Kiều, Cần Thơ. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": false, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_14_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_014.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Can Tho Tech Startups Forum (PDF)", "filename": "document_014.pdf", "uploaded_at": "2026-12-08T14:57:51.911Z"}]}	2026-12-22 21:57:51.911+07	2026-12-24 21:57:51.911+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	CT	Trung tâm Văn hóa TP. Cần Thơ, Ninh Kiều	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/014/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/014/banner.webp
15	ev-15-nha-trang-ocean-edm-fest	2	2	2	Nha Trang Ocean EDM Festival	nha-trang-ocean-edm-festival	<p>Nha Trang Ocean EDM Festival diễn ra tại Trung tâm Hội nghị Diamond Bay, Nha Trang, Khánh Hòa (Nha Trang). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	BUSINESS	VND	Asia/Ho_Chi_Minh	Khánh Hòa (Nha Trang)	{"tags": ["BUSINESS", "Khánh Hòa (Nha Trang)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/015/cover.webp", "venue": "Trung tâm Hội nghị Diamond Bay, Nha Trang", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/015/banner.webp", "blog_blocks": [{"text": "Tổng quan về Nha Trang Ocean EDM Festival", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Nha Trang Ocean EDM Festival tổ chức tại Trung tâm Hội nghị Diamond Bay, Nha Trang, Khánh Hòa (Nha Trang). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_15_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_015.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Nha Trang Ocean EDM Festival (PDF)", "filename": "document_015.pdf", "uploaded_at": "2026-12-08T14:57:51.913Z"}]}	2026-12-25 21:57:51.913+07	2026-12-27 21:57:51.913+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	KH	Trung tâm Hội nghị Diamond Bay, Nha Trang	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/015/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/015/banner.webp
16	ev-16-dalat-pine-acoustic-suns	2	2	2	Dalat Pine Acoustic Sunset	dalat-pine-acoustic-sunset	<p>Dalat Pine Acoustic Sunset diễn ra tại Quảng trường Lâm Viên, Đà Lạt, Lâm Đồng (Đà Lạt). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	DESIGN	VND	Asia/Ho_Chi_Minh	Lâm Đồng (Đà Lạt)	{"tags": ["DESIGN", "Lâm Đồng (Đà Lạt)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/016/cover.webp", "venue": "Quảng trường Lâm Viên, Đà Lạt", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/016/banner.webp", "blog_blocks": [{"text": "Tổng quan về Dalat Pine Acoustic Sunset", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Dalat Pine Acoustic Sunset tổ chức tại Quảng trường Lâm Viên, Đà Lạt, Lâm Đồng (Đà Lạt). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_16_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_016.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Dalat Pine Acoustic Sunset (PDF)", "filename": "document_016.pdf", "uploaded_at": "2026-12-08T14:57:51.914Z"}]}	2026-12-28 21:57:51.914+07	2026-12-30 21:57:51.914+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	LD	Quảng trường Lâm Viên, Đà Lạt	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/016/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/016/banner.webp
17	ev-17-vung-tau-sunset-run-21k	2	2	2	Vung Tau Sunset Run 21K	vung-tau-sunset-run-21k	<p>Vung Tau Sunset Run 21K diễn ra tại Trung tâm Văn hóa Thông tin Huế, Lê Lợi, Thừa Thiên Huế. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	FOOD	VND	Asia/Ho_Chi_Minh	Thừa Thiên Huế	{"tags": ["FOOD", "Thừa Thiên Huế", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/017/cover.webp", "venue": "Trung tâm Văn hóa Thông tin Huế, Lê Lợi", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/017/banner.webp", "blog_blocks": [{"text": "Tổng quan về Vung Tau Sunset Run 21K", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Vung Tau Sunset Run 21K tổ chức tại Trung tâm Văn hóa Thông tin Huế, Lê Lợi, Thừa Thiên Huế. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_17_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_017.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Vung Tau Sunset Run 21K (PDF)", "filename": "document_017.pdf", "uploaded_at": "2026-12-08T14:57:51.916Z"}]}	2026-12-31 21:57:51.916+07	2027-01-02 21:57:51.916+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	TTH	Trung tâm Văn hóa Thông tin Huế, Lê Lợi	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/017/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/017/banner.webp
18	ev-18-ha-long-bay-luxury-regat	2	2	2	Ha Long Bay Luxury Regatta Gala	ha-long-bay-luxury-regatta-gala	<p>Ha Long Bay Luxury Regatta Gala diễn ra tại Khách sạn Pullman Vũng Tàu Convention Center, Bà Rịa - Vũng Tàu. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	TECH	VND	Asia/Ho_Chi_Minh	Bà Rịa - Vũng Tàu	{"tags": ["TECH", "Bà Rịa - Vũng Tàu", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/018/cover.webp", "venue": "Khách sạn Pullman Vũng Tàu Convention Center", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/018/banner.webp", "blog_blocks": [{"text": "Tổng quan về Ha Long Bay Luxury Regatta Gala", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Ha Long Bay Luxury Regatta Gala tổ chức tại Khách sạn Pullman Vũng Tàu Convention Center, Bà Rịa - Vũng Tàu. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": false, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_18_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_018.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Ha Long Bay Luxury Regatta Gala (PDF)", "filename": "document_018.pdf", "uploaded_at": "2026-12-08T14:57:51.917Z"}]}	2027-01-03 21:57:51.917+07	2027-01-05 21:57:51.917+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	VT	Khách sạn Pullman Vũng Tàu Convention Center	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/018/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/018/banner.webp
19	ev-19-binh-duong-smart-industr	2	2	2	Binh Duong Smart Industry Expo	binh-duong-smart-industry-expo	<p>Binh Duong Smart Industry Expo diễn ra tại Cung Quy hoạch Triển lãm Hạ Long, Quảng Ninh (Hạ Long). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	MUSIC	VND	Asia/Ho_Chi_Minh	Quảng Ninh (Hạ Long)	{"tags": ["MUSIC", "Quảng Ninh (Hạ Long)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/019/cover.webp", "venue": "Cung Quy hoạch Triển lãm Hạ Long", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/019/banner.webp", "blog_blocks": [{"text": "Tổng quan về Binh Duong Smart Industry Expo", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Binh Duong Smart Industry Expo tổ chức tại Cung Quy hoạch Triển lãm Hạ Long, Quảng Ninh (Hạ Long). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_19_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_019.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Binh Duong Smart Industry Expo (PDF)", "filename": "document_019.pdf", "uploaded_at": "2026-12-08T14:57:51.918Z"}]}	2027-01-06 21:57:51.918+07	2027-01-08 21:57:51.918+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	QN	Cung Quy hoạch Triển lãm Hạ Long	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/019/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/019/banner.webp
20	ev-20-dong-nai-green-logistics	2	2	2	Dong Nai Green Logistics Summit	dong-nai-green-logistics-summit	<p>Dong Nai Green Logistics Summit diễn ra tại Trung tâm Triển lãm Quốc tế WTC Expo Bình Dương, Bình Dương. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	SPORTS	VND	Asia/Ho_Chi_Minh	Bình Dương	{"tags": ["SPORTS", "Bình Dương", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/020/cover.webp", "venue": "Trung tâm Triển lãm Quốc tế WTC Expo Bình Dương", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/020/banner.webp", "blog_blocks": [{"text": "Tổng quan về Dong Nai Green Logistics Summit", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Dong Nai Green Logistics Summit tổ chức tại Trung tâm Triển lãm Quốc tế WTC Expo Bình Dương, Bình Dương. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_20_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_020.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Dong Nai Green Logistics Summit (PDF)", "filename": "document_020.pdf", "uploaded_at": "2026-12-08T14:57:51.920Z"}]}	2027-01-09 21:57:51.92+07	2027-01-11 21:57:51.92+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	BD	Trung tâm Triển lãm Quốc tế WTC Expo Bình Dương	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/020/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/020/banner.webp
21	ev-21-saigon-indie-rock-weeken	2	2	2	Saigon Indie Rock Weekend	saigon-indie-rock-weekend	<p>Saigon Indie Rock Weekend diễn ra tại Trung tâm Hội nghị The Mira Central Park, Biên Hòa, Đồng Nai (Biên Hòa). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	FILM	VND	Asia/Ho_Chi_Minh	Đồng Nai (Biên Hòa)	{"tags": ["FILM", "Đồng Nai (Biên Hòa)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/021/cover.webp", "venue": "Trung tâm Hội nghị The Mira Central Park, Biên Hòa", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/021/banner.webp", "blog_blocks": [{"text": "Tổng quan về Saigon Indie Rock Weekend", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Saigon Indie Rock Weekend tổ chức tại Trung tâm Hội nghị The Mira Central Park, Biên Hòa, Đồng Nai (Biên Hòa). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_21_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_021.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Saigon Indie Rock Weekend (PDF)", "filename": "document_021.pdf", "uploaded_at": "2026-12-08T14:57:51.922Z"}]}	2027-01-12 21:57:51.922+07	2027-01-14 21:57:51.922+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	DNAI	Trung tâm Hội nghị The Mira Central Park, Biên Hòa	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/021/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/021/banner.webp
22	ev-22-hanoi-food-craft-beer-fe	2	2	2	Hanoi Food & Craft Beer Festival	hanoi-food-craft-beer-festival	<p>Hanoi Food & Craft Beer Festival diễn ra tại Trung tâm Hội nghị Quốc gia, Hà Nội, Hà Nội. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	COMMUNITY	VND	Asia/Ho_Chi_Minh	Hà Nội	{"tags": ["COMMUNITY", "Hà Nội", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/022/cover.webp", "venue": "Trung tâm Hội nghị Quốc gia, Hà Nội", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/022/banner.webp", "blog_blocks": [{"text": "Tổng quan về Hanoi Food & Craft Beer Festival", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Hanoi Food & Craft Beer Festival tổ chức tại Trung tâm Hội nghị Quốc gia, Hà Nội, Hà Nội. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": false, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_22_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_022.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Hanoi Food & Craft Beer Festival (PDF)", "filename": "document_022.pdf", "uploaded_at": "2026-12-08T14:57:51.923Z"}]}	2027-01-15 21:57:51.923+07	2027-01-17 21:57:51.923+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	HN	Trung tâm Hội nghị Quốc gia, Hà Nội	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/022/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/022/banner.webp
23	ev-23-da-nang-international-ma	2	2	2	Da Nang International Marathon	da-nang-international-marathon	<p>Da Nang International Marathon diễn ra tại Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7, TP. Hồ Chí Minh. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	BUSINESS	VND	Asia/Ho_Chi_Minh	TP. Hồ Chí Minh	{"tags": ["BUSINESS", "TP. Hồ Chí Minh", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/023/cover.webp", "venue": "Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/023/banner.webp", "blog_blocks": [{"text": "Tổng quan về Da Nang International Marathon", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Da Nang International Marathon tổ chức tại Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7, TP. Hồ Chí Minh. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_23_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_023.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Da Nang International Marathon (PDF)", "filename": "document_023.pdf", "uploaded_at": "2026-12-08T14:57:51.924Z"}]}	2027-01-18 21:57:51.924+07	2027-01-20 21:57:51.924+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	HCM	Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/023/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/023/banner.webp
24	ev-24-mekong-river-tech-camp	2	2	2	Mekong River Tech Camp	mekong-river-tech-camp	<p>Mekong River Tech Camp diễn ra tại Cung Thể thao Tiên Sơn, Đà Nẵng, Đà Nẵng. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	DESIGN	VND	Asia/Ho_Chi_Minh	Đà Nẵng	{"tags": ["DESIGN", "Đà Nẵng", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/024/cover.webp", "venue": "Cung Thể thao Tiên Sơn, Đà Nẵng", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/024/banner.webp", "blog_blocks": [{"text": "Tổng quan về Mekong River Tech Camp", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Mekong River Tech Camp tổ chức tại Cung Thể thao Tiên Sơn, Đà Nẵng, Đà Nẵng. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_24_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_024.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Mekong River Tech Camp (PDF)", "filename": "document_024.pdf", "uploaded_at": "2026-12-08T14:57:51.925Z"}]}	2027-01-21 21:57:51.925+07	2027-01-23 21:57:51.925+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	DN	Cung Thể thao Tiên Sơn, Đà Nẵng	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/024/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/024/banner.webp
25	ev-25-hue-royal-culinary-fair	2	2	2	Hue Royal Culinary Fair	hue-royal-culinary-fair	<p>Hue Royal Culinary Fair diễn ra tại Nhà hát Lớn Hải Phòng, Hải Phòng. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	FOOD	VND	Asia/Ho_Chi_Minh	Hải Phòng	{"tags": ["FOOD", "Hải Phòng", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/025/cover.webp", "venue": "Nhà hát Lớn Hải Phòng", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/025/banner.webp", "blog_blocks": [{"text": "Tổng quan về Hue Royal Culinary Fair", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Hue Royal Culinary Fair tổ chức tại Nhà hát Lớn Hải Phòng, Hải Phòng. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_25_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_025.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Hue Royal Culinary Fair (PDF)", "filename": "document_025.pdf", "uploaded_at": "2026-12-08T14:57:51.927Z"}]}	2027-01-24 21:57:51.927+07	2027-01-26 21:57:51.927+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	HP	Nhà hát Lớn Hải Phòng	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/025/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/025/banner.webp
26	ev-26-phu-quoc-sunset-jazz-by	2	2	2	Phu Quoc Sunset Jazz by the Beach	phu-quoc-sunset-jazz-by-the-beach	<p>Phu Quoc Sunset Jazz by the Beach diễn ra tại Trung tâm Văn hóa TP. Cần Thơ, Ninh Kiều, Cần Thơ. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	TECH	VND	Asia/Ho_Chi_Minh	Cần Thơ	{"tags": ["TECH", "Cần Thơ", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/026/cover.webp", "venue": "Trung tâm Văn hóa TP. Cần Thơ, Ninh Kiều", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/026/banner.webp", "blog_blocks": [{"text": "Tổng quan về Phu Quoc Sunset Jazz by the Beach", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Phu Quoc Sunset Jazz by the Beach tổ chức tại Trung tâm Văn hóa TP. Cần Thơ, Ninh Kiều, Cần Thơ. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": false, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_26_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_026.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Phu Quoc Sunset Jazz by the Beach (PDF)", "filename": "document_026.pdf", "uploaded_at": "2026-12-08T14:57:51.928Z"}]}	2027-01-27 21:57:51.928+07	2027-01-29 21:57:51.928+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	CT	Trung tâm Văn hóa TP. Cần Thơ, Ninh Kiều	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/026/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/026/banner.webp
27	ev-27-nha-trang-diving-conserv	2	2	2	Nha Trang Diving & Conservation Expo	nha-trang-diving-conservation-expo	<p>Nha Trang Diving & Conservation Expo diễn ra tại Trung tâm Hội nghị Diamond Bay, Nha Trang, Khánh Hòa (Nha Trang). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	MUSIC	VND	Asia/Ho_Chi_Minh	Khánh Hòa (Nha Trang)	{"tags": ["MUSIC", "Khánh Hòa (Nha Trang)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/027/cover.webp", "venue": "Trung tâm Hội nghị Diamond Bay, Nha Trang", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/027/banner.webp", "blog_blocks": [{"text": "Tổng quan về Nha Trang Diving & Conservation Expo", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Nha Trang Diving & Conservation Expo tổ chức tại Trung tâm Hội nghị Diamond Bay, Nha Trang, Khánh Hòa (Nha Trang). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_27_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_027.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Nha Trang Diving & Conservation Expo (PDF)", "filename": "document_027.pdf", "uploaded_at": "2026-12-08T14:57:51.929Z"}]}	2027-01-30 21:57:51.929+07	2027-02-01 21:57:51.929+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	KH	Trung tâm Hội nghị Diamond Bay, Nha Trang	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/027/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/027/banner.webp
28	ev-28-dalat-flower-music-carni	2	2	2	Dalat Flower & Music Carnival	dalat-flower-music-carnival	<p>Dalat Flower & Music Carnival diễn ra tại Quảng trường Lâm Viên, Đà Lạt, Lâm Đồng (Đà Lạt). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	SPORTS	VND	Asia/Ho_Chi_Minh	Lâm Đồng (Đà Lạt)	{"tags": ["SPORTS", "Lâm Đồng (Đà Lạt)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/028/cover.webp", "venue": "Quảng trường Lâm Viên, Đà Lạt", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/028/banner.webp", "blog_blocks": [{"text": "Tổng quan về Dalat Flower & Music Carnival", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Dalat Flower & Music Carnival tổ chức tại Quảng trường Lâm Viên, Đà Lạt, Lâm Đồng (Đà Lạt). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_28_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_028.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Dalat Flower & Music Carnival (PDF)", "filename": "document_028.pdf", "uploaded_at": "2026-12-08T14:57:51.931Z"}]}	2027-02-02 21:57:51.931+07	2027-02-04 21:57:51.931+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	LD	Quảng trường Lâm Viên, Đà Lạt	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/028/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/028/banner.webp
29	ev-29-vung-tau-motorbike-weeke	2	2	2	Vung Tau Motorbike Weekend	vung-tau-motorbike-weekend	<p>Vung Tau Motorbike Weekend diễn ra tại Trung tâm Văn hóa Thông tin Huế, Lê Lợi, Thừa Thiên Huế. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	FILM	VND	Asia/Ho_Chi_Minh	Thừa Thiên Huế	{"tags": ["FILM", "Thừa Thiên Huế", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/029/cover.webp", "venue": "Trung tâm Văn hóa Thông tin Huế, Lê Lợi", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/029/banner.webp", "blog_blocks": [{"text": "Tổng quan về Vung Tau Motorbike Weekend", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Vung Tau Motorbike Weekend tổ chức tại Trung tâm Văn hóa Thông tin Huế, Lê Lợi, Thừa Thiên Huế. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_29_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_029.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Vung Tau Motorbike Weekend (PDF)", "filename": "document_029.pdf", "uploaded_at": "2026-12-08T14:57:51.932Z"}]}	2027-02-05 21:57:51.932+07	2027-02-07 21:57:51.932+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	TTH	Trung tâm Văn hóa Thông tin Huế, Lê Lợi	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/029/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/029/banner.webp
30	ev-30-quang-ninh-heritage-art	2	2	2	Quang Ninh Heritage Art Expo	quang-ninh-heritage-art-expo	<p>Quang Ninh Heritage Art Expo diễn ra tại Khách sạn Pullman Vũng Tàu Convention Center, Bà Rịa - Vũng Tàu. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	COMMUNITY	VND	Asia/Ho_Chi_Minh	Bà Rịa - Vũng Tàu	{"tags": ["COMMUNITY", "Bà Rịa - Vũng Tàu", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/030/cover.webp", "venue": "Khách sạn Pullman Vũng Tàu Convention Center", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/030/banner.webp", "blog_blocks": [{"text": "Tổng quan về Quang Ninh Heritage Art Expo", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Quang Ninh Heritage Art Expo tổ chức tại Khách sạn Pullman Vũng Tàu Convention Center, Bà Rịa - Vũng Tàu. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": false, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_30_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_030.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Quang Ninh Heritage Art Expo (PDF)", "filename": "document_030.pdf", "uploaded_at": "2026-12-08T14:57:51.933Z"}]}	2027-02-08 21:57:51.933+07	2027-02-10 21:57:51.933+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	VT	Khách sạn Pullman Vũng Tàu Convention Center	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/030/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/030/banner.webp
31	ev-31-saigon-coffee-roastery-c	2	2	2	Saigon Coffee & Roastery Championship	saigon-coffee-roastery-championship	<p>Saigon Coffee & Roastery Championship diễn ra tại Cung Quy hoạch Triển lãm Hạ Long, Quảng Ninh (Hạ Long). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	BUSINESS	VND	Asia/Ho_Chi_Minh	Quảng Ninh (Hạ Long)	{"tags": ["BUSINESS", "Quảng Ninh (Hạ Long)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/031/cover.webp", "venue": "Cung Quy hoạch Triển lãm Hạ Long", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/031/banner.webp", "blog_blocks": [{"text": "Tổng quan về Saigon Coffee & Roastery Championship", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Saigon Coffee & Roastery Championship tổ chức tại Cung Quy hoạch Triển lãm Hạ Long, Quảng Ninh (Hạ Long). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_31_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_031.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Saigon Coffee & Roastery Championship (PDF)", "filename": "document_031.pdf", "uploaded_at": "2026-12-08T14:57:51.934Z"}]}	2027-02-11 21:57:51.934+07	2027-02-13 21:57:51.934+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	QN	Cung Quy hoạch Triển lãm Hạ Long	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/031/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/031/banner.webp
32	ev-32-vietnam-cybersecurity-su	2	2	2	Vietnam Cybersecurity Summit 2026	vietnam-cybersecurity-summit-2026	<p>Vietnam Cybersecurity Summit 2026 diễn ra tại Trung tâm Triển lãm Quốc tế WTC Expo Bình Dương, Bình Dương. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	DESIGN	VND	Asia/Ho_Chi_Minh	Bình Dương	{"tags": ["DESIGN", "Bình Dương", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/032/cover.webp", "venue": "Trung tâm Triển lãm Quốc tế WTC Expo Bình Dương", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/032/banner.webp", "blog_blocks": [{"text": "Tổng quan về Vietnam Cybersecurity Summit 2026", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Vietnam Cybersecurity Summit 2026 tổ chức tại Trung tâm Triển lãm Quốc tế WTC Expo Bình Dương, Bình Dương. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_32_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_032.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Vietnam Cybersecurity Summit 2026 (PDF)", "filename": "document_032.pdf", "uploaded_at": "2026-12-08T14:57:51.935Z"}]}	2027-02-14 21:57:51.935+07	2027-02-16 21:57:51.935+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	BD	Trung tâm Triển lãm Quốc tế WTC Expo Bình Dương	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/032/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/032/banner.webp
33	ev-33-hanoi-chamber-music-gala	2	2	2	Hanoi Chamber Music Gala	hanoi-chamber-music-gala	<p>Hanoi Chamber Music Gala diễn ra tại Trung tâm Hội nghị The Mira Central Park, Biên Hòa, Đồng Nai (Biên Hòa). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	FOOD	VND	Asia/Ho_Chi_Minh	Đồng Nai (Biên Hòa)	{"tags": ["FOOD", "Đồng Nai (Biên Hòa)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/033/cover.webp", "venue": "Trung tâm Hội nghị The Mira Central Park, Biên Hòa", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/033/banner.webp", "blog_blocks": [{"text": "Tổng quan về Hanoi Chamber Music Gala", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Hanoi Chamber Music Gala tổ chức tại Trung tâm Hội nghị The Mira Central Park, Biên Hòa, Đồng Nai (Biên Hòa). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_33_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_033.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Hanoi Chamber Music Gala (PDF)", "filename": "document_033.pdf", "uploaded_at": "2026-12-08T14:57:51.936Z"}]}	2027-02-17 21:57:51.936+07	2027-02-19 21:57:51.936+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	DNAI	Trung tâm Hội nghị The Mira Central Park, Biên Hòa	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/033/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/033/banner.webp
34	ev-34-da-nang-startup-pitch-ni	2	2	2	Da Nang Startup Pitch Night	da-nang-startup-pitch-night	<p>Da Nang Startup Pitch Night diễn ra tại Trung tâm Hội nghị Quốc gia, Hà Nội, Hà Nội. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	TECH	VND	Asia/Ho_Chi_Minh	Hà Nội	{"tags": ["TECH", "Hà Nội", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/034/cover.webp", "venue": "Trung tâm Hội nghị Quốc gia, Hà Nội", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/034/banner.webp", "blog_blocks": [{"text": "Tổng quan về Da Nang Startup Pitch Night", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Da Nang Startup Pitch Night tổ chức tại Trung tâm Hội nghị Quốc gia, Hà Nội, Hà Nội. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": false, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_34_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_034.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Da Nang Startup Pitch Night (PDF)", "filename": "document_034.pdf", "uploaded_at": "2026-12-08T14:57:51.937Z"}]}	2027-02-20 21:57:51.937+07	2027-02-22 21:57:51.937+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	HN	Trung tâm Hội nghị Quốc gia, Hà Nội	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/034/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/034/banner.webp
35	ev-35-hai-phong-port-city-mara	2	2	2	Hai Phong Port City Marathon	hai-phong-port-city-marathon	<p>Hai Phong Port City Marathon diễn ra tại Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7, TP. Hồ Chí Minh. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	MUSIC	VND	Asia/Ho_Chi_Minh	TP. Hồ Chí Minh	{"tags": ["MUSIC", "TP. Hồ Chí Minh", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/035/cover.webp", "venue": "Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/035/banner.webp", "blog_blocks": [{"text": "Tổng quan về Hai Phong Port City Marathon", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Hai Phong Port City Marathon tổ chức tại Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7, TP. Hồ Chí Minh. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_35_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_035.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Hai Phong Port City Marathon (PDF)", "filename": "document_035.pdf", "uploaded_at": "2026-12-08T14:57:51.939Z"}]}	2027-02-23 21:57:51.939+07	2027-02-25 21:57:51.939+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	HCM	Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/035/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/035/banner.webp
36	ev-36-can-tho-floating-market	2	2	2	Can Tho Floating Market Culture Fest	can-tho-floating-market-culture-fest	<p>Can Tho Floating Market Culture Fest diễn ra tại Cung Thể thao Tiên Sơn, Đà Nẵng, Đà Nẵng. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	SPORTS	VND	Asia/Ho_Chi_Minh	Đà Nẵng	{"tags": ["SPORTS", "Đà Nẵng", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/036/cover.webp", "venue": "Cung Thể thao Tiên Sơn, Đà Nẵng", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/036/banner.webp", "blog_blocks": [{"text": "Tổng quan về Can Tho Floating Market Culture Fest", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Can Tho Floating Market Culture Fest tổ chức tại Cung Thể thao Tiên Sơn, Đà Nẵng, Đà Nẵng. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_36_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_036.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Can Tho Floating Market Culture Fest (PDF)", "filename": "document_036.pdf", "uploaded_at": "2026-12-08T14:57:51.940Z"}]}	2027-02-26 21:57:51.94+07	2027-02-28 21:57:51.94+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	DN	Cung Thể thao Tiên Sơn, Đà Nẵng	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/036/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/036/banner.webp
37	ev-37-phan-thiet-sand-dune-tra	2	2	2	Phan Thiet Sand Dune Trail 15K	phan-thiet-sand-dune-trail-15k	<p>Phan Thiet Sand Dune Trail 15K diễn ra tại Nhà hát Lớn Hải Phòng, Hải Phòng. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	FILM	VND	Asia/Ho_Chi_Minh	Hải Phòng	{"tags": ["FILM", "Hải Phòng", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/037/cover.webp", "venue": "Nhà hát Lớn Hải Phòng", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/037/banner.webp", "blog_blocks": [{"text": "Tổng quan về Phan Thiet Sand Dune Trail 15K", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Phan Thiet Sand Dune Trail 15K tổ chức tại Nhà hát Lớn Hải Phòng, Hải Phòng. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_37_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_037.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Phan Thiet Sand Dune Trail 15K (PDF)", "filename": "document_037.pdf", "uploaded_at": "2026-12-08T14:57:51.941Z"}]}	2027-03-01 21:57:51.941+07	2027-03-03 21:57:51.941+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	HP	Nhà hát Lớn Hải Phòng	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/037/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/037/banner.webp
38	ev-38-saigon-design-architectu	2	2	2	Saigon Design & Architecture Week	saigon-design-architecture-week	<p>Saigon Design & Architecture Week diễn ra tại Trung tâm Văn hóa TP. Cần Thơ, Ninh Kiều, Cần Thơ. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	COMMUNITY	VND	Asia/Ho_Chi_Minh	Cần Thơ	{"tags": ["COMMUNITY", "Cần Thơ", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/038/cover.webp", "venue": "Trung tâm Văn hóa TP. Cần Thơ, Ninh Kiều", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/038/banner.webp", "blog_blocks": [{"text": "Tổng quan về Saigon Design & Architecture Week", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Saigon Design & Architecture Week tổ chức tại Trung tâm Văn hóa TP. Cần Thơ, Ninh Kiều, Cần Thơ. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": false, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_38_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_038.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Saigon Design & Architecture Week (PDF)", "filename": "document_038.pdf", "uploaded_at": "2026-12-08T14:57:51.942Z"}]}	2027-03-04 21:57:51.942+07	2027-03-06 21:57:51.942+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	CT	Trung tâm Văn hóa TP. Cần Thơ, Ninh Kiều	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/038/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/038/banner.webp
39	ev-39-hanoi-comic-cosplay-conv	2	2	2	Hanoi Comic & Cosplay Convention	hanoi-comic-cosplay-convention	<p>Hanoi Comic & Cosplay Convention diễn ra tại Trung tâm Hội nghị Diamond Bay, Nha Trang, Khánh Hòa (Nha Trang). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	BUSINESS	VND	Asia/Ho_Chi_Minh	Khánh Hòa (Nha Trang)	{"tags": ["BUSINESS", "Khánh Hòa (Nha Trang)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/039/cover.webp", "venue": "Trung tâm Hội nghị Diamond Bay, Nha Trang", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/039/banner.webp", "blog_blocks": [{"text": "Tổng quan về Hanoi Comic & Cosplay Convention", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Hanoi Comic & Cosplay Convention tổ chức tại Trung tâm Hội nghị Diamond Bay, Nha Trang, Khánh Hòa (Nha Trang). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_39_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_039.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Hanoi Comic & Cosplay Convention (PDF)", "filename": "document_039.pdf", "uploaded_at": "2026-12-08T14:57:51.944Z"}]}	2027-03-07 21:57:51.944+07	2027-03-09 21:57:51.944+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	KH	Trung tâm Hội nghị Diamond Bay, Nha Trang	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/039/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/039/banner.webp
40	ev-40-central-highlands-coffee	2	2	2	Central Highlands Coffee Festival	central-highlands-coffee-festival	<p>Central Highlands Coffee Festival diễn ra tại Quảng trường Lâm Viên, Đà Lạt, Lâm Đồng (Đà Lạt). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	DESIGN	VND	Asia/Ho_Chi_Minh	Lâm Đồng (Đà Lạt)	{"tags": ["DESIGN", "Lâm Đồng (Đà Lạt)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/040/cover.webp", "venue": "Quảng trường Lâm Viên, Đà Lạt", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/040/banner.webp", "blog_blocks": [{"text": "Tổng quan về Central Highlands Coffee Festival", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Central Highlands Coffee Festival tổ chức tại Quảng trường Lâm Viên, Đà Lạt, Lâm Đồng (Đà Lạt). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_40_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_040.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Central Highlands Coffee Festival (PDF)", "filename": "document_040.pdf", "uploaded_at": "2026-12-08T14:57:51.946Z"}]}	2027-03-10 21:57:51.946+07	2027-03-12 21:57:51.946+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	LD	Quảng trường Lâm Viên, Đà Lạt	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/040/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/040/banner.webp
41	ev-41-vung-tau-seafood-fiesta	2	2	2	Vung Tau Seafood Fiesta	vung-tau-seafood-fiesta	<p>Vung Tau Seafood Fiesta diễn ra tại Trung tâm Văn hóa Thông tin Huế, Lê Lợi, Thừa Thiên Huế. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	FOOD	VND	Asia/Ho_Chi_Minh	Thừa Thiên Huế	{"tags": ["FOOD", "Thừa Thiên Huế", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/041/cover.webp", "venue": "Trung tâm Văn hóa Thông tin Huế, Lê Lợi", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/041/banner.webp", "blog_blocks": [{"text": "Tổng quan về Vung Tau Seafood Fiesta", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Vung Tau Seafood Fiesta tổ chức tại Trung tâm Văn hóa Thông tin Huế, Lê Lợi, Thừa Thiên Huế. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_41_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_041.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Vung Tau Seafood Fiesta (PDF)", "filename": "document_041.pdf", "uploaded_at": "2026-12-08T14:57:51.947Z"}]}	2027-03-13 21:57:51.947+07	2027-03-15 21:57:51.947+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	TTH	Trung tâm Văn hóa Thông tin Huế, Lê Lợi	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/041/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/041/banner.webp
42	ev-42-quang-binh-cave-explorat	2	2	2	Quang Binh Cave Exploration Gala	quang-binh-cave-exploration-gala	<p>Quang Binh Cave Exploration Gala diễn ra tại Khách sạn Pullman Vũng Tàu Convention Center, Bà Rịa - Vũng Tàu. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	TECH	VND	Asia/Ho_Chi_Minh	Bà Rịa - Vũng Tàu	{"tags": ["TECH", "Bà Rịa - Vũng Tàu", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/042/cover.webp", "venue": "Khách sạn Pullman Vũng Tàu Convention Center", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/042/banner.webp", "blog_blocks": [{"text": "Tổng quan về Quang Binh Cave Exploration Gala", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Quang Binh Cave Exploration Gala tổ chức tại Khách sạn Pullman Vũng Tàu Convention Center, Bà Rịa - Vũng Tàu. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": false, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_42_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_042.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Quang Binh Cave Exploration Gala (PDF)", "filename": "document_042.pdf", "uploaded_at": "2026-12-08T14:57:51.948Z"}]}	2027-03-16 21:57:51.948+07	2027-03-18 21:57:51.948+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	VT	Khách sạn Pullman Vũng Tàu Convention Center	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/042/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/042/banner.webp
43	ev-43-hanoi-mobile-app-builder	2	2	2	Hanoi Mobile & App Builders Summit	hanoi-mobile-app-builders-summit	<p>Hanoi Mobile & App Builders Summit diễn ra tại Cung Quy hoạch Triển lãm Hạ Long, Quảng Ninh (Hạ Long). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	MUSIC	VND	Asia/Ho_Chi_Minh	Quảng Ninh (Hạ Long)	{"tags": ["MUSIC", "Quảng Ninh (Hạ Long)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/043/cover.webp", "venue": "Cung Quy hoạch Triển lãm Hạ Long", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/043/banner.webp", "blog_blocks": [{"text": "Tổng quan về Hanoi Mobile & App Builders Summit", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Hanoi Mobile & App Builders Summit tổ chức tại Cung Quy hoạch Triển lãm Hạ Long, Quảng Ninh (Hạ Long). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_43_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_043.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Hanoi Mobile & App Builders Summit (PDF)", "filename": "document_043.pdf", "uploaded_at": "2026-12-08T14:57:51.949Z"}]}	2027-03-19 21:57:51.949+07	2027-03-21 21:57:51.949+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	QN	Cung Quy hoạch Triển lãm Hạ Long	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/043/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/043/banner.webp
44	ev-44-saigon-fintech-forum-202	2	2	2	Saigon Fintech Forum 2026	saigon-fintech-forum-2026	<p>Saigon Fintech Forum 2026 diễn ra tại Trung tâm Triển lãm Quốc tế WTC Expo Bình Dương, Bình Dương. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	SPORTS	VND	Asia/Ho_Chi_Minh	Bình Dương	{"tags": ["SPORTS", "Bình Dương", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/044/cover.webp", "venue": "Trung tâm Triển lãm Quốc tế WTC Expo Bình Dương", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/044/banner.webp", "blog_blocks": [{"text": "Tổng quan về Saigon Fintech Forum 2026", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Saigon Fintech Forum 2026 tổ chức tại Trung tâm Triển lãm Quốc tế WTC Expo Bình Dương, Bình Dương. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_44_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_044.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Saigon Fintech Forum 2026 (PDF)", "filename": "document_044.pdf", "uploaded_at": "2026-12-08T14:57:51.950Z"}]}	2027-03-22 21:57:51.95+07	2027-03-24 21:57:51.95+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	BD	Trung tâm Triển lãm Quốc tế WTC Expo Bình Dương	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/044/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/044/banner.webp
45	ev-45-da-nang-creative-economy	2	2	2	Da Nang Creative Economy Conclave	da-nang-creative-economy-conclave	<p>Da Nang Creative Economy Conclave diễn ra tại Trung tâm Hội nghị The Mira Central Park, Biên Hòa, Đồng Nai (Biên Hòa). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	FILM	VND	Asia/Ho_Chi_Minh	Đồng Nai (Biên Hòa)	{"tags": ["FILM", "Đồng Nai (Biên Hòa)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/045/cover.webp", "venue": "Trung tâm Hội nghị The Mira Central Park, Biên Hòa", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/045/banner.webp", "blog_blocks": [{"text": "Tổng quan về Da Nang Creative Economy Conclave", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Da Nang Creative Economy Conclave tổ chức tại Trung tâm Hội nghị The Mira Central Park, Biên Hòa, Đồng Nai (Biên Hòa). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_45_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_045.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Da Nang Creative Economy Conclave (PDF)", "filename": "document_045.pdf", "uploaded_at": "2026-12-08T14:57:51.951Z"}]}	2027-03-25 21:57:51.951+07	2027-03-27 21:57:51.951+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	DNAI	Trung tâm Hội nghị The Mira Central Park, Biên Hòa	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/045/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/045/banner.webp
46	ev-46-hue-traditional-ao-dai-p	2	2	2	Hue Traditional Ao Dai Pageant	hue-traditional-ao-dai-pageant	<p>Hue Traditional Ao Dai Pageant diễn ra tại Trung tâm Hội nghị Quốc gia, Hà Nội, Hà Nội. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	COMMUNITY	VND	Asia/Ho_Chi_Minh	Hà Nội	{"tags": ["COMMUNITY", "Hà Nội", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/046/cover.webp", "venue": "Trung tâm Hội nghị Quốc gia, Hà Nội", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/046/banner.webp", "blog_blocks": [{"text": "Tổng quan về Hue Traditional Ao Dai Pageant", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Hue Traditional Ao Dai Pageant tổ chức tại Trung tâm Hội nghị Quốc gia, Hà Nội, Hà Nội. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": false, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_46_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_046.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Hue Traditional Ao Dai Pageant (PDF)", "filename": "document_046.pdf", "uploaded_at": "2026-12-08T14:57:51.952Z"}]}	2027-03-28 21:57:51.952+07	2027-03-30 21:57:51.952+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	HN	Trung tâm Hội nghị Quốc gia, Hà Nội	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/046/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/046/banner.webp
47	ev-47-dalat-boardgame-indie-ga	2	2	2	Dalat Boardgame & Indie Games Retreat	dalat-boardgame-indie-games-retreat	<p>Dalat Boardgame & Indie Games Retreat diễn ra tại Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7, TP. Hồ Chí Minh. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	BUSINESS	VND	Asia/Ho_Chi_Minh	TP. Hồ Chí Minh	{"tags": ["BUSINESS", "TP. Hồ Chí Minh", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/047/cover.webp", "venue": "Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/047/banner.webp", "blog_blocks": [{"text": "Tổng quan về Dalat Boardgame & Indie Games Retreat", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Dalat Boardgame & Indie Games Retreat tổ chức tại Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7, TP. Hồ Chí Minh. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_47_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_047.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Dalat Boardgame & Indie Games Retreat (PDF)", "filename": "document_047.pdf", "uploaded_at": "2026-12-08T14:57:51.953Z"}]}	2027-03-31 21:57:51.953+07	2027-04-02 21:57:51.953+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	HCM	Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/047/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/047/banner.webp
48	ev-48-nha-trang-kiteboarding-c	2	2	2	Nha Trang Kiteboarding Cup	nha-trang-kiteboarding-cup	<p>Nha Trang Kiteboarding Cup diễn ra tại Cung Thể thao Tiên Sơn, Đà Nẵng, Đà Nẵng. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	DESIGN	VND	Asia/Ho_Chi_Minh	Đà Nẵng	{"tags": ["DESIGN", "Đà Nẵng", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/048/cover.webp", "venue": "Cung Thể thao Tiên Sơn, Đà Nẵng", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/048/banner.webp", "blog_blocks": [{"text": "Tổng quan về Nha Trang Kiteboarding Cup", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Nha Trang Kiteboarding Cup tổ chức tại Cung Thể thao Tiên Sơn, Đà Nẵng, Đà Nẵng. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_48_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_048.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Nha Trang Kiteboarding Cup (PDF)", "filename": "document_048.pdf", "uploaded_at": "2026-12-08T14:57:51.954Z"}]}	2027-04-03 21:57:51.954+07	2027-04-05 21:57:51.954+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	DN	Cung Thể thao Tiên Sơn, Đà Nẵng	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/048/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/048/banner.webp
49	ev-49-hai-phong-street-food-ca	2	2	2	Hai Phong Street Food Carnival	hai-phong-street-food-carnival	<p>Hai Phong Street Food Carnival diễn ra tại Nhà hát Lớn Hải Phòng, Hải Phòng. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	FOOD	VND	Asia/Ho_Chi_Minh	Hải Phòng	{"tags": ["FOOD", "Hải Phòng", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/049/cover.webp", "venue": "Nhà hát Lớn Hải Phòng", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/049/banner.webp", "blog_blocks": [{"text": "Tổng quan về Hai Phong Street Food Carnival", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Hai Phong Street Food Carnival tổ chức tại Nhà hát Lớn Hải Phòng, Hải Phòng. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_49_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_049.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Hai Phong Street Food Carnival (PDF)", "filename": "document_049.pdf", "uploaded_at": "2026-12-08T14:57:51.956Z"}]}	2027-04-06 21:57:51.956+07	2027-04-08 21:57:51.956+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	HP	Nhà hát Lớn Hải Phòng	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/049/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/049/banner.webp
50	ev-50-can-tho-agritech-innovat	2	2	2	Can Tho Agritech Innovation Forum	can-tho-agritech-innovation-forum	<p>Can Tho Agritech Innovation Forum diễn ra tại Trung tâm Văn hóa TP. Cần Thơ, Ninh Kiều, Cần Thơ. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	TECH	VND	Asia/Ho_Chi_Minh	Cần Thơ	{"tags": ["TECH", "Cần Thơ", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/050/cover.webp", "venue": "Trung tâm Văn hóa TP. Cần Thơ, Ninh Kiều", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/050/banner.webp", "blog_blocks": [{"text": "Tổng quan về Can Tho Agritech Innovation Forum", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Can Tho Agritech Innovation Forum tổ chức tại Trung tâm Văn hóa TP. Cần Thơ, Ninh Kiều, Cần Thơ. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": false, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_50_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_050.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Can Tho Agritech Innovation Forum (PDF)", "filename": "document_050.pdf", "uploaded_at": "2026-12-08T14:57:51.957Z"}]}	2027-04-09 21:57:51.957+07	2027-04-11 21:57:51.957+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	CT	Trung tâm Văn hóa TP. Cần Thơ, Ninh Kiều	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/050/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/050/banner.webp
51	ev-51-saigon-electronic-beats	2	2	2	Saigon Electronic Beats Showcase	saigon-electronic-beats-showcase	<p>Saigon Electronic Beats Showcase diễn ra tại Trung tâm Hội nghị Diamond Bay, Nha Trang, Khánh Hòa (Nha Trang). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	MUSIC	VND	Asia/Ho_Chi_Minh	Khánh Hòa (Nha Trang)	{"tags": ["MUSIC", "Khánh Hòa (Nha Trang)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/051/cover.webp", "venue": "Trung tâm Hội nghị Diamond Bay, Nha Trang", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/051/banner.webp", "blog_blocks": [{"text": "Tổng quan về Saigon Electronic Beats Showcase", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Saigon Electronic Beats Showcase tổ chức tại Trung tâm Hội nghị Diamond Bay, Nha Trang, Khánh Hòa (Nha Trang). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_51_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_051.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Saigon Electronic Beats Showcase (PDF)", "filename": "document_051.pdf", "uploaded_at": "2026-12-08T14:57:51.958Z"}]}	2027-04-12 21:57:51.958+07	2027-04-14 21:57:51.958+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	KH	Trung tâm Hội nghị Diamond Bay, Nha Trang	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/051/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/051/banner.webp
52	ev-52-hanoi-classical-guitar-r	2	2	2	Hanoi Classical Guitar Recital	hanoi-classical-guitar-recital	<p>Hanoi Classical Guitar Recital diễn ra tại Quảng trường Lâm Viên, Đà Lạt, Lâm Đồng (Đà Lạt). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	SPORTS	VND	Asia/Ho_Chi_Minh	Lâm Đồng (Đà Lạt)	{"tags": ["SPORTS", "Lâm Đồng (Đà Lạt)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/052/cover.webp", "venue": "Quảng trường Lâm Viên, Đà Lạt", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/052/banner.webp", "blog_blocks": [{"text": "Tổng quan về Hanoi Classical Guitar Recital", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Hanoi Classical Guitar Recital tổ chức tại Quảng trường Lâm Viên, Đà Lạt, Lâm Đồng (Đà Lạt). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_52_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_052.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Hanoi Classical Guitar Recital (PDF)", "filename": "document_052.pdf", "uploaded_at": "2026-12-08T14:57:51.959Z"}]}	2027-04-15 21:57:51.959+07	2027-04-17 21:57:51.959+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	LD	Quảng trường Lâm Viên, Đà Lạt	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/052/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/052/banner.webp
53	ev-53-da-nang-digital-nomad-su	2	2	2	Da Nang Digital Nomad Summit	da-nang-digital-nomad-summit	<p>Da Nang Digital Nomad Summit diễn ra tại Trung tâm Văn hóa Thông tin Huế, Lê Lợi, Thừa Thiên Huế. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	FILM	VND	Asia/Ho_Chi_Minh	Thừa Thiên Huế	{"tags": ["FILM", "Thừa Thiên Huế", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/053/cover.webp", "venue": "Trung tâm Văn hóa Thông tin Huế, Lê Lợi", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/053/banner.webp", "blog_blocks": [{"text": "Tổng quan về Da Nang Digital Nomad Summit", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Da Nang Digital Nomad Summit tổ chức tại Trung tâm Văn hóa Thông tin Huế, Lê Lợi, Thừa Thiên Huế. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_53_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_053.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Da Nang Digital Nomad Summit (PDF)", "filename": "document_053.pdf", "uploaded_at": "2026-12-08T14:57:51.961Z"}]}	2027-04-18 21:57:51.961+07	2027-04-20 21:57:51.961+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	TTH	Trung tâm Văn hóa Thông tin Huế, Lê Lợi	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/053/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/053/banner.webp
54	ev-54-vietnam-robotics-drone-c	2	2	2	Vietnam Robotics & Drone Challenge	vietnam-robotics-drone-challenge	<p>Vietnam Robotics & Drone Challenge diễn ra tại Khách sạn Pullman Vũng Tàu Convention Center, Bà Rịa - Vũng Tàu. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	COMMUNITY	VND	Asia/Ho_Chi_Minh	Bà Rịa - Vũng Tàu	{"tags": ["COMMUNITY", "Bà Rịa - Vũng Tàu", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/054/cover.webp", "venue": "Khách sạn Pullman Vũng Tàu Convention Center", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/054/banner.webp", "blog_blocks": [{"text": "Tổng quan về Vietnam Robotics & Drone Challenge", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Vietnam Robotics & Drone Challenge tổ chức tại Khách sạn Pullman Vũng Tàu Convention Center, Bà Rịa - Vũng Tàu. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "seat_map_url": null, "refund_policy": {"allow_refund": false, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "pdf_attachments": [{"id": "att_54_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_054.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Vietnam Robotics & Drone Challenge (PDF)", "filename": "document_054.pdf", "uploaded_at": "2026-12-08T14:57:51.962Z"}]}	2027-04-21 21:57:51.962+07	2027-04-23 21:57:51.962+07	500	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	VT	Khách sạn Pullman Vũng Tàu Convention Center	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/054/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/054/banner.webp
\.


--
-- Data for Name: migrations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.migrations (id, name, applied_at) FROM stdin;
1	001_initial_schema.sql	2026-12-08 10:19:27.312071+07
2	002_business_extensions.sql	2026-12-08 10:19:27.379588+07
3	003_escrow_accounts.sql	2026-12-08 10:19:27.402224+07
4	004_supabase_production_hardening.sql	2026-12-08 10:19:27.421395+07
5	005_user_profile_phone.sql	2026-12-08 10:19:27.430073+07
6	006_audit_remediation_schema_fixes.sql	2026-12-08 10:19:27.432769+07
7	007_broadcast_announcements.sql	2026-12-08 10:19:27.438881+07
8	008_system_reconciliation_and_audit_fixes.sql	2026-12-08 10:19:27.443787+07
9	009_retire_helpdesk_and_support_module.sql	2026-12-08 10:19:27.446212+07
10	009b_supabase_image_storage.sql	2026-12-08 10:19:27.449431+07
11	010_persistent_guest_secrets_and_refund_hardening.sql	2026-12-08 10:19:27.453774+07
12	011_refund_idempotency_unique_constraint.sql	2026-12-08 10:19:27.456108+07
13	012_durable_refund_requests_and_outbox.sql	2026-12-08 10:19:27.457871+07
14	013_normalize_currency_to_vnd.sql	2026-12-08 10:19:27.46271+07
15	014_safe_currency_normalization_audit.sql	2026-12-08 10:19:27.465091+07
16	015_payment_reference_and_inventory_disposition.sql	2026-12-08 10:19:27.469613+07
17	016_strict_financial_audit_and_reconciliation.sql	2026-12-08 10:19:27.473456+07
18	017_evidence_based_reconciliation_and_escrow_recovery.sql	2026-12-08 10:19:27.477055+07
19	018_create_reports_module.sql	2026-12-08 10:19:27.484486+07
20	019_cleanup_redundancies.sql	2026-12-08 10:19:27.489869+07
21	020_organizer_news_posts.sql	2026-12-08 10:19:27.500319+07
22	021_sync_schema_with_codebase.sql	2026-12-08 10:19:27.507154+07
23	022_production_database_redesign.sql	2026-12-08 10:19:27.521315+07
24	023_supabase_full_production.sql	2026-12-08 10:19:27.568953+07
\.


--
-- Data for Name: news_posts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.news_posts (id, title, summary, content, category, cover_image, event_id, author_id, author_name, views_count, is_pinned, blocks, pdf_attachments, created_at, updated_at, author_role) FROM stdin;
1	Cẩm nang tham dự & lịch trình chính thức: Global Tech Summit 2026	Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Global Tech Summit 2026 tại TP. Hồ Chí Minh.	Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Global Tech Summit 2026 tại TP. Hồ Chí Minh.\n\nKhán giả vui lòng kiểm tra mã vé QR trong mục Vé của tôi trước khi đến địa điểm tổ chức.	ANNOUNCEMENT	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/news/001/cover.webp	1	2	Global Events Producer	192	t	[{"id": "nb_1_1", "text": "Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Global Tech Summit 2026 tại TP. Hồ Chí Minh.", "type": "paragraph", "title": "Tổng quan thông báo", "content": "Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Global Tech Summit 2026 tại TP. Hồ Chí Minh."}, {"id": "nb_1_2", "type": "schedule", "items": [{"time": "08:00", "title": "Mở cổng check-in QR"}, {"time": "09:30", "title": "Bắt đầu chương trình chính"}], "title": "Mốc thời gian mở cửa"}]	[{"id": "natt_1", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_001.pdf", "size": "1.4 MB", "title": "Tài liệu hướng dẫn Global Tech Summit 2026", "filename": "document_001.pdf"}]	2026-12-08 09:57:51.633623+07	2026-12-08 21:57:51.633623+07	ORGANIZER
2	Cẩm nang tham dự & lịch trình chính thức: Saigon Jazz Night	Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Saigon Jazz Night tại Riverside Hall, Ho Chi Minh City.	Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Saigon Jazz Night tại Riverside Hall, Ho Chi Minh City.\n\nKhán giả vui lòng kiểm tra mã vé QR trong mục Vé của tôi trước khi đến địa điểm tổ chức.	PREVIEW	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/news/002/cover.webp	2	2	Global Events Producer	234	t	[{"id": "nb_2_1", "text": "Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Saigon Jazz Night tại Riverside Hall, Ho Chi Minh City.", "type": "paragraph", "title": "Tổng quan thông báo", "content": "Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Saigon Jazz Night tại Riverside Hall, Ho Chi Minh City."}, {"id": "nb_2_2", "type": "schedule", "items": [{"time": "08:00", "title": "Mở cổng check-in QR"}, {"time": "09:30", "title": "Bắt đầu chương trình chính"}], "title": "Mốc thời gian mở cửa"}]	[{"id": "natt_2", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_002.pdf", "size": "1.4 MB", "title": "Tài liệu hướng dẫn Saigon Jazz Night", "filename": "document_002.pdf"}]	2026-12-08 10:57:51.633623+07	2026-12-08 21:57:51.633623+07	ORGANIZER
3	Cẩm nang tham dự & lịch trình chính thức: Dalat Highland Marathon	Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Dalat Highland Marathon tại Xuan Huong Lake, Dalat.	Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Dalat Highland Marathon tại Xuan Huong Lake, Dalat.\n\nKhán giả vui lòng kiểm tra mã vé QR trong mục Vé của tôi trước khi đến địa điểm tổ chức.	INTERVIEW	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/news/003/cover.webp	3	2	Global Events Producer	276	f	[{"id": "nb_3_1", "text": "Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Dalat Highland Marathon tại Xuan Huong Lake, Dalat.", "type": "paragraph", "title": "Tổng quan thông báo", "content": "Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Dalat Highland Marathon tại Xuan Huong Lake, Dalat."}, {"id": "nb_3_2", "type": "schedule", "items": [{"time": "08:00", "title": "Mở cổng check-in QR"}, {"time": "09:30", "title": "Bắt đầu chương trình chính"}], "title": "Mốc thời gian mở cửa"}]	[{"id": "natt_3", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_003.pdf", "size": "1.4 MB", "title": "Tài liệu hướng dẫn Dalat Highland Marathon", "filename": "document_003.pdf"}]	2026-12-08 11:57:51.633623+07	2026-12-08 21:57:51.633623+07	ORGANIZER
4	Cẩm nang tham dự & lịch trình chính thức: Indie Film Weekend	Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Indie Film Weekend tại National Cinema, Hanoi.	Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Indie Film Weekend tại National Cinema, Hanoi.\n\nKhán giả vui lòng kiểm tra mã vé QR trong mục Vé của tôi trước khi đến địa điểm tổ chức.	GUIDE	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/news/004/cover.webp	4	2	Global Events Producer	318	f	[{"id": "nb_4_1", "text": "Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Indie Film Weekend tại National Cinema, Hanoi.", "type": "paragraph", "title": "Tổng quan thông báo", "content": "Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Indie Film Weekend tại National Cinema, Hanoi."}, {"id": "nb_4_2", "type": "schedule", "items": [{"time": "08:00", "title": "Mở cổng check-in QR"}, {"time": "09:30", "title": "Bắt đầu chương trình chính"}], "title": "Mốc thời gian mở cửa"}]	[{"id": "natt_4", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_004.pdf", "size": "1.4 MB", "title": "Tài liệu hướng dẫn Indie Film Weekend", "filename": "document_004.pdf"}]	2026-12-08 12:57:51.633623+07	2026-12-08 21:57:51.633623+07	ORGANIZER
5	Cẩm nang tham dự & lịch trình chính thức: Riverside Community Meetup	Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Riverside Community Meetup tại Bach Dang Wharf, Ho Chi Minh City.	Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Riverside Community Meetup tại Bach Dang Wharf, Ho Chi Minh City.\n\nKhán giả vui lòng kiểm tra mã vé QR trong mục Vé của tôi trước khi đến địa điểm tổ chức.	ANNOUNCEMENT	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/news/005/cover.webp	5	2	Global Events Producer	360	f	[{"id": "nb_5_1", "text": "Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Riverside Community Meetup tại Bach Dang Wharf, Ho Chi Minh City.", "type": "paragraph", "title": "Tổng quan thông báo", "content": "Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Riverside Community Meetup tại Bach Dang Wharf, Ho Chi Minh City."}, {"id": "nb_5_2", "type": "schedule", "items": [{"time": "08:00", "title": "Mở cổng check-in QR"}, {"time": "09:30", "title": "Bắt đầu chương trình chính"}], "title": "Mốc thời gian mở cửa"}]	[{"id": "natt_5", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_005.pdf", "size": "1.4 MB", "title": "Tài liệu hướng dẫn Riverside Community Meetup", "filename": "document_005.pdf"}]	2026-12-08 13:57:51.633623+07	2026-12-08 21:57:51.633623+07	ORGANIZER
6	Cẩm nang tham dự & lịch trình chính thức: Midnight EDM Flash Sale	Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Midnight EDM Flash Sale tại Warehouse 9, District 4, Ho Chi Minh City.	Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Midnight EDM Flash Sale tại Warehouse 9, District 4, Ho Chi Minh City.\n\nKhán giả vui lòng kiểm tra mã vé QR trong mục Vé của tôi trước khi đến địa điểm tổ chức.	PREVIEW	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/news/006/cover.webp	6	2	Global Events Producer	402	f	[{"id": "nb_6_1", "text": "Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Midnight EDM Flash Sale tại Warehouse 9, District 4, Ho Chi Minh City.", "type": "paragraph", "title": "Tổng quan thông báo", "content": "Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Midnight EDM Flash Sale tại Warehouse 9, District 4, Ho Chi Minh City."}, {"id": "nb_6_2", "type": "schedule", "items": [{"time": "08:00", "title": "Mở cổng check-in QR"}, {"time": "09:30", "title": "Bắt đầu chương trình chính"}], "title": "Mốc thời gian mở cửa"}]	[{"id": "natt_6", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_006.pdf", "size": "1.4 MB", "title": "Tài liệu hướng dẫn Midnight EDM Flash Sale", "filename": "document_006.pdf"}]	2026-12-08 14:57:51.633623+07	2026-12-08 21:57:51.633623+07	ORGANIZER
7	Cẩm nang tham dự & lịch trình chính thức: Startup Pitch Night	Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Startup Pitch Night tại The Hive, Da Nang.	Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Startup Pitch Night tại The Hive, Da Nang.\n\nKhán giả vui lòng kiểm tra mã vé QR trong mục Vé của tôi trước khi đến địa điểm tổ chức.	INTERVIEW	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/news/007/cover.webp	7	2	Global Events Producer	444	f	[{"id": "nb_7_1", "text": "Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Startup Pitch Night tại The Hive, Da Nang.", "type": "paragraph", "title": "Tổng quan thông báo", "content": "Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Startup Pitch Night tại The Hive, Da Nang."}, {"id": "nb_7_2", "type": "schedule", "items": [{"time": "08:00", "title": "Mở cổng check-in QR"}, {"time": "09:30", "title": "Bắt đầu chương trình chính"}], "title": "Mốc thời gian mở cửa"}]	[{"id": "natt_7", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_007.pdf", "size": "1.4 MB", "title": "Tài liệu hướng dẫn Startup Pitch Night", "filename": "document_007.pdf"}]	2026-12-08 15:57:51.633623+07	2026-12-08 21:57:51.633623+07	ORGANIZER
8	Cẩm nang tham dự & lịch trình chính thức: UX Studio Workshop	Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho UX Studio Workshop tại Design Hall, District 1, Ho Chi Minh City.	Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho UX Studio Workshop tại Design Hall, District 1, Ho Chi Minh City.\n\nKhán giả vui lòng kiểm tra mã vé QR trong mục Vé của tôi trước khi đến địa điểm tổ chức.	GUIDE	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/news/008/cover.webp	8	2	Global Events Producer	486	f	[{"id": "nb_8_1", "text": "Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho UX Studio Workshop tại Design Hall, District 1, Ho Chi Minh City.", "type": "paragraph", "title": "Tổng quan thông báo", "content": "Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho UX Studio Workshop tại Design Hall, District 1, Ho Chi Minh City."}, {"id": "nb_8_2", "type": "schedule", "items": [{"time": "08:00", "title": "Mở cổng check-in QR"}, {"time": "09:30", "title": "Bắt đầu chương trình chính"}], "title": "Mốc thời gian mở cửa"}]	[{"id": "natt_8", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_008.pdf", "size": "1.4 MB", "title": "Tài liệu hướng dẫn UX Studio Workshop", "filename": "document_008.pdf"}]	2026-12-08 16:57:51.633623+07	2026-12-08 21:57:51.633623+07	ORGANIZER
9	Tin tiêu điểm #9: Điểm nhấn sự kiện Global Tech Summit 2026	Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Global Tech Summit 2026 tại TP. Hồ Chí Minh.	Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Global Tech Summit 2026 tại TP. Hồ Chí Minh.\n\nKhán giả vui lòng kiểm tra mã vé QR trong mục Vé của tôi trước khi đến địa điểm tổ chức.	ANNOUNCEMENT	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/news/009/cover.webp	1	2	Global Events Producer	528	f	[{"id": "nb_9_1", "text": "Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Global Tech Summit 2026 tại TP. Hồ Chí Minh.", "type": "paragraph", "title": "Tổng quan thông báo", "content": "Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Global Tech Summit 2026 tại TP. Hồ Chí Minh."}, {"id": "nb_9_2", "type": "schedule", "items": [{"time": "08:00", "title": "Mở cổng check-in QR"}, {"time": "09:30", "title": "Bắt đầu chương trình chính"}], "title": "Mốc thời gian mở cửa"}]	[{"id": "natt_9", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_001.pdf", "size": "1.4 MB", "title": "Tài liệu hướng dẫn Global Tech Summit 2026", "filename": "document_001.pdf"}]	2026-12-08 17:57:51.633623+07	2026-12-08 21:57:51.633623+07	ORGANIZER
10	Tin tiêu điểm #10: Điểm nhấn sự kiện Saigon Jazz Night	Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Saigon Jazz Night tại Riverside Hall, Ho Chi Minh City.	Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Saigon Jazz Night tại Riverside Hall, Ho Chi Minh City.\n\nKhán giả vui lòng kiểm tra mã vé QR trong mục Vé của tôi trước khi đến địa điểm tổ chức.	PREVIEW	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/news/010/cover.webp	2	2	Global Events Producer	570	f	[{"id": "nb_10_1", "text": "Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Saigon Jazz Night tại Riverside Hall, Ho Chi Minh City.", "type": "paragraph", "title": "Tổng quan thông báo", "content": "Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Saigon Jazz Night tại Riverside Hall, Ho Chi Minh City."}, {"id": "nb_10_2", "type": "schedule", "items": [{"time": "08:00", "title": "Mở cổng check-in QR"}, {"time": "09:30", "title": "Bắt đầu chương trình chính"}], "title": "Mốc thời gian mở cửa"}]	[{"id": "natt_10", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_002.pdf", "size": "1.4 MB", "title": "Tài liệu hướng dẫn Saigon Jazz Night", "filename": "document_002.pdf"}]	2026-12-08 18:57:51.633623+07	2026-12-08 21:57:51.633623+07	ORGANIZER
11	Tin tiêu điểm #11: Điểm nhấn sự kiện Dalat Highland Marathon	Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Dalat Highland Marathon tại Xuan Huong Lake, Dalat.	Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Dalat Highland Marathon tại Xuan Huong Lake, Dalat.\n\nKhán giả vui lòng kiểm tra mã vé QR trong mục Vé của tôi trước khi đến địa điểm tổ chức.	INTERVIEW	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/news/011/cover.webp	3	2	Global Events Producer	612	f	[{"id": "nb_11_1", "text": "Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Dalat Highland Marathon tại Xuan Huong Lake, Dalat.", "type": "paragraph", "title": "Tổng quan thông báo", "content": "Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Dalat Highland Marathon tại Xuan Huong Lake, Dalat."}, {"id": "nb_11_2", "type": "schedule", "items": [{"time": "08:00", "title": "Mở cổng check-in QR"}, {"time": "09:30", "title": "Bắt đầu chương trình chính"}], "title": "Mốc thời gian mở cửa"}]	[{"id": "natt_11", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_003.pdf", "size": "1.4 MB", "title": "Tài liệu hướng dẫn Dalat Highland Marathon", "filename": "document_003.pdf"}]	2026-12-08 19:57:51.633623+07	2026-12-08 21:57:51.633623+07	ORGANIZER
12	Tin tiêu điểm #12: Điểm nhấn sự kiện Indie Film Weekend	Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Indie Film Weekend tại National Cinema, Hanoi.	Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Indie Film Weekend tại National Cinema, Hanoi.\n\nKhán giả vui lòng kiểm tra mã vé QR trong mục Vé của tôi trước khi đến địa điểm tổ chức.	GUIDE	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/news/012/cover.webp	4	2	Global Events Producer	654	f	[{"id": "nb_12_1", "text": "Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Indie Film Weekend tại National Cinema, Hanoi.", "type": "paragraph", "title": "Tổng quan thông báo", "content": "Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho Indie Film Weekend tại National Cinema, Hanoi."}, {"id": "nb_12_2", "type": "schedule", "items": [{"time": "08:00", "title": "Mở cổng check-in QR"}, {"time": "09:30", "title": "Bắt đầu chương trình chính"}], "title": "Mốc thời gian mở cửa"}]	[{"id": "natt_12", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_004.pdf", "size": "1.4 MB", "title": "Tài liệu hướng dẫn Indie Film Weekend", "filename": "document_004.pdf"}]	2026-12-08 20:57:51.633623+07	2026-12-08 21:57:51.633623+07	ORGANIZER
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.notifications (id, user_id, event_id, type, title, message, is_read, created_at) FROM stdin;
1	3	1	RESTOCK	🔔 Vé có sẵn trở lại: Vietnam Tech Summit 2026	Hạng vé VIP vừa có người hủy đặt chỗ. Hãy nhanh tay đặt ngay trước khi hết!	f	2026-12-08 19:57:51.633623+07
2	3	2	SCHEDULE_CHANGE	Thông báo đổi lịch: Indie Music Fest 2026	Ban tổ chức vừa cập nhật thời gian biểu diễn mới. Vui lòng kiểm tra chi tiết vé.	t	2026-12-07 21:57:51.633623+07
3	2	1	SYSTEM	Cập nhật hệ thống	Dữ liệu bán vé sự kiện đã được đồng bộ chính xác.	f	2026-12-07 21:57:51.633623+07
4	3	1	REFUND	Xác nhận hoàn tiền đơn hàng	Đơn hàng của bạn đã được hoàn lại thành công theo chính sách sự kiện.	f	2026-12-08 16:57:51.633623+07
\.


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.order_items (id, order_id, ticket_tier_id, item_name, quantity, price, price_before_discount, total_before_additions, total_tax, total_service_fee, total_gross, created_at, updated_at, deleted_at) FROM stdin;
1	1	3	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
2	2	5	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
3	3	7	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
4	4	9	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
5	5	11	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
6	6	13	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
7	7	15	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
8	8	102	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
9	9	201	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
10	10	201	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
11	11	201	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
12	12	201	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
13	13	201	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
14	14	201	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
15	15	201	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
16	16	201	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
17	17	201	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
18	18	201	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
19	19	201	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
20	20	201	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
21	21	201	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
22	22	201	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
23	23	201	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
24	24	201	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
25	25	201	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
26	26	201	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
27	27	201	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
28	28	201	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
29	29	201	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
30	30	201	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
31	31	201	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
32	32	201	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
33	33	201	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
34	34	201	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
35	35	201	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
36	36	201	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
37	37	201	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
38	38	201	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
39	39	201	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
40	40	201	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
41	41	201	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
42	42	201	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
43	43	201	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
44	44	201	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
45	45	201	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
46	46	201	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
47	47	201	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
48	48	201	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
49	49	201	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
50	50	1	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
51	51	3	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
52	52	5	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
53	53	7	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
54	54	9	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
55	55	11	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
56	56	13	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
57	57	15	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
58	58	102	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
59	59	201	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
60	60	201	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
61	61	201	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
62	62	201	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
63	63	201	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
64	64	201	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
65	65	201	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
66	66	201	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
67	67	201	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
68	68	201	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
69	69	201	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
70	70	201	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
71	71	201	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
72	72	201	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
73	73	201	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
74	74	201	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
75	75	201	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
76	76	201	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
77	77	201	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
78	78	201	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
79	79	201	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
80	80	201	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
81	81	201	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
82	82	201	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
83	83	201	Standard Admission	3	300000.00	\N	900000.00	0.00	0.00	900000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
84	84	201	Standard Admission	1	300000.00	\N	300000.00	0.00	0.00	250000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
85	85	201	Standard Admission	2	300000.00	\N	600000.00	0.00	0.00	600000.00	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
86	86	1	General Admission	1	4900.00	\N	4900.00	0.00	0.00	4900.00	2026-12-08 22:15:04.516174+07	2026-12-08 22:15:04.516174+07	\N
87	87	1	General Admission	2	4900.00	\N	9800.00	0.00	0.00	9800.00	2026-12-08 22:15:54.343965+07	2026-12-08 22:15:54.343965+07	\N
88	88	1	General Admission	2	4900.00	\N	9800.00	0.00	0.00	9800.00	2026-12-08 22:16:36.788349+07	2026-12-08 22:16:36.788349+07	\N
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.orders (id, short_id, public_id, event_id, user_id, first_name, last_name, email, status, payment_status, payment_gateway, currency, subtotal, total_before_additions, discount_amount, total_tax, total_fee, total_gross, total_refunded, promo_code_id, promo_code, session_id, address, taxes_and_fees_rollup, reserved_until, created_at, updated_at, deleted_at, payment_transaction_id, session_secret_hash, refund_status, refund_idempotency_key, refund_gateway_ref, provider_txn_ref, vnp_pay_date, vnp_bank_code, inventory_released_at, provider_ref_verified, settlement_audit_note, verification_source) FROM stdin;
1	ord_1001	ord_pub_1796741871964_1_nmj6	2	4	Bình	Trần	buyer1@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	MOMO	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-08 20:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
2	ord_1002	ord_pub_1796741871982_2_hr0x	3	5	Chi	Lê	buyer2@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	CREDIT_CARD	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-08 19:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
3	ord_1003	ord_pub_1796741871984_3_zriu	4	6	Dũng	Phạm	buyer3@ticketflow.local	REFUNDED	REFUNDED	STRIPE	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	250000.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-08 18:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
4	ord_1004	ord_pub_1796741871985_4_tcpv	5	7	Em	Hoàng	buyer4@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-08 17:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
6	ord_1006	ord_pub_1796741871989_6_ljp1	7	9	Huy	Vũ	buyer6@ticketflow.local	CANCELLED	UNPAID	CREDIT_CARD	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-08 15:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
7	ord_1007	ord_pub_1796741871990_7_w3b4	8	10	Khoa	Đặng	buyer7@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	STRIPE	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-08 14:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
8	ord_1008	ord_pub_1796741871991_8_spg6	9	11	Lan	Bùi	buyer8@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-08 13:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
9	ord_1009	ord_pub_1796741871993_9_putv	10	12	Mai	Đỗ	buyer9@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	MOMO	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-08 12:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
10	ord_1010	ord_pub_1796741871994_10_bajn	11	13	Nam	Hồ	buyer10@ticketflow.local	REFUNDED	REFUNDED	CREDIT_CARD	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	600000.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-08 11:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
11	ord_1011	ord_pub_1796741871995_11_ztp4	12	14	Oanh	Ngô	buyer11@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	STRIPE	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-08 10:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
13	ord_1013	ord_pub_1796741871997_13_wu5t	14	16	Quang	Lý	buyer13@ticketflow.local	CANCELLED	UNPAID	MOMO	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-08 08:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
14	ord_1014	ord_pub_1796741871999_14_uoal	15	17	Sơn	Nguyễn	buyer14@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	CREDIT_CARD	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-08 07:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
15	ord_1015	ord_pub_1796741872001_15_odlt	16	18	Thảo	Trần	buyer15@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	STRIPE	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-08 06:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
16	ord_1016	ord_pub_1796741872002_16_wqom	17	19	Uyên	Lê	buyer16@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-08 05:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
17	ord_1017	ord_pub_1796741872003_17_vy6g	18	20	Việt	Phạm	buyer17@ticketflow.local	REFUNDED	REFUNDED	MOMO	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	900000.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-08 04:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
18	ord_1018	ord_pub_1796741872005_18_8n2p	19	21	Xuân	Hoàng	buyer18@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	CREDIT_CARD	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-08 03:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
20	ord_1020	ord_pub_1796741872007_20_62k3	21	23	An	Vũ	buyer20@ticketflow.local	CANCELLED	UNPAID	VNPAY	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-08 01:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
21	ord_1021	ord_pub_1796741872009_21_2xcn	22	24	Bình	Đặng	buyer21@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	MOMO	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-08 00:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
22	ord_1022	ord_pub_1796741872010_22_7mz2	23	25	Chi	Bùi	buyer22@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	CREDIT_CARD	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-07 23:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
23	ord_1023	ord_pub_1796741872011_23_qkkx	24	26	Dũng	Đỗ	buyer23@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	STRIPE	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-07 22:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
24	ord_1024	ord_pub_1796741872012_24_xvnc	25	27	Em	Hồ	buyer24@ticketflow.local	REFUNDED	REFUNDED	VNPAY	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	250000.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-07 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
25	ord_1025	ord_pub_1796741872013_25_qlrv	26	28	Giang	Ngô	buyer25@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	MOMO	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-07 20:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
27	ord_1027	ord_pub_1796741872016_27_2pez	28	30	Khoa	Lý	buyer27@ticketflow.local	CANCELLED	UNPAID	STRIPE	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-07 18:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
28	ord_1028	ord_pub_1796741872017_28_cvjw	29	31	Lan	Nguyễn	buyer28@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-07 17:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
29	ord_1029	ord_pub_1796741872018_29_6k60	30	32	Mai	Trần	buyer29@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	MOMO	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-07 16:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
30	ord_1030	ord_pub_1796741872019_30_ppkz	31	33	Nam	Lê	buyer30@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	CREDIT_CARD	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-07 15:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
31	ord_1031	ord_pub_1796741872020_31_l8mw	32	34	Oanh	Phạm	buyer31@ticketflow.local	REFUNDED	REFUNDED	STRIPE	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	600000.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-07 14:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
32	ord_1032	ord_pub_1796741872021_32_v5q5	33	35	Phúc	Hoàng	buyer32@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-07 13:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
12	ord_1012	ord_pub_1796741871996_12_65cv	13	15	Phúc	Dương	buyer12@ticketflow.local	EXPIRED	UNPAID	VNPAY	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-08 09:57:51.633623+07	2026-12-08 22:12:56.491152+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	2026-12-08 22:12:56.491152+07	f	\N	UNVERIFIED_LEGACY
19	ord_1019	ord_pub_1796741872006_19_9ndw	20	22	Yến	Phan	buyer19@ticketflow.local	EXPIRED	UNPAID	STRIPE	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-08 02:57:51.633623+07	2026-12-08 22:12:56.496502+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	2026-12-08 22:12:56.496502+07	f	\N	UNVERIFIED_LEGACY
26	ord_1026	ord_pub_1796741872015_26_pbo6	27	29	Huy	Dương	buyer26@ticketflow.local	EXPIRED	UNPAID	CREDIT_CARD	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-07 19:57:51.633623+07	2026-12-08 22:12:56.503219+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	2026-12-08 22:12:56.503219+07	f	\N	UNVERIFIED_LEGACY
34	ord_1034	ord_pub_1796741872024_34_4b7b	35	37	Sơn	Vũ	buyer34@ticketflow.local	CANCELLED	UNPAID	CREDIT_CARD	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-07 11:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
35	ord_1035	ord_pub_1796741872025_35_w89j	36	38	Thảo	Đặng	buyer35@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	STRIPE	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-07 10:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
36	ord_1036	ord_pub_1796741872026_36_fxi8	37	39	Uyên	Bùi	buyer36@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-07 09:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
37	ord_1037	ord_pub_1796741872027_37_830f	38	40	Việt	Đỗ	buyer37@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	MOMO	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-07 08:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
38	ord_1038	ord_pub_1796741872028_38_4w3v	39	41	Xuân	Hồ	buyer38@ticketflow.local	REFUNDED	REFUNDED	CREDIT_CARD	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	900000.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-07 07:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
39	ord_1039	ord_pub_1796741872030_39_9bav	40	42	Yến	Ngô	buyer39@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	STRIPE	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-07 06:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
41	ord_1041	ord_pub_1796741872032_41_8off	42	44	Bình	Lý	buyer41@ticketflow.local	CANCELLED	UNPAID	MOMO	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-07 04:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
42	ord_1042	ord_pub_1796741872033_42_904q	43	45	Chi	Nguyễn	buyer42@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	CREDIT_CARD	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-07 03:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
43	ord_1043	ord_pub_1796741872034_43_pi59	44	46	Dũng	Trần	buyer43@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	STRIPE	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-07 02:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
44	ord_1044	ord_pub_1796741872035_44_hqug	45	47	Em	Lê	buyer44@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-07 01:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
45	ord_1045	ord_pub_1796741872037_45_jqte	46	3	Giang	Phạm	buyer45@ticketflow.local	REFUNDED	REFUNDED	MOMO	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	250000.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-07 00:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
46	ord_1046	ord_pub_1796741872037_46_bzsb	47	4	Huy	Hoàng	buyer46@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	CREDIT_CARD	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-06 23:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
48	ord_1048	ord_pub_1796741872039_48_fnyu	49	6	Lan	Vũ	buyer48@ticketflow.local	CANCELLED	UNPAID	VNPAY	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-06 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
49	ord_1049	ord_pub_1796741872040_49_934n	50	7	Mai	Đặng	buyer49@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	MOMO	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-06 20:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
50	ord_1050	ord_pub_1796741872042_50_6zlh	1	8	Nam	Bùi	buyer50@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	CREDIT_CARD	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-06 19:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
51	ord_1051	ord_pub_1796741872043_51_fhg9	2	9	Oanh	Đỗ	buyer51@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	STRIPE	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-06 18:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
52	ord_1052	ord_pub_1796741872044_52_t16g	3	10	Phúc	Hồ	buyer52@ticketflow.local	REFUNDED	REFUNDED	VNPAY	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	600000.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-06 17:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
53	ord_1053	ord_pub_1796741872045_53_r5iy	4	11	Quang	Ngô	buyer53@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	MOMO	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-06 16:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
55	ord_1055	ord_pub_1796741872048_55_50a6	6	13	Thảo	Lý	buyer55@ticketflow.local	CANCELLED	UNPAID	STRIPE	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-06 14:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
56	ord_1056	ord_pub_1796741872049_56_bi44	7	14	Uyên	Nguyễn	buyer56@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-06 13:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
57	ord_1057	ord_pub_1796741872051_57_wtqu	8	15	Việt	Trần	buyer57@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	MOMO	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-06 12:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
58	ord_1058	ord_pub_1796741872052_58_4zov	9	16	Xuân	Lê	buyer58@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	CREDIT_CARD	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-06 11:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
59	ord_1059	ord_pub_1796741872053_59_rh26	10	17	Yến	Phạm	buyer59@ticketflow.local	REFUNDED	REFUNDED	STRIPE	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	900000.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-06 10:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
60	ord_1060	ord_pub_1796741872055_60_4f95	11	18	An	Hoàng	buyer60@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-06 09:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
62	ord_1062	ord_pub_1796741872058_62_ma16	13	20	Chi	Vũ	buyer62@ticketflow.local	CANCELLED	UNPAID	CREDIT_CARD	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-06 07:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
63	ord_1063	ord_pub_1796741872059_63_otdi	14	21	Dũng	Đặng	buyer63@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	STRIPE	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-06 06:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
64	ord_1064	ord_pub_1796741872060_64_z0xy	15	22	Em	Bùi	buyer64@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-06 05:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
40	ord_1040	ord_pub_1796741872031_40_up7a	41	43	An	Dương	buyer40@ticketflow.local	EXPIRED	UNPAID	VNPAY	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-07 05:57:51.633623+07	2026-12-08 22:12:56.509788+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	2026-12-08 22:12:56.509788+07	f	\N	UNVERIFIED_LEGACY
47	ord_1047	ord_pub_1796741872038_47_dslq	48	5	Khoa	Phan	buyer47@ticketflow.local	EXPIRED	UNPAID	STRIPE	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-06 22:57:51.633623+07	2026-12-08 22:12:56.513428+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	2026-12-08 22:12:56.513428+07	f	\N	UNVERIFIED_LEGACY
54	ord_1054	ord_pub_1796741872047_54_wthb	5	12	Sơn	Dương	buyer54@ticketflow.local	EXPIRED	UNPAID	CREDIT_CARD	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-06 15:57:51.633623+07	2026-12-08 22:12:56.515689+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	2026-12-08 22:12:56.515689+07	f	\N	UNVERIFIED_LEGACY
61	ord_1061	ord_pub_1796741872056_61_ud2l	12	19	Bình	Phan	buyer61@ticketflow.local	EXPIRED	UNPAID	MOMO	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-06 08:57:51.633623+07	2026-12-08 22:12:56.518902+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	2026-12-08 22:12:56.518902+07	f	\N	UNVERIFIED_LEGACY
65	ord_1065	ord_pub_1796741872061_65_3c5d	16	23	Giang	Đỗ	buyer65@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	MOMO	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-06 04:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
66	ord_1066	ord_pub_1796741872063_66_8h3d	17	24	Huy	Hồ	buyer66@ticketflow.local	REFUNDED	REFUNDED	CREDIT_CARD	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	250000.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-06 03:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
67	ord_1067	ord_pub_1796741872064_67_9nj7	18	25	Khoa	Ngô	buyer67@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	STRIPE	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-06 02:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
69	ord_1069	ord_pub_1796741872068_69_1j20	20	27	Mai	Lý	buyer69@ticketflow.local	CANCELLED	UNPAID	MOMO	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-06 00:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
70	ord_1070	ord_pub_1796741872068_70_ghop	21	28	Nam	Nguyễn	buyer70@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	CREDIT_CARD	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-05 23:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
71	ord_1071	ord_pub_1796741872070_71_hn5y	22	29	Oanh	Trần	buyer71@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	STRIPE	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-05 22:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
72	ord_1072	ord_pub_1796741872071_72_q4or	23	30	Phúc	Lê	buyer72@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-05 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
73	ord_1073	ord_pub_1796741872072_73_2gv2	24	31	Quang	Phạm	buyer73@ticketflow.local	REFUNDED	REFUNDED	MOMO	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	600000.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-05 20:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
74	ord_1074	ord_pub_1796741872073_74_h3v2	25	32	Sơn	Hoàng	buyer74@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	CREDIT_CARD	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-05 19:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
76	ord_1076	ord_pub_1796741872075_76_ifm8	27	34	Uyên	Vũ	buyer76@ticketflow.local	CANCELLED	UNPAID	VNPAY	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-05 17:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
77	ord_1077	ord_pub_1796741872076_77_9s4s	28	35	Việt	Đặng	buyer77@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	MOMO	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-05 16:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
78	ord_1078	ord_pub_1796741872077_78_ver5	29	36	Xuân	Bùi	buyer78@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	CREDIT_CARD	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-05 15:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
79	ord_1079	ord_pub_1796741872078_79_vmd8	30	37	Yến	Đỗ	buyer79@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	STRIPE	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-05 14:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
80	ord_1080	ord_pub_1796741872080_80_li2v	31	38	An	Hồ	buyer80@ticketflow.local	REFUNDED	REFUNDED	VNPAY	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	900000.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-05 13:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
81	ord_1081	ord_pub_1796741872082_81_947l	32	39	Bình	Ngô	buyer81@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	MOMO	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-05 12:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
83	ord_1083	ord_pub_1796741872084_83_9ha9	34	41	Dũng	Lý	buyer83@ticketflow.local	CANCELLED	UNPAID	STRIPE	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-05 10:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
84	ord_1084	ord_pub_1796741872085_84_l3h8	35	42	Em	Nguyễn	buyer84@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-05 09:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
85	ord_1085	ord_pub_1796741872087_85_8y6h	36	43	Giang	Trần	buyer85@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	MOMO	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-05 08:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
5	ord_1005	ord_pub_1796741871987_5_33ck	6	8	Giang	Phan	buyer5@ticketflow.local	EXPIRED	UNPAID	MOMO	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-08 16:57:51.633623+07	2026-12-08 22:12:56.469785+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	2026-12-08 22:12:56.469785+07	f	\N	UNVERIFIED_LEGACY
33	ord_1033	ord_pub_1796741872023_33_q4o9	34	36	Quang	Phan	buyer33@ticketflow.local	EXPIRED	UNPAID	MOMO	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-07 12:57:51.633623+07	2026-12-08 22:12:56.507067+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	2026-12-08 22:12:56.507067+07	f	\N	UNVERIFIED_LEGACY
68	ord_1068	ord_pub_1796741872066_68_lmcc	19	26	Lan	Dương	buyer68@ticketflow.local	EXPIRED	UNPAID	VNPAY	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-06 01:57:51.633623+07	2026-12-08 22:12:56.523015+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	2026-12-08 22:12:56.523015+07	f	\N	UNVERIFIED_LEGACY
75	ord_1075	ord_pub_1796741872074_75_rbx4	26	33	Thảo	Phan	buyer75@ticketflow.local	EXPIRED	UNPAID	STRIPE	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-05 18:57:51.633623+07	2026-12-08 22:12:56.526493+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	2026-12-08 22:12:56.526493+07	f	\N	UNVERIFIED_LEGACY
82	ord_1082	ord_pub_1796741872083_82_dz30	33	40	Chi	Dương	buyer82@ticketflow.local	EXPIRED	UNPAID	CREDIT_CARD	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:12:51.633623+07	2026-12-05 11:57:51.633623+07	2026-12-08 22:12:56.530351+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	2026-12-08 22:12:56.530351+07	f	\N	UNVERIFIED_LEGACY
86	ord_904516	ord_pub_1796742904516_z67yl9	1	3	\N	\N	\N	RESERVED	AWAITING_PAYMENT	\N	VND	4900.00	4900.00	0.00	0.00	0.00	4900.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:30:04.514+07	2026-12-08 22:15:04.516174+07	2026-12-08 22:15:04.516174+07	\N	\N	1fa15166e1374d1a8269585b6250f5f837a22bc1dccf7037c7d526d4272ea833	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
87	ord_954343	ord_pub_1796742954343_7d5a9g	1	3	\N	\N	\N	RESERVED	AWAITING_PAYMENT	\N	VND	9800.00	9800.00	0.00	0.00	0.00	9800.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:30:54.342+07	2026-12-08 22:15:54.343965+07	2026-12-08 22:15:54.343965+07	\N	\N	136b980e6709dd5641e29ff217586c6598b6ecc3088a0350374bfc5a4689f930	NONE	\N	\N	\N	\N	\N	\N	f	\N	UNVERIFIED_LEGACY
88	ord_996789	ord_pub_1796742996789_eqa4gh	1	3	John Attendee	\N	attendee@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	9800.00	9800.00	0.00	0.00	0.00	9800.00	0.00	\N	\N	\N	\N	\N	2026-12-08 22:31:36.787+07	2026-12-08 22:16:36.788349+07	2026-12-08 22:18:44.79065+07	\N	PI-88-1796743019225-3400	721ba87d0e3ae428d8bcf5069f36e218850df0f77a02d30b2e7b80b8c3b201b9	PENDING_RECONCILIATION	REF-IDEM-88-1796743124651-a7721639	\N	ord_996789	20261208221708	VNPAY	\N	t	\N	AUTHENTICATED_GATEWAY_WEBHOOK
\.


--
-- Data for Name: organizers; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.organizers (id, account_id, name, email, phone, website, description, currency, timezone, status, created_at, updated_at, deleted_at, avatar_url) FROM stdin;
1	1	Ticketflow Platform Org	admin@ticketflow.local	0901000001	https://ticketflow.local	Platform master management organizer profile.	VND	Asia/Ho_Chi_Minh	ACTIVE	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N
2	2	Global Events Producer	organizer@ticketflow.local	0908222099	https://ticketflow.local	Primary organizer profile for public events and meetups.	VND	Asia/Ho_Chi_Minh	ACTIVE	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N
\.


--
-- Data for Name: payment_transactions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.payment_transactions (id, order_id, transaction_reference, provider, provider_txn_ref, amount, currency, status, gateway_pay_date, bank_code, signature_verified, verification_source, raw_payload, created_at) FROM stdin;
2	88	PI-88-1796743019225-3400	VNPAY	ord_996789	9800.00	VND	SUCCESS	20261208221708	VNPAY	t	AUTHENTICATED_GATEWAY_WEBHOOK	\N	2026-12-08 22:17:08.692127+07
\.


--
-- Data for Name: payouts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.payouts (id, account_id, event_id, requested_amount, commission_rate, commission_amount, net_amount, bank_name, bank_account_number, bank_account_name, status, notes, reviewed_by, reviewed_at, disbursed_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: promo_codes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.promo_codes (id, event_id, code, discount_type, discount, discount_applies_to, applicable_ticket_ids, max_allowed_usages, order_usage_count, attendee_usage_count, expiry_date, created_at, updated_at, deleted_at) FROM stdin;
101	9	bootstrap10	PERCENTAGE	10.00	ORDER	\N	100	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
102	9	SAVE5	FIXED	5.00	ORDER	\N	100	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
1	1	SAVE20	PERCENTAGE	20.00	ORDER	\N	50	0	0	2027-12-09 06:00:00+07	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
2	2	JAZZ15	PERCENTAGE	15.00	ORDER	\N	40	0	0	2027-12-09 06:00:00+07	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
3	3	RUN10	PERCENTAGE	10.00	ORDER	\N	40	0	0	2027-12-09 06:00:00+07	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
4	4	REEL15	PERCENTAGE	15.00	ORDER	\N	40	0	0	2027-12-09 06:00:00+07	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
5	5	HELLO5	PERCENTAGE	5.00	ORDER	\N	100	0	0	2027-12-09 06:00:00+07	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
6	6	FLASH30	PERCENTAGE	30.00	ORDER	\N	20	0	0	2027-12-09 06:00:00+07	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
7	7	PITCH20	PERCENTAGE	20.00	ORDER	\N	40	0	0	2027-12-09 06:00:00+07	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
8	8	UX15	PERCENTAGE	15.00	ORDER	\N	40	0	0	2027-12-09 06:00:00+07	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
201	10	PROMO10	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
202	11	PROMO11	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
203	12	PROMO12	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
204	13	PROMO13	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
205	14	PROMO14	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
206	15	PROMO15	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
207	16	PROMO16	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
208	17	PROMO17	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
209	18	PROMO18	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
210	19	PROMO19	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
211	20	PROMO20	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
212	21	PROMO21	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
213	22	PROMO22	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
214	23	PROMO23	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
215	24	PROMO24	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
216	25	PROMO25	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
217	26	PROMO26	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
218	27	PROMO27	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
219	28	PROMO28	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
220	29	PROMO29	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
221	30	PROMO30	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
222	31	PROMO31	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
223	32	PROMO32	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
224	33	PROMO33	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
225	34	PROMO34	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
226	35	PROMO35	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
227	36	PROMO36	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
228	37	PROMO37	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
229	38	PROMO38	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
230	39	PROMO39	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
231	40	PROMO40	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
232	41	PROMO41	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
233	42	PROMO42	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
234	43	PROMO43	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
235	44	PROMO44	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
236	45	PROMO45	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
237	46	PROMO46	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
238	47	PROMO47	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
239	48	PROMO48	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
240	49	PROMO49	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
241	50	PROMO50	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
242	51	PROMO51	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
243	52	PROMO52	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
244	53	PROMO53	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
245	54	PROMO54	PERCENTAGE	15.00	ORDER	\N	50	0	0	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
\.


--
-- Data for Name: refund_requests; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.refund_requests (id, order_id, idempotency_key, provider, amount, status, provider_request_id, provider_response_id, provider_response_code, reason, created_at, updated_at, worker_lease_id, lease_expires_at, verified_by_querydr, transaction_type) FROM stdin;
2	88	REF-IDEM-88-1796743124651-a7721639	VNPAY	9800.00	PENDING_RECONCILIATION	REF-88-1796743124664	\N	99	Bận việc đột xuất không thể tham dự	2026-12-08 22:18:44.666294+07	2026-12-08 22:18:44.789304+07	\N	\N	f	\N
\.


--
-- Data for Name: reports; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.reports (id, reporter_id, reporter_name, reporter_email, reporter_role, target_type, target_id, target_title, reason, description, status, admin_notes, resolved_by, resolved_at, created_at, updated_at) FROM stdin;
1	3	John Attendee	attendee@ticketflow.local	ATTENDEE	EVENT	2	Saigon Jazz Night	MISLEADING	Kiểm tra lại thông tin giờ mở cửa chính thức trên banner sự kiện.	PENDING	\N	\N	\N	2026-12-08 15:57:51.633623+07	2026-12-08 21:57:51.633623+07
2	6	Dev Attendee	attendee@ticketflow.test	ATTENDEE	SYSTEM	\N	Cổng thanh toán VNPay	TECHNICAL	Xác nhận trạng thái giao dịch khi người dùng quay lại từ ngân hàng.	RESOLVED	\N	\N	\N	2026-12-06 21:57:51.633623+07	2026-12-08 21:57:51.633623+07
\.


--
-- Data for Name: seat_reservations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.seat_reservations (id, event_id, order_id, seat_key, status, expires_at, created_at) FROM stdin;
1	1	\N	A-1	RESERVED_VIP	\N	2026-12-08 21:57:51.633623+07
2	1	\N	A-2	RESERVED_VIP	\N	2026-12-08 21:57:51.633623+07
3	1	\N	B-1	RESERVED_VIP	\N	2026-12-08 21:57:51.633623+07
4	1	1	C-1	OCCUPIED	\N	2026-12-05 21:57:51.633623+07
5	1	1	C-2	OCCUPIED	\N	2026-12-05 21:57:51.633623+07
6	2	2	A-1	OCCUPIED	\N	2026-12-06 21:57:51.633623+07
\.


--
-- Data for Name: star_follows; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.star_follows (id, star_id, follower_key, user_id, created_at) FROM stdin;
1	1	user_3	3	2026-12-08 21:57:51.633623+07
2	2	user_3	3	2026-12-08 21:57:51.633623+07
3	7	user_3	3	2026-12-08 21:57:51.633623+07
4	1	user_6	6	2026-12-08 21:57:51.633623+07
\.


--
-- Data for Name: stars; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.stars (id, slug, name, role, role_type, verified, avatar, cover, genre, bio, location, quote, followers_count, highlights, gallery, top_tracks, stats, org_capacity, services, partners, contact_info, social_links, events, organizer_id, created_at, updated_at) FROM stdin;
1	son-tung-mtp-001	Sơn Tùng M-TP	Nghệ sĩ / Headliner	ARTIST	t	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/avatars/avatar_001.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_001.webp	Pop / R&B	Nghệ sĩ hàng đầu V-Pop với các sân khấu Sky Tour và lễ hội âm nhạc quy mô lớn.	TP. Hồ Chí Minh	Âm nhạc là cầu nối không giới hạn.	425000	["TicketFlow Featured 2026", "Pop / R&B"]	[{"url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_001.webp", "caption": "Sơn Tùng M-TP"}]	[]	{"shows_count": 15, "years_active": 6}	\N	["Live Concert", "Festival Headliner"]	["TicketFlow Official", "VNPay Partner"]	\N	{"website": "https://ticketflow.local"}	[{"id": 1, "date": "2026-12-22T09:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/001/cover.webp", "title": "Global Tech Summit 2026", "status": "LIVE", "location": "TP. Hồ Chí Minh", "starting_price": 4900}, {"id": 2, "date": "2026-12-29T12:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/002/cover.webp", "title": "Saigon Jazz Night", "status": "LIVE", "location": "Riverside Hall, Ho Chi Minh City", "starting_price": 3500}, {"id": 3, "date": "2027-01-05T06:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/003/cover.webp", "title": "Dalat Highland Marathon", "status": "LIVE", "location": "Xuan Huong Lake, Dalat", "starting_price": 3500}]	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07
2	chillies-band-002	Chillies	Ban nhạc Indie	BAND	t	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/avatars/avatar_002.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_002.webp	Indie Rock / Pop	Ban nhạc Indie nổi tiếng với các đêm nhạc live acoustic và concert sân vận động.	TP. Hồ Chí Minh	Sống trọn từng giai điệu trên sân khấu.	185000	["TicketFlow Featured 2026", "Indie Rock / Pop"]	[{"url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_002.webp", "caption": "Chillies"}]	[]	{"shows_count": 18, "years_active": 7}	\N	["Live Concert", "Festival Headliner"]	["TicketFlow Official", "VNPay Partner"]	\N	{"website": "https://ticketflow.local"}	[{"id": 1, "date": "2026-12-22T09:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/001/cover.webp", "title": "Global Tech Summit 2026", "status": "LIVE", "location": "TP. Hồ Chí Minh", "starting_price": 4900}, {"id": 2, "date": "2026-12-29T12:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/002/cover.webp", "title": "Saigon Jazz Night", "status": "LIVE", "location": "Riverside Hall, Ho Chi Minh City", "starting_price": 3500}, {"id": 3, "date": "2027-01-05T06:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/003/cover.webp", "title": "Dalat Highland Marathon", "status": "LIVE", "location": "Xuan Huong Lake, Dalat", "starting_price": 3500}]	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07
3	hoang-thuy-linh-003	Hoàng Thùy Linh	Nghệ sĩ biểu diễn	ARTIST	t	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/avatars/avatar_003.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_003.webp	Folk Pop / Electropop	Kết hợp tinh hoa dân gian đương đại cùng trình diễn thị giác mãn nhãn.	Hà Nội	Dân gian hòa nhịp cùng hơi thở thời đại.	310000	["TicketFlow Featured 2026", "Folk Pop / Electropop"]	[{"url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_003.webp", "caption": "Hoàng Thùy Linh"}]	[]	{"shows_count": 21, "years_active": 8}	\N	["Live Concert", "Festival Headliner"]	["TicketFlow Official", "VNPay Partner"]	\N	{"website": "https://ticketflow.local"}	[{"id": 1, "date": "2026-12-22T09:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/001/cover.webp", "title": "Global Tech Summit 2026", "status": "LIVE", "location": "TP. Hồ Chí Minh", "starting_price": 4900}, {"id": 2, "date": "2026-12-29T12:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/002/cover.webp", "title": "Saigon Jazz Night", "status": "LIVE", "location": "Riverside Hall, Ho Chi Minh City", "starting_price": 3500}, {"id": 3, "date": "2027-01-05T06:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/003/cover.webp", "title": "Dalat Highland Marathon", "status": "LIVE", "location": "Xuan Huong Lake, Dalat", "starting_price": 3500}]	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07
4	ca-hoi-hoang-004	Cá Hồi Hoang	Ban nhạc Alternative	BAND	t	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/avatars/avatar_004.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_004.webp	Alternative Rock	Dấu ấn rock độc đáo qua nhiều mùa tour diễn cháy vé toàn quốc.	Đà Lạt / TP.HCM	Mỗi đêm diễn là một hành trình mới.	142000	["TicketFlow Featured 2026", "Alternative Rock"]	[{"url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_004.webp", "caption": "Cá Hồi Hoang"}]	[]	{"shows_count": 24, "years_active": 9}	\N	["Live Concert", "Festival Headliner"]	["TicketFlow Official", "VNPay Partner"]	\N	{"website": "https://ticketflow.local"}	[{"id": 1, "date": "2026-12-22T09:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/001/cover.webp", "title": "Global Tech Summit 2026", "status": "LIVE", "location": "TP. Hồ Chí Minh", "starting_price": 4900}, {"id": 2, "date": "2026-12-29T12:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/002/cover.webp", "title": "Saigon Jazz Night", "status": "LIVE", "location": "Riverside Hall, Ho Chi Minh City", "starting_price": 3500}, {"id": 3, "date": "2027-01-05T06:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/003/cover.webp", "title": "Dalat Highland Marathon", "status": "LIVE", "location": "Xuan Huong Lake, Dalat", "starting_price": 3500}]	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07
5	den-vau-005	Đen Vâu	Nghệ sĩ Rap / Hip-hop	ARTIST	t	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/avatars/avatar_005.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_005.webp	Rap / Hip-Hop	Chủ nhân loạt liveshow Show Của Đen ghi dấu với khán giả nhiều thế hệ.	Hà Nội	Mang âm nhạc đi khắp muôn nơi.	512000	["TicketFlow Featured 2026", "Rap / Hip-Hop"]	[{"url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_005.webp", "caption": "Đen Vâu"}]	[]	{"shows_count": 27, "years_active": 10}	\N	["Live Concert", "Festival Headliner"]	["TicketFlow Official", "VNPay Partner"]	\N	{"website": "https://ticketflow.local"}	[{"id": 1, "date": "2026-12-22T09:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/001/cover.webp", "title": "Global Tech Summit 2026", "status": "LIVE", "location": "TP. Hồ Chí Minh", "starting_price": 4900}, {"id": 2, "date": "2026-12-29T12:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/002/cover.webp", "title": "Saigon Jazz Night", "status": "LIVE", "location": "Riverside Hall, Ho Chi Minh City", "starting_price": 3500}, {"id": 3, "date": "2027-01-05T06:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/003/cover.webp", "title": "Dalat Highland Marathon", "status": "LIVE", "location": "Xuan Huong Lake, Dalat", "starting_price": 3500}]	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07
6	touliver-spacespeakers-006	Touliver & SpaceSpeakers	Producer / Collective	BAND	t	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/avatars/avatar_006.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_006.webp	EDM / Hip-Hop	Tổ đội sản xuất âm nhạc điện tử và đại nhạc hội hàng đầu Việt Nam.	TP. Hồ Chí Minh	Định hình chuẩn mực sân khấu điện tử mới.	268000	["TicketFlow Featured 2026", "EDM / Hip-Hop"]	[{"url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_006.webp", "caption": "Touliver & SpaceSpeakers"}]	[]	{"shows_count": 30, "years_active": 11}	\N	["Live Concert", "Festival Headliner"]	["TicketFlow Official", "VNPay Partner"]	\N	{"website": "https://ticketflow.local"}	[{"id": 1, "date": "2026-12-22T09:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/001/cover.webp", "title": "Global Tech Summit 2026", "status": "LIVE", "location": "TP. Hồ Chí Minh", "starting_price": 4900}, {"id": 2, "date": "2026-12-29T12:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/002/cover.webp", "title": "Saigon Jazz Night", "status": "LIVE", "location": "Riverside Hall, Ho Chi Minh City", "starting_price": 3500}, {"id": 3, "date": "2027-01-05T06:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/003/cover.webp", "title": "Dalat Highland Marathon", "status": "LIVE", "location": "Xuan Huong Lake, Dalat", "starting_price": 3500}]	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07
7	global-events-producer-007	Global Events Producer	Đơn vị tổ chức chính thức	ORGANIZER	t	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/avatars/avatar_007.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_007.webp	Concert / Tech Summit	Ban tổ chức chính thức các đại nhạc hội, hội nghị công nghệ và sự kiện thể thao trên TicketFlow.	TP. Hồ Chí Minh	Kiến tạo trải nghiệm sự kiện an toàn và đẳng cấp.	96400	["TicketFlow Featured 2026", "Concert / Tech Summit"]	[{"url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_007.webp", "caption": "Global Events Producer"}]	[]	{"shows_count": 33, "years_active": 12}	{"cities": 12, "max_capacity": "25,000+ khán giả"}	["Sản xuất sân khấu", "Quản lý ticketing"]	["TicketFlow Official", "VNPay Partner"]	{"email": "organizer@ticketflow.local", "hotline": "0908222099"}	{"website": "https://ticketflow.local"}	[{"id": 1, "date": "2026-12-22T09:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/001/cover.webp", "title": "Global Tech Summit 2026", "status": "LIVE", "location": "TP. Hồ Chí Minh", "starting_price": 4900}, {"id": 2, "date": "2026-12-29T12:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/002/cover.webp", "title": "Saigon Jazz Night", "status": "LIVE", "location": "Riverside Hall, Ho Chi Minh City", "starting_price": 3500}, {"id": 3, "date": "2027-01-05T06:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/003/cover.webp", "title": "Dalat Highland Marathon", "status": "LIVE", "location": "Xuan Huong Lake, Dalat", "starting_price": 3500}]	2	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07
8	ticketflow-platform-org-008	Ticketflow Platform Org	Đối tác tổ chức sàn	ORGANIZER	t	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/avatars/avatar_008.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_008.webp	Festival & Community	Đơn vị vận hành và bảo trợ các sự kiện cộng đồng chính thức của nền tảng TicketFlow.	Hà Nội & TP.HCM	Minh bạch, an toàn và kết nối triệu khán giả.	64200	["TicketFlow Featured 2026", "Festival & Community"]	[{"url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_008.webp", "caption": "Ticketflow Platform Org"}]	[]	{"shows_count": 36, "years_active": 13}	{"cities": 12, "max_capacity": "25,000+ khán giả"}	["Sản xuất sân khấu", "Quản lý ticketing"]	["TicketFlow Official", "VNPay Partner"]	{"email": "organizer@ticketflow.local", "hotline": "0908222099"}	{"website": "https://ticketflow.local"}	[{"id": 1, "date": "2026-12-22T09:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/001/cover.webp", "title": "Global Tech Summit 2026", "status": "LIVE", "location": "TP. Hồ Chí Minh", "starting_price": 4900}, {"id": 2, "date": "2026-12-29T12:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/002/cover.webp", "title": "Saigon Jazz Night", "status": "LIVE", "location": "Riverside Hall, Ho Chi Minh City", "starting_price": 3500}, {"id": 3, "date": "2027-01-05T06:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/003/cover.webp", "title": "Dalat Highland Marathon", "status": "LIVE", "location": "Xuan Huong Lake, Dalat", "starting_price": 3500}]	1	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07
\.


--
-- Data for Name: ticket_tiers; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.ticket_tiers (id, event_id, title, description, price, type, initial_quantity, remaining_quantity, min_per_order, max_per_order, is_hidden, hide_when_sold_out, show_quantity_remaining, sort_order, sale_start_date, sale_end_date, created_at, updated_at, deleted_at) FROM stdin;
101	9	Free Ticket	Free Ticket Pass	0.00	FREE	50	50	1	2	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
102	9	General Admission	General Admission Tier	25.00	PAID	300	300	1	10	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
103	9	VIP Pass	VIP Full Access Pass	99.00	PAID	150	150	1	5	f	f	f	3	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
2	1	Free Community Pass	Official ticket for free community pass	0.00	FREE	5000	5000	1	2	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
3	2	Floor Seat	Official ticket for floor seat	3500.00	PAID	80	80	1	6	f	f	f	3	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
4	2	Balcony	Official ticket for balcony	7500.00	PAID	40	40	1	4	f	f	f	4	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
5	3	10K Bib	Official ticket for 10k bib	2000.00	PAID	200	200	1	4	f	f	f	5	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
6	3	Half Marathon	Official ticket for half marathon	4500.00	PAID	120	120	1	2	f	f	f	6	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
7	4	Single Screening	Official ticket for single screening	1200.00	PAID	90	90	1	4	f	f	f	7	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
8	4	Weekend Pass	Official ticket for weekend pass	2800.00	PAID	60	60	1	4	f	f	f	8	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
10	5	Coffee Supporter	Official ticket for coffee supporter	1000.00	DONATION	40	40	1	3	f	f	f	10	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
12	6	Mezzanine	Official ticket for mezzanine	12000.00	PAID	16	16	1	2	f	f	f	12	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
13	7	Audience	Official ticket for audience	0.00	FREE	100	100	1	2	f	f	f	13	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
14	7	Founder Badge	Official ticket for founder badge	2500.00	PAID	24	24	1	2	f	f	f	14	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
15	8	Studio Seat	Official ticket for studio seat	8900.00	PAID	28	28	1	2	f	f	f	15	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
16	8	Student Seat	Official ticket for student seat	4500.00	PAID	12	12	1	1	f	f	f	16	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
202	10	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	600000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
203	10	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	f	f	3	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
204	11	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	300000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
205	11	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	700000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
206	12	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	350000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
207	12	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	800000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
208	12	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	f	f	3	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
209	13	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	400000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
210	13	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	900000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
211	14	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	450000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
212	14	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	1000000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
213	14	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	f	f	3	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
214	15	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	250000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
215	15	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	600000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
216	16	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	300000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
217	16	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	700000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
218	16	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	f	f	3	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
219	17	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	350000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
220	17	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	800000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
221	18	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	400000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
222	18	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	900000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
223	18	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	f	f	3	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
224	19	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	450000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
11	6	Dance Floor	Official ticket for dance floor	5500.00	PAID	30	11	1	4	f	f	f	11	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
9	5	Community Seat	Official ticket for community seat	0.00	FREE	80	80	1	2	f	f	f	9	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
1	1	General Admission	Official ticket for general admission	4900.00	PAID	10000	9995	1	5	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 22:16:36.788349+07	\N
225	19	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	1000000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
226	20	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	250000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
227	20	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	600000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
228	20	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	f	f	3	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
229	21	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	300000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
230	21	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	700000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
231	22	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	350000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
232	22	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	800000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
233	22	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	f	f	3	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
234	23	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	400000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
235	23	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	900000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
236	24	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	450000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
237	24	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	1000000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
238	24	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	f	f	3	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
239	25	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	250000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
240	25	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	600000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
241	26	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	300000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
242	26	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	700000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
243	26	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	f	f	3	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
244	27	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	350000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
245	27	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	800000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
246	28	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	400000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
247	28	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	900000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
248	28	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	f	f	3	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
249	29	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	450000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
250	29	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	1000000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
251	30	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	250000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
252	30	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	600000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
253	30	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	f	f	3	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
254	31	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	300000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
255	31	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	700000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
256	32	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	350000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
257	32	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	800000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
258	32	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	f	f	3	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
259	33	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	400000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
260	33	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	900000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
261	34	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	450000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
262	34	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	1000000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
263	34	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	f	f	3	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
264	35	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	250000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
265	35	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	600000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
266	36	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	300000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
267	36	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	700000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
268	36	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	f	f	3	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
269	37	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	350000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
270	37	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	800000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
271	38	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	400000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
272	38	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	900000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
273	38	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	f	f	3	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
274	39	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	450000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
275	39	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	1000000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
276	40	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	250000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
277	40	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	600000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
278	40	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	f	f	3	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
279	41	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	300000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
280	41	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	700000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
281	42	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	350000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
282	42	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	800000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
283	42	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	f	f	3	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
284	43	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	400000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
285	43	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	900000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
286	44	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	450000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
287	44	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	1000000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
288	44	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	f	f	3	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
289	45	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	250000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
290	45	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	600000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
291	46	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	300000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
292	46	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	700000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
293	46	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	f	f	3	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
294	47	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	350000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
295	47	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	800000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
296	48	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	400000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
297	48	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	900000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
298	48	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	f	f	3	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
299	49	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	450000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
300	49	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	1000000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
301	50	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	250000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
302	50	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	600000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
303	50	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	f	f	3	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
304	51	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	300000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
305	51	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	700000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
306	52	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	350000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
307	52	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	800000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
308	52	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	f	f	3	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
309	53	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	400000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
310	53	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	900000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
311	54	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	450000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
312	54	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	1000000.00	PAID	50	50	1	4	f	f	f	2	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
313	54	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	f	f	3	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
201	10	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	250000.00	PAID	100	100	1	6	f	f	f	1	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, email, password, first_name, last_name, role, account_id, timezone, locale, email_verified_at, pending_email, remember_token, created_at, updated_at, deleted_at, phone, is_suspended, avatar_url, description) FROM stdin;
1	admin@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Super	Admin	ADMIN	1	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
2	organizer@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Demo	Organizer	ORGANIZER	2	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
3	attendee@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	John	Attendee	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
4	admin@ticketflow.test	$2a$10$nbEv2afbvZY68X82wD0tCOJzYjykialdunM9K90vTnH4wZE79sIli	Dev	Admin	ADMIN	1	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
5	organizer@ticketflow.test	$2a$10$nbEv2afbvZY68X82wD0tCOJzYjykialdunM9K90vTnH4wZE79sIli	Dev	Organizer	ORGANIZER	2	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
6	attendee@ticketflow.test	$2a$10$nbEv2afbvZY68X82wD0tCOJzYjykialdunM9K90vTnH4wZE79sIli	Dev	Attendee	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
7	scanner@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Gate	Staff	ATTENDEE	2	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
8	user8@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Lan	Bùi	ORGANIZER	2	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
9	user9@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Mai	Đỗ	ORGANIZER	2	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
10	user10@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Nam	Hồ	ORGANIZER	2	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
11	user11@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Oanh	Ngô	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
12	user12@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Phúc	Dương	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
13	user13@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Quang	Lý	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
14	user14@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Sơn	Nguyễn	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
15	user15@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Thảo	Trần	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
16	user16@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Uyên	Lê	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
17	user17@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Việt	Phạm	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
18	user18@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Xuân	Hoàng	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
19	user19@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Yến	Phan	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
20	user20@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	An	Vũ	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
21	user21@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Bình	Đặng	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
22	user22@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Chi	Bùi	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
23	user23@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Dũng	Đỗ	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
24	user24@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Em	Hồ	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
25	user25@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Giang	Ngô	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
26	user26@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Huy	Dương	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
27	user27@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Khoa	Lý	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
28	user28@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Lan	Nguyễn	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
29	user29@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Mai	Trần	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
30	user30@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Nam	Lê	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
31	user31@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Oanh	Phạm	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
32	user32@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Phúc	Hoàng	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
33	user33@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Quang	Phan	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
34	user34@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Sơn	Vũ	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
35	user35@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Thảo	Đặng	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
36	user36@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Uyên	Bùi	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
37	user37@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Việt	Đỗ	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
38	user38@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Xuân	Hồ	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
39	user39@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Yến	Ngô	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
40	user40@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	An	Dương	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
41	user41@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Bình	Lý	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
42	user42@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Chi	Nguyễn	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
43	user43@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Dũng	Trần	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
44	user44@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Em	Lê	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
45	user45@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Giang	Phạm	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
46	user46@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Huy	Hoàng	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
47	user47@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Khoa	Phan	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
48	user48@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Lan	Vũ	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
49	user49@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Mai	Đặng	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
50	user50@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Nam	Bùi	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
51	user51@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Oanh	Đỗ	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
52	user52@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Phúc	Hồ	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
53	user53@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Quang	Ngô	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
54	user54@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Sơn	Dương	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
55	user55@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Thảo	Lý	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
56	user56@ticketflow.local	$2a$10$Ftf2LloYPT5tzCvZbhR93.ngqzH.rl/dUobZOifT3wbV1snpgHpN.	Uyên	Nguyễn	ATTENDEE	3	UTC	vi	2026-12-08 21:57:51.633623+07	\N	\N	2026-12-08 21:57:51.633623+07	2026-12-08 21:57:51.633623+07	\N	\N	f	\N	\N
\.


--
-- Name: account_users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.account_users_id_seq', 56, true);


--
-- Name: accounts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.accounts_id_seq', 3, true);


--
-- Name: announcements_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.announcements_id_seq', 2, true);


--
-- Name: attendees_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.attendees_id_seq', 172, true);


--
-- Name: audit_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.audit_logs_id_seq', 1, true);


--
-- Name: escrow_deficit_ledger_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.escrow_deficit_ledger_id_seq', 1, false);


--
-- Name: event_favorites_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.event_favorites_id_seq', 1, false);


--
-- Name: event_media_assets_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.event_media_assets_id_seq', 1, false);


--
-- Name: event_settings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.event_settings_id_seq', 54, true);


--
-- Name: events_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.events_id_seq', 54, true);


--
-- Name: migrations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.migrations_id_seq', 33, true);


--
-- Name: news_posts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.news_posts_id_seq', 12, true);


--
-- Name: notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.notifications_id_seq', 4, true);


--
-- Name: order_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.order_items_id_seq', 88, true);


--
-- Name: orders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.orders_id_seq', 88, true);


--
-- Name: organizers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.organizers_id_seq', 2, true);


--
-- Name: payment_transactions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.payment_transactions_id_seq', 2, true);


--
-- Name: payouts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.payouts_id_seq', 1, true);


--
-- Name: promo_codes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.promo_codes_id_seq', 245, true);


--
-- Name: refund_requests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.refund_requests_id_seq', 2, true);


--
-- Name: reports_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.reports_id_seq', 2, true);


--
-- Name: seat_reservations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.seat_reservations_id_seq', 6, true);


--
-- Name: star_follows_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.star_follows_id_seq', 4, true);


--
-- Name: stars_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.stars_id_seq', 8, true);


--
-- Name: ticket_tiers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.ticket_tiers_id_seq', 313, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_id_seq', 56, true);


--
-- Name: account_users account_users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.account_users
    ADD CONSTRAINT account_users_pkey PRIMARY KEY (id);


--
-- Name: accounts accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounts
    ADD CONSTRAINT accounts_pkey PRIMARY KEY (id);


--
-- Name: accounts accounts_short_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounts
    ADD CONSTRAINT accounts_short_id_key UNIQUE (short_id);


--
-- Name: announcements announcements_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.announcements
    ADD CONSTRAINT announcements_pkey PRIMARY KEY (id);


--
-- Name: attendees attendees_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.attendees
    ADD CONSTRAINT attendees_pkey PRIMARY KEY (id);


--
-- Name: attendees attendees_public_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.attendees
    ADD CONSTRAINT attendees_public_id_key UNIQUE (public_id);


--
-- Name: attendees attendees_short_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.attendees
    ADD CONSTRAINT attendees_short_id_key UNIQUE (short_id);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: escrow_accounts escrow_accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.escrow_accounts
    ADD CONSTRAINT escrow_accounts_pkey PRIMARY KEY (event_id);


--
-- Name: escrow_deficit_ledger escrow_deficit_ledger_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.escrow_deficit_ledger
    ADD CONSTRAINT escrow_deficit_ledger_pkey PRIMARY KEY (id);


--
-- Name: event_favorites event_favorites_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_favorites
    ADD CONSTRAINT event_favorites_pkey PRIMARY KEY (id);


--
-- Name: event_media_assets event_media_assets_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_media_assets
    ADD CONSTRAINT event_media_assets_pkey PRIMARY KEY (id);


--
-- Name: event_media_assets event_media_assets_storage_path_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_media_assets
    ADD CONSTRAINT event_media_assets_storage_path_key UNIQUE (storage_path);


--
-- Name: event_settings event_settings_event_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_settings
    ADD CONSTRAINT event_settings_event_id_key UNIQUE (event_id);


--
-- Name: event_settings event_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_settings
    ADD CONSTRAINT event_settings_pkey PRIMARY KEY (id);


--
-- Name: events events_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_pkey PRIMARY KEY (id);


--
-- Name: events events_short_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_short_id_key UNIQUE (short_id);


--
-- Name: migrations migrations_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.migrations
    ADD CONSTRAINT migrations_name_key UNIQUE (name);


--
-- Name: migrations migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.migrations
    ADD CONSTRAINT migrations_pkey PRIMARY KEY (id);


--
-- Name: news_posts news_posts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.news_posts
    ADD CONSTRAINT news_posts_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (id);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: orders orders_public_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_public_id_key UNIQUE (public_id);


--
-- Name: orders orders_short_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_short_id_key UNIQUE (short_id);


--
-- Name: organizers organizers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organizers
    ADD CONSTRAINT organizers_pkey PRIMARY KEY (id);


--
-- Name: payment_transactions payment_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_transactions
    ADD CONSTRAINT payment_transactions_pkey PRIMARY KEY (id);


--
-- Name: payment_transactions payment_transactions_transaction_reference_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_transactions
    ADD CONSTRAINT payment_transactions_transaction_reference_key UNIQUE (transaction_reference);


--
-- Name: payouts payouts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payouts
    ADD CONSTRAINT payouts_pkey PRIMARY KEY (id);


--
-- Name: promo_codes promo_codes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.promo_codes
    ADD CONSTRAINT promo_codes_pkey PRIMARY KEY (id);


--
-- Name: refund_requests refund_requests_idempotency_key_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.refund_requests
    ADD CONSTRAINT refund_requests_idempotency_key_key UNIQUE (idempotency_key);


--
-- Name: refund_requests refund_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.refund_requests
    ADD CONSTRAINT refund_requests_pkey PRIMARY KEY (id);


--
-- Name: reports reports_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reports
    ADD CONSTRAINT reports_pkey PRIMARY KEY (id);


--
-- Name: seat_reservations seat_reservations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.seat_reservations
    ADD CONSTRAINT seat_reservations_pkey PRIMARY KEY (id);


--
-- Name: star_follows star_follows_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.star_follows
    ADD CONSTRAINT star_follows_pkey PRIMARY KEY (id);


--
-- Name: stars stars_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stars
    ADD CONSTRAINT stars_pkey PRIMARY KEY (id);


--
-- Name: stars stars_slug_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stars
    ADD CONSTRAINT stars_slug_key UNIQUE (slug);


--
-- Name: ticket_tiers ticket_tiers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_tiers
    ADD CONSTRAINT ticket_tiers_pkey PRIMARY KEY (id);


--
-- Name: account_users uq_account_users_account_user_role; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.account_users
    ADD CONSTRAINT uq_account_users_account_user_role UNIQUE (account_id, user_id, role);


--
-- Name: seat_reservations uq_event_seat; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.seat_reservations
    ADD CONSTRAINT uq_event_seat UNIQUE (event_id, seat_key);


--
-- Name: promo_codes uq_promo_codes_event_id_code; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.promo_codes
    ADD CONSTRAINT uq_promo_codes_event_id_code UNIQUE (event_id, code);


--
-- Name: star_follows uq_star_follows_star_follower; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.star_follows
    ADD CONSTRAINT uq_star_follows_star_follower UNIQUE (star_id, follower_key);


--
-- Name: event_favorites uq_user_event_favorite; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_favorites
    ADD CONSTRAINT uq_user_event_favorite UNIQUE (user_id, event_id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: idx_account_users_account_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_account_users_account_id ON public.account_users USING btree (account_id);


--
-- Name: idx_account_users_role; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_account_users_role ON public.account_users USING btree (role);


--
-- Name: idx_account_users_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_account_users_user_id ON public.account_users USING btree (user_id);


--
-- Name: idx_accounts_email; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_accounts_email ON public.accounts USING btree (email);


--
-- Name: idx_accounts_is_suspended; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_accounts_is_suspended ON public.accounts USING btree (is_suspended);


--
-- Name: idx_accounts_short_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_accounts_short_id ON public.accounts USING btree (short_id);


--
-- Name: idx_announcements_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_announcements_created_at ON public.announcements USING btree (created_at DESC);


--
-- Name: idx_announcements_created_by; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_announcements_created_by ON public.announcements USING btree (created_by);


--
-- Name: idx_announcements_target_role; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_announcements_target_role ON public.announcements USING btree (target_role);


--
-- Name: idx_announcements_type; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_announcements_type ON public.announcements USING btree (type);


--
-- Name: idx_attendees_barcode; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_attendees_barcode ON public.attendees USING btree (barcode) WHERE (barcode IS NOT NULL);


--
-- Name: idx_attendees_email; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_attendees_email ON public.attendees USING btree (email);


--
-- Name: idx_attendees_event_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_attendees_event_active ON public.attendees USING btree (event_id, status) WHERE ((status)::text = 'ACTIVE'::text);


--
-- Name: idx_attendees_event_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_attendees_event_id ON public.attendees USING btree (event_id);


--
-- Name: idx_attendees_order_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_attendees_order_id ON public.attendees USING btree (order_id);


--
-- Name: idx_attendees_previous_barcode; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_attendees_previous_barcode ON public.attendees USING btree (previous_barcode);


--
-- Name: idx_attendees_public_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_attendees_public_id ON public.attendees USING btree (public_id);


--
-- Name: idx_attendees_short_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_attendees_short_id ON public.attendees USING btree (short_id);


--
-- Name: idx_attendees_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_attendees_status ON public.attendees USING btree (status);


--
-- Name: idx_attendees_status_event; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_attendees_status_event ON public.attendees USING btree (event_id, status);


--
-- Name: idx_attendees_ticket_tier_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_attendees_ticket_tier_id ON public.attendees USING btree (ticket_tier_id);


--
-- Name: idx_audit_logs_actor; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_audit_logs_actor ON public.audit_logs USING btree (actor_id, created_at DESC);


--
-- Name: idx_audit_logs_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_audit_logs_created_at ON public.audit_logs USING btree (created_at DESC);


--
-- Name: idx_audit_logs_target; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_audit_logs_target ON public.audit_logs USING btree (target_type, target_id);


--
-- Name: idx_escrow_accounts_payout_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_escrow_accounts_payout_status ON public.escrow_accounts USING btree (payout_status);


--
-- Name: idx_escrow_deficit_ledger_event_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_escrow_deficit_ledger_event_id ON public.escrow_deficit_ledger USING btree (event_id);


--
-- Name: idx_escrow_deficit_ledger_order_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_escrow_deficit_ledger_order_id ON public.escrow_deficit_ledger USING btree (order_id);


--
-- Name: idx_escrow_holding; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_escrow_holding ON public.escrow_accounts USING btree (current_balance) WHERE ((payout_status)::text = 'HOLDING'::text);


--
-- Name: idx_event_favorites_event_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_event_favorites_event_id ON public.event_favorites USING btree (event_id);


--
-- Name: idx_event_favorites_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_event_favorites_user_id ON public.event_favorites USING btree (user_id);


--
-- Name: idx_event_media_assets_account_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_event_media_assets_account_id ON public.event_media_assets USING btree (account_id);


--
-- Name: idx_event_media_assets_event_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_event_media_assets_event_id ON public.event_media_assets USING btree (event_id);


--
-- Name: idx_event_media_assets_storage_path; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_event_media_assets_storage_path ON public.event_media_assets USING btree (storage_path);


--
-- Name: idx_event_settings_event_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_event_settings_event_id ON public.event_settings USING btree (event_id);


--
-- Name: idx_events_account_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_events_account_id ON public.events USING btree (account_id);


--
-- Name: idx_events_account_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_events_account_status ON public.events USING btree (account_id, status) WHERE (deleted_at IS NULL);


--
-- Name: idx_events_organizer_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_events_organizer_id ON public.events USING btree (organizer_id);


--
-- Name: idx_events_paused; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_events_paused ON public.events USING btree (status) WHERE ((status)::text = 'PAUSED'::text);


--
-- Name: idx_events_province_code; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_events_province_code ON public.events USING btree (province_code);


--
-- Name: idx_events_short_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_events_short_id ON public.events USING btree (short_id);


--
-- Name: idx_events_slug; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_events_slug ON public.events USING btree (slug);


--
-- Name: idx_events_start_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_events_start_date ON public.events USING btree (start_date);


--
-- Name: idx_events_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_events_status ON public.events USING btree (status);


--
-- Name: idx_events_status_start; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_events_status_start ON public.events USING btree (status, start_date);


--
-- Name: idx_events_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_events_user_id ON public.events USING btree (user_id);


--
-- Name: idx_news_posts_author_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_news_posts_author_id ON public.news_posts USING btree (author_id);


--
-- Name: idx_news_posts_author_pinned; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_news_posts_author_pinned ON public.news_posts USING btree (author_id, is_pinned DESC, created_at DESC);


--
-- Name: idx_news_posts_category; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_news_posts_category ON public.news_posts USING btree (category);


--
-- Name: idx_news_posts_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_news_posts_created_at ON public.news_posts USING btree (created_at DESC);


--
-- Name: idx_news_posts_event_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_news_posts_event_id ON public.news_posts USING btree (event_id);


--
-- Name: idx_news_posts_is_pinned; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_news_posts_is_pinned ON public.news_posts USING btree (is_pinned);


--
-- Name: idx_notifications_event_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notifications_event_id ON public.notifications USING btree (event_id);


--
-- Name: idx_notifications_is_read; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notifications_is_read ON public.notifications USING btree (is_read);


--
-- Name: idx_notifications_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notifications_user_id ON public.notifications USING btree (user_id);


--
-- Name: idx_order_items_order_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_order_items_order_id ON public.order_items USING btree (order_id);


--
-- Name: idx_order_items_ticket_tier_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_order_items_ticket_tier_id ON public.order_items USING btree (ticket_tier_id);


--
-- Name: idx_orders_email; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_email ON public.orders USING btree (email);


--
-- Name: idx_orders_event_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_event_id ON public.orders USING btree (event_id);


--
-- Name: idx_orders_expiry; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_expiry ON public.orders USING btree (reserved_until) WHERE ((status)::text = ANY ((ARRAY['RESERVED'::character varying, 'PENDING_PAYMENT'::character varying])::text[]));


--
-- Name: idx_orders_inventory_released_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_inventory_released_at ON public.orders USING btree (inventory_released_at);


--
-- Name: idx_orders_payment_transaction_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_payment_transaction_id ON public.orders USING btree (payment_transaction_id);


--
-- Name: idx_orders_promo_code_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_promo_code_id ON public.orders USING btree (promo_code_id);


--
-- Name: idx_orders_provider_ref_verified; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_provider_ref_verified ON public.orders USING btree (provider_ref_verified);


--
-- Name: idx_orders_provider_txn_ref; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_provider_txn_ref ON public.orders USING btree (provider_txn_ref);


--
-- Name: idx_orders_public_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_public_id ON public.orders USING btree (public_id);


--
-- Name: idx_orders_reserved_until; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_reserved_until ON public.orders USING btree (reserved_until);


--
-- Name: idx_orders_session_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_session_id ON public.orders USING btree (session_id);


--
-- Name: idx_orders_session_secret_hash; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_session_secret_hash ON public.orders USING btree (session_secret_hash);


--
-- Name: idx_orders_short_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_short_id ON public.orders USING btree (short_id);


--
-- Name: idx_orders_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_status ON public.orders USING btree (status);


--
-- Name: idx_orders_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_user_id ON public.orders USING btree (user_id);


--
-- Name: idx_orders_user_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_user_status ON public.orders USING btree (user_id, status) WHERE (deleted_at IS NULL);


--
-- Name: idx_orders_verification_source; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_orders_verification_source ON public.orders USING btree (verification_source);


--
-- Name: idx_organizers_account_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_organizers_account_id ON public.organizers USING btree (account_id);


--
-- Name: idx_payment_transactions_order_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_payment_transactions_order_id ON public.payment_transactions USING btree (order_id);


--
-- Name: idx_payment_transactions_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_payment_transactions_status ON public.payment_transactions USING btree (status);


--
-- Name: idx_payouts_account_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_payouts_account_id ON public.payouts USING btree (account_id);


--
-- Name: idx_payouts_event_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_payouts_event_id ON public.payouts USING btree (event_id);


--
-- Name: idx_payouts_reviewed_by; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_payouts_reviewed_by ON public.payouts USING btree (reviewed_by);


--
-- Name: idx_payouts_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_payouts_status ON public.payouts USING btree (status);


--
-- Name: idx_promo_codes_code; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_promo_codes_code ON public.promo_codes USING btree (code);


--
-- Name: idx_promo_codes_event_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_promo_codes_event_id ON public.promo_codes USING btree (event_id);


--
-- Name: idx_refund_requests_lease; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_refund_requests_lease ON public.refund_requests USING btree (status, lease_expires_at);


--
-- Name: idx_refund_requests_order_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_refund_requests_order_id ON public.refund_requests USING btree (order_id);


--
-- Name: idx_refund_requests_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_refund_requests_status ON public.refund_requests USING btree (status);


--
-- Name: idx_refund_requests_verified_querydr; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_refund_requests_verified_querydr ON public.refund_requests USING btree (verified_by_querydr);


--
-- Name: idx_reports_pending; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reports_pending ON public.reports USING btree (created_at DESC) WHERE ((status)::text = 'PENDING'::text);


--
-- Name: idx_reports_reporter; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reports_reporter ON public.reports USING btree (reporter_id);


--
-- Name: idx_reports_resolved_by; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reports_resolved_by ON public.reports USING btree (resolved_by);


--
-- Name: idx_reports_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reports_status ON public.reports USING btree (status);


--
-- Name: idx_reports_target; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reports_target ON public.reports USING btree (target_type, target_id);


--
-- Name: idx_seat_reservations_event_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_seat_reservations_event_id ON public.seat_reservations USING btree (event_id);


--
-- Name: idx_seat_reservations_order_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_seat_reservations_order_id ON public.seat_reservations USING btree (order_id);


--
-- Name: idx_star_follows_star_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_star_follows_star_id ON public.star_follows USING btree (star_id);


--
-- Name: idx_star_follows_user_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_star_follows_user_id ON public.star_follows USING btree (user_id);


--
-- Name: idx_stars_followers_desc; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_stars_followers_desc ON public.stars USING btree (followers_count DESC);


--
-- Name: idx_stars_organizer_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_stars_organizer_id ON public.stars USING btree (organizer_id);


--
-- Name: idx_stars_role_type; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_stars_role_type ON public.stars USING btree (role_type);


--
-- Name: idx_stars_slug; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_stars_slug ON public.stars USING btree (slug);


--
-- Name: idx_ticket_tiers_event_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ticket_tiers_event_active ON public.ticket_tiers USING btree (event_id) WHERE (deleted_at IS NULL);


--
-- Name: idx_ticket_tiers_event_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ticket_tiers_event_id ON public.ticket_tiers USING btree (event_id);


--
-- Name: idx_ticket_tiers_is_hidden; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ticket_tiers_is_hidden ON public.ticket_tiers USING btree (is_hidden);


--
-- Name: idx_ticket_tiers_sort_order; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_ticket_tiers_sort_order ON public.ticket_tiers USING btree (sort_order);


--
-- Name: idx_users_account_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_users_account_id ON public.users USING btree (account_id);


--
-- Name: idx_users_email; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_users_email ON public.users USING btree (email);


--
-- Name: idx_users_is_suspended; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_users_is_suspended ON public.users USING btree (is_suspended);


--
-- Name: idx_users_phone; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_users_phone ON public.users USING btree (phone);


--
-- Name: idx_users_role; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_users_role ON public.users USING btree (role);


--
-- Name: uq_orders_refund_idempotency_key; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_orders_refund_idempotency_key ON public.orders USING btree (refund_idempotency_key) WHERE (refund_idempotency_key IS NOT NULL);


--
-- Name: account_users account_users_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.account_users
    ADD CONSTRAINT account_users_account_id_fkey FOREIGN KEY (account_id) REFERENCES public.accounts(id) ON DELETE CASCADE;


--
-- Name: account_users account_users_invited_by_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.account_users
    ADD CONSTRAINT account_users_invited_by_user_id_fkey FOREIGN KEY (invited_by_user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: account_users account_users_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.account_users
    ADD CONSTRAINT account_users_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: announcements announcements_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.announcements
    ADD CONSTRAINT announcements_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: attendees attendees_checked_in_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.attendees
    ADD CONSTRAINT attendees_checked_in_by_fkey FOREIGN KEY (checked_in_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: attendees attendees_checked_out_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.attendees
    ADD CONSTRAINT attendees_checked_out_by_fkey FOREIGN KEY (checked_out_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: attendees attendees_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.attendees
    ADD CONSTRAINT attendees_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id) ON DELETE CASCADE;


--
-- Name: attendees attendees_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.attendees
    ADD CONSTRAINT attendees_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: attendees attendees_ticket_tier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.attendees
    ADD CONSTRAINT attendees_ticket_tier_id_fkey FOREIGN KEY (ticket_tier_id) REFERENCES public.ticket_tiers(id) ON DELETE RESTRICT;


--
-- Name: audit_logs audit_logs_actor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_actor_id_fkey FOREIGN KEY (actor_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: escrow_accounts escrow_accounts_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.escrow_accounts
    ADD CONSTRAINT escrow_accounts_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id) ON DELETE CASCADE;


--
-- Name: event_favorites event_favorites_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_favorites
    ADD CONSTRAINT event_favorites_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id) ON DELETE CASCADE;


--
-- Name: event_favorites event_favorites_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_favorites
    ADD CONSTRAINT event_favorites_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: event_media_assets event_media_assets_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_media_assets
    ADD CONSTRAINT event_media_assets_account_id_fkey FOREIGN KEY (account_id) REFERENCES public.accounts(id) ON DELETE CASCADE;


--
-- Name: event_media_assets event_media_assets_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_media_assets
    ADD CONSTRAINT event_media_assets_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id) ON DELETE SET NULL;


--
-- Name: event_settings event_settings_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.event_settings
    ADD CONSTRAINT event_settings_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id) ON DELETE CASCADE;


--
-- Name: events events_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_account_id_fkey FOREIGN KEY (account_id) REFERENCES public.accounts(id) ON DELETE CASCADE;


--
-- Name: events events_organizer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_organizer_id_fkey FOREIGN KEY (organizer_id) REFERENCES public.organizers(id) ON DELETE SET NULL;


--
-- Name: events events_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: news_posts news_posts_author_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.news_posts
    ADD CONSTRAINT news_posts_author_id_fkey FOREIGN KEY (author_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: news_posts news_posts_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.news_posts
    ADD CONSTRAINT news_posts_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id) ON DELETE SET NULL;


--
-- Name: notifications notifications_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id) ON DELETE CASCADE;


--
-- Name: notifications notifications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: order_items order_items_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: order_items order_items_ticket_tier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_ticket_tier_id_fkey FOREIGN KEY (ticket_tier_id) REFERENCES public.ticket_tiers(id) ON DELETE RESTRICT;


--
-- Name: orders orders_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id) ON DELETE CASCADE;


--
-- Name: orders orders_promo_code_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_promo_code_id_fkey FOREIGN KEY (promo_code_id) REFERENCES public.promo_codes(id) ON DELETE SET NULL;


--
-- Name: orders orders_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: organizers organizers_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.organizers
    ADD CONSTRAINT organizers_account_id_fkey FOREIGN KEY (account_id) REFERENCES public.accounts(id) ON DELETE CASCADE;


--
-- Name: payment_transactions payment_transactions_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_transactions
    ADD CONSTRAINT payment_transactions_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: payouts payouts_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payouts
    ADD CONSTRAINT payouts_account_id_fkey FOREIGN KEY (account_id) REFERENCES public.accounts(id) ON DELETE CASCADE;


--
-- Name: payouts payouts_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payouts
    ADD CONSTRAINT payouts_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id) ON DELETE CASCADE;


--
-- Name: payouts payouts_reviewed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payouts
    ADD CONSTRAINT payouts_reviewed_by_fkey FOREIGN KEY (reviewed_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: promo_codes promo_codes_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.promo_codes
    ADD CONSTRAINT promo_codes_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id) ON DELETE CASCADE;


--
-- Name: refund_requests refund_requests_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.refund_requests
    ADD CONSTRAINT refund_requests_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id);


--
-- Name: reports reports_reporter_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reports
    ADD CONSTRAINT reports_reporter_id_fkey FOREIGN KEY (reporter_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: reports reports_resolved_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.reports
    ADD CONSTRAINT reports_resolved_by_fkey FOREIGN KEY (resolved_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: seat_reservations seat_reservations_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.seat_reservations
    ADD CONSTRAINT seat_reservations_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id) ON DELETE CASCADE;


--
-- Name: seat_reservations seat_reservations_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.seat_reservations
    ADD CONSTRAINT seat_reservations_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: star_follows star_follows_star_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.star_follows
    ADD CONSTRAINT star_follows_star_id_fkey FOREIGN KEY (star_id) REFERENCES public.stars(id) ON DELETE CASCADE;


--
-- Name: star_follows star_follows_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.star_follows
    ADD CONSTRAINT star_follows_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: stars stars_organizer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.stars
    ADD CONSTRAINT stars_organizer_id_fkey FOREIGN KEY (organizer_id) REFERENCES public.organizers(id) ON DELETE SET NULL;


--
-- Name: ticket_tiers ticket_tiers_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ticket_tiers
    ADD CONSTRAINT ticket_tiers_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id) ON DELETE CASCADE;


--
-- Name: users users_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_account_id_fkey FOREIGN KEY (account_id) REFERENCES public.accounts(id) ON DELETE SET NULL;


--
-- Name: account_users; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.account_users ENABLE ROW LEVEL SECURITY;

--
-- Name: accounts; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;

--
-- Name: announcements; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

--
-- Name: attendees; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.attendees ENABLE ROW LEVEL SECURITY;

--
-- Name: audit_logs; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

--
-- Name: escrow_accounts; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.escrow_accounts ENABLE ROW LEVEL SECURITY;

--
-- Name: escrow_deficit_ledger; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.escrow_deficit_ledger ENABLE ROW LEVEL SECURITY;

--
-- Name: event_favorites; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.event_favorites ENABLE ROW LEVEL SECURITY;

--
-- Name: event_media_assets; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.event_media_assets ENABLE ROW LEVEL SECURITY;

--
-- Name: event_settings; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.event_settings ENABLE ROW LEVEL SECURITY;

--
-- Name: events; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

--
-- Name: migrations; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.migrations ENABLE ROW LEVEL SECURITY;

--
-- Name: news_posts; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.news_posts ENABLE ROW LEVEL SECURITY;

--
-- Name: notifications; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

--
-- Name: order_items; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

--
-- Name: orders; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

--
-- Name: organizers; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.organizers ENABLE ROW LEVEL SECURITY;

--
-- Name: payment_transactions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.payment_transactions ENABLE ROW LEVEL SECURITY;

--
-- Name: payouts; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.payouts ENABLE ROW LEVEL SECURITY;

--
-- Name: promo_codes; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.promo_codes ENABLE ROW LEVEL SECURITY;

--
-- Name: refund_requests; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.refund_requests ENABLE ROW LEVEL SECURITY;

--
-- Name: reports; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

--
-- Name: seat_reservations; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.seat_reservations ENABLE ROW LEVEL SECURITY;

--
-- Name: star_follows; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.star_follows ENABLE ROW LEVEL SECURITY;

--
-- Name: stars; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.stars ENABLE ROW LEVEL SECURITY;

--
-- Name: ticket_tiers; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.ticket_tiers ENABLE ROW LEVEL SECURITY;

--
-- Name: users; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

--
-- PostgreSQL database dump complete
--

\unrestrict TWznoT1fX6V4kJYefbuL9IAUpSUZneQ703sDOsGVkhewFJeIVred5lpEtbZIcvp

