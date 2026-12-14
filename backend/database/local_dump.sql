--
-- PostgreSQL database dump
--

\restrict hnJ131w9pA8obk2iHKV0EwNk38Eu7nVk0mHr0pwdBWM2F1NfMHm4xD2zvK1muzf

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
ALTER TABLE IF EXISTS ONLY public.reports DROP CONSTRAINT IF EXISTS reports_resolved_by_fkey;
ALTER TABLE IF EXISTS ONLY public.reports DROP CONSTRAINT IF EXISTS reports_reporter_id_fkey;
ALTER TABLE IF EXISTS ONLY public.refund_requests DROP CONSTRAINT IF EXISTS refund_requests_order_id_fkey;
ALTER TABLE IF EXISTS ONLY public.promo_codes DROP CONSTRAINT IF EXISTS promo_codes_event_id_fkey;
ALTER TABLE IF EXISTS ONLY public.payment_transactions DROP CONSTRAINT IF EXISTS payment_transactions_order_id_fkey;
ALTER TABLE IF EXISTS ONLY public.organizers DROP CONSTRAINT IF EXISTS organizers_account_id_fkey;
ALTER TABLE IF EXISTS ONLY public.orders DROP CONSTRAINT IF EXISTS orders_user_id_fkey;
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
ALTER TABLE IF EXISTS ONLY public.escrow_accounts DROP CONSTRAINT IF EXISTS escrow_accounts_event_id_fkey;
ALTER TABLE IF EXISTS ONLY public.audit_logs DROP CONSTRAINT IF EXISTS audit_logs_actor_id_fkey;
ALTER TABLE IF EXISTS ONLY public.attendees DROP CONSTRAINT IF EXISTS attendees_ticket_tier_id_fkey;
ALTER TABLE IF EXISTS ONLY public.attendees DROP CONSTRAINT IF EXISTS attendees_order_id_fkey;
ALTER TABLE IF EXISTS ONLY public.attendees DROP CONSTRAINT IF EXISTS attendees_event_id_fkey;
ALTER TABLE IF EXISTS ONLY public.announcements DROP CONSTRAINT IF EXISTS announcements_created_by_fkey;
ALTER TABLE IF EXISTS ONLY public.account_users DROP CONSTRAINT IF EXISTS account_users_user_id_fkey;
ALTER TABLE IF EXISTS ONLY public.account_users DROP CONSTRAINT IF EXISTS account_users_account_id_fkey;
DROP INDEX IF EXISTS public.uq_orders_refund_idempotency_key;
DROP INDEX IF EXISTS public.idx_users_role;
DROP INDEX IF EXISTS public.idx_users_phone;
DROP INDEX IF EXISTS public.idx_users_is_suspended;
DROP INDEX IF EXISTS public.idx_users_account_id;
DROP INDEX IF EXISTS public.idx_ticket_tiers_sort_order;
DROP INDEX IF EXISTS public.idx_ticket_tiers_is_hidden;
DROP INDEX IF EXISTS public.idx_ticket_tiers_event_id;
DROP INDEX IF EXISTS public.idx_ticket_tiers_event_active;
DROP INDEX IF EXISTS public.idx_stars_role_type;
DROP INDEX IF EXISTS public.idx_stars_organizer_id;
DROP INDEX IF EXISTS public.idx_stars_followers_desc;
DROP INDEX IF EXISTS public.idx_star_follows_user_id;
DROP INDEX IF EXISTS public.idx_reports_target;
DROP INDEX IF EXISTS public.idx_reports_status;
DROP INDEX IF EXISTS public.idx_reports_resolved_by;
DROP INDEX IF EXISTS public.idx_reports_reporter;
DROP INDEX IF EXISTS public.idx_reports_pending;
DROP INDEX IF EXISTS public.idx_refund_requests_verified_querydr;
DROP INDEX IF EXISTS public.idx_refund_requests_status;
DROP INDEX IF EXISTS public.idx_refund_requests_order_id;
DROP INDEX IF EXISTS public.idx_refund_requests_lease;
DROP INDEX IF EXISTS public.idx_promo_codes_code;
DROP INDEX IF EXISTS public.idx_payment_transactions_status;
DROP INDEX IF EXISTS public.idx_payment_transactions_order_id;
DROP INDEX IF EXISTS public.idx_organizers_account_id;
DROP INDEX IF EXISTS public.idx_orders_verification_source;
DROP INDEX IF EXISTS public.idx_orders_user_status;
DROP INDEX IF EXISTS public.idx_orders_user_id;
DROP INDEX IF EXISTS public.idx_orders_status;
DROP INDEX IF EXISTS public.idx_orders_session_secret_hash;
DROP INDEX IF EXISTS public.idx_orders_reserved_until;
DROP INDEX IF EXISTS public.idx_orders_provider_txn_ref;
DROP INDEX IF EXISTS public.idx_orders_provider_ref_verified;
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
DROP INDEX IF EXISTS public.idx_events_user_id;
DROP INDEX IF EXISTS public.idx_events_status_start;
DROP INDEX IF EXISTS public.idx_events_status;
DROP INDEX IF EXISTS public.idx_events_start_date;
DROP INDEX IF EXISTS public.idx_events_slug;
DROP INDEX IF EXISTS public.idx_events_province_code;
DROP INDEX IF EXISTS public.idx_events_paused;
DROP INDEX IF EXISTS public.idx_events_organizer_id;
DROP INDEX IF EXISTS public.idx_events_account_status;
DROP INDEX IF EXISTS public.idx_events_account_id;
DROP INDEX IF EXISTS public.idx_event_media_assets_event_id;
DROP INDEX IF EXISTS public.idx_event_media_assets_account_id;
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
DROP INDEX IF EXISTS public.idx_attendees_order_id;
DROP INDEX IF EXISTS public.idx_attendees_event_active;
DROP INDEX IF EXISTS public.idx_attendees_email;
DROP INDEX IF EXISTS public.idx_attendees_barcode;
DROP INDEX IF EXISTS public.idx_announcements_type;
DROP INDEX IF EXISTS public.idx_announcements_target_role;
DROP INDEX IF EXISTS public.idx_announcements_created_by;
DROP INDEX IF EXISTS public.idx_announcements_created_at;
DROP INDEX IF EXISTS public.idx_accounts_is_suspended;
DROP INDEX IF EXISTS public.idx_accounts_email;
DROP INDEX IF EXISTS public.idx_account_users_user_id;
DROP INDEX IF EXISTS public.idx_account_users_role;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_pkey;
ALTER TABLE IF EXISTS ONLY public.users DROP CONSTRAINT IF EXISTS users_email_key;
ALTER TABLE IF EXISTS ONLY public.star_follows DROP CONSTRAINT IF EXISTS uq_star_follows_star_follower;
ALTER TABLE IF EXISTS ONLY public.promo_codes DROP CONSTRAINT IF EXISTS uq_promo_codes_event_id_code;
ALTER TABLE IF EXISTS ONLY public.account_users DROP CONSTRAINT IF EXISTS uq_account_users_account_user_role;
ALTER TABLE IF EXISTS ONLY public.ticket_tiers DROP CONSTRAINT IF EXISTS ticket_tiers_pkey;
ALTER TABLE IF EXISTS ONLY public.stars DROP CONSTRAINT IF EXISTS stars_slug_key;
ALTER TABLE IF EXISTS ONLY public.stars DROP CONSTRAINT IF EXISTS stars_pkey;
ALTER TABLE IF EXISTS ONLY public.star_follows DROP CONSTRAINT IF EXISTS star_follows_pkey;
ALTER TABLE IF EXISTS ONLY public.reports DROP CONSTRAINT IF EXISTS reports_pkey;
ALTER TABLE IF EXISTS ONLY public.refund_requests DROP CONSTRAINT IF EXISTS refund_requests_pkey;
ALTER TABLE IF EXISTS ONLY public.refund_requests DROP CONSTRAINT IF EXISTS refund_requests_idempotency_key_key;
ALTER TABLE IF EXISTS ONLY public.promo_codes DROP CONSTRAINT IF EXISTS promo_codes_pkey;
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
ALTER TABLE IF EXISTS public.reports ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.refund_requests ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.promo_codes ALTER COLUMN id DROP DEFAULT;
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
DROP SEQUENCE IF EXISTS public.reports_id_seq;
DROP TABLE IF EXISTS public.reports;
DROP SEQUENCE IF EXISTS public.refund_requests_id_seq;
DROP TABLE IF EXISTS public.refund_requests;
DROP SEQUENCE IF EXISTS public.promo_codes_id_seq;
DROP TABLE IF EXISTS public.promo_codes;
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
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: account_users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.account_users (
    id bigint NOT NULL,
    account_id bigint NOT NULL,
    user_id bigint NOT NULL,
    role character varying(50) DEFAULT 'ORGANIZER'::character varying NOT NULL,
    is_account_owner boolean DEFAULT false NOT NULL,
    status character varying(40) DEFAULT 'ACTIVE'::character varying NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp with time zone
);


ALTER TABLE public.account_users OWNER TO postgres;

--
-- Name: account_users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.account_users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.account_users_id_seq OWNER TO postgres;

--
-- Name: account_users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.account_users_id_seq OWNED BY public.account_users.id;


--
-- Name: accounts; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.accounts (
    id bigint NOT NULL,
    name character varying(255) NOT NULL,
    email character varying(255) NOT NULL,
    currency_code character varying(3) DEFAULT 'VND'::character varying NOT NULL,
    timezone character varying(64) DEFAULT 'UTC'::character varying NOT NULL,
    short_id character varying(32) NOT NULL,
    is_suspended boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp with time zone
);


ALTER TABLE public.accounts OWNER TO postgres;

--
-- Name: accounts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.accounts_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.accounts_id_seq OWNER TO postgres;

--
-- Name: accounts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.accounts_id_seq OWNED BY public.accounts.id;


--
-- Name: announcements; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.announcements OWNER TO postgres;

--
-- Name: announcements_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.announcements_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.announcements_id_seq OWNER TO postgres;

--
-- Name: announcements_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.announcements_id_seq OWNED BY public.announcements.id;


--
-- Name: attendees; Type: TABLE; Schema: public; Owner: postgres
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
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp with time zone,
    CONSTRAINT chk_attendees_status CHECK (((status)::text = ANY ((ARRAY['ACTIVE'::character varying, 'CHECKED_IN'::character varying, 'CANCELLED'::character varying, 'AWAITING_PAYMENT'::character varying, 'PENDING'::character varying])::text[])))
);


ALTER TABLE public.attendees OWNER TO postgres;

--
-- Name: attendees_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.attendees_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.attendees_id_seq OWNER TO postgres;

--
-- Name: attendees_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.attendees_id_seq OWNED BY public.attendees.id;


--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.audit_logs OWNER TO postgres;

--
-- Name: audit_logs_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.audit_logs_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.audit_logs_id_seq OWNER TO postgres;

--
-- Name: audit_logs_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.audit_logs_id_seq OWNED BY public.audit_logs.id;


--
-- Name: escrow_accounts; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.escrow_accounts OWNER TO postgres;

--
-- Name: escrow_deficit_ledger; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.escrow_deficit_ledger OWNER TO postgres;

--
-- Name: escrow_deficit_ledger_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.escrow_deficit_ledger_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.escrow_deficit_ledger_id_seq OWNER TO postgres;

--
-- Name: escrow_deficit_ledger_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.escrow_deficit_ledger_id_seq OWNED BY public.escrow_deficit_ledger.id;


--
-- Name: event_media_assets; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.event_media_assets OWNER TO postgres;

--
-- Name: event_media_assets_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.event_media_assets_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.event_media_assets_id_seq OWNER TO postgres;

--
-- Name: event_media_assets_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.event_media_assets_id_seq OWNED BY public.event_media_assets.id;


--
-- Name: event_settings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.event_settings (
    id bigint NOT NULL,
    event_id bigint NOT NULL,
    require_attendee_details boolean DEFAULT true NOT NULL,
    order_timeout_in_minutes integer DEFAULT 15 NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp with time zone
);


ALTER TABLE public.event_settings OWNER TO postgres;

--
-- Name: event_settings_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.event_settings_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.event_settings_id_seq OWNER TO postgres;

--
-- Name: event_settings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.event_settings_id_seq OWNED BY public.event_settings.id;


--
-- Name: events; Type: TABLE; Schema: public; Owner: postgres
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
    pdf_attachments jsonb DEFAULT '[]'::jsonb,
    cover text,
    banner text,
    CONSTRAINT chk_events_commission_rate CHECK (((commission_rate >= 0.00) AND (commission_rate <= 100.00))),
    CONSTRAINT chk_events_status CHECK (((status)::text = ANY ((ARRAY['DRAFT'::character varying, 'LIVE'::character varying, 'OPEN'::character varying, 'PUBLISHED'::character varying, 'PAUSED'::character varying, 'COMPLETED'::character varying, 'ENDED'::character varying, 'CANCELLED'::character varying, 'ARCHIVED'::character varying])::text[]))),
    CONSTRAINT chk_events_type CHECK (((type)::text = ANY ((ARRAY['SINGLE'::character varying, 'RECURRING'::character varying])::text[])))
);


ALTER TABLE public.events OWNER TO postgres;

--
-- Name: events_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.events_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.events_id_seq OWNER TO postgres;

--
-- Name: events_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.events_id_seq OWNED BY public.events.id;


--
-- Name: migrations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.migrations (
    id integer NOT NULL,
    name character varying(255) NOT NULL,
    applied_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.migrations OWNER TO postgres;

--
-- Name: migrations_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.migrations_id_seq OWNER TO postgres;

--
-- Name: migrations_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.migrations_id_seq OWNED BY public.migrations.id;


--
-- Name: news_posts; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.news_posts OWNER TO postgres;

--
-- Name: news_posts_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.news_posts_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.news_posts_id_seq OWNER TO postgres;

--
-- Name: news_posts_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.news_posts_id_seq OWNED BY public.news_posts.id;


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.notifications OWNER TO postgres;

--
-- Name: notifications_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.notifications_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.notifications_id_seq OWNER TO postgres;

--
-- Name: notifications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.notifications_id_seq OWNED BY public.notifications.id;


--
-- Name: order_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.order_items (
    id bigint NOT NULL,
    order_id bigint NOT NULL,
    ticket_tier_id bigint NOT NULL,
    item_name character varying(255) NOT NULL,
    quantity integer NOT NULL,
    price numeric(14,2) NOT NULL,
    total_before_additions numeric(14,2) NOT NULL,
    total_tax numeric(14,2) DEFAULT 0.00 NOT NULL,
    total_service_fee numeric(14,2) DEFAULT 0.00 NOT NULL,
    total_gross numeric(14,2) NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp with time zone,
    CONSTRAINT chk_order_items_quantity CHECK ((quantity > 0))
);


ALTER TABLE public.order_items OWNER TO postgres;

--
-- Name: order_items_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.order_items_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.order_items_id_seq OWNER TO postgres;

--
-- Name: order_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.order_items_id_seq OWNED BY public.order_items.id;


--
-- Name: orders; Type: TABLE; Schema: public; Owner: postgres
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
    promo_code character varying(50),
    address jsonb,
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
    verification_source character varying(64) DEFAULT 'UNVERIFIED_LEGACY'::character varying,
    mail_sent_at timestamp with time zone,
    mail_error text,
    CONSTRAINT chk_orders_currency CHECK (((currency)::text = ANY ((ARRAY['VND'::character varying, 'USD'::character varying])::text[]))),
    CONSTRAINT chk_orders_financials CHECK (((subtotal >= 0.00) AND (discount_amount >= 0.00) AND (total_tax >= 0.00) AND (total_fee >= 0.00) AND (total_gross >= 0.00) AND (total_refunded >= 0.00))),
    CONSTRAINT chk_orders_payment_gateway CHECK (((payment_gateway IS NULL) OR ((payment_gateway)::text = ANY (ARRAY[('VNPAY'::character varying)::text, ('VIETQR'::character varying)::text, ('PAYOS'::character varying)::text, ('MOMO'::character varying)::text, ('STRIPE'::character varying)::text, ('CARD'::character varying)::text, ('CREDIT_CARD'::character varying)::text, ('COMPLIMENTARY'::character varying)::text, ('GATEWAY_ONLINE'::character varying)::text, ('ONLINE_SANDBOX'::character varying)::text, ('FREE'::character varying)::text, ('OFFLINE'::character varying)::text, ('SANDBOX'::character varying)::text, ('MOCK'::character varying)::text, ('TEST'::character varying)::text])))),
    CONSTRAINT chk_orders_payment_status CHECK (((payment_status)::text = ANY ((ARRAY['PENDING'::character varying, 'UNPAID'::character varying, 'AWAITING_PAYMENT'::character varying, 'PAYMENT_RECEIVED'::character varying, 'PAID'::character varying, 'NO_PAYMENT_REQUIRED'::character varying, 'PAYMENT_FAILED'::character varying, 'REFUNDED'::character varying, 'FAILED'::character varying, 'CANCELLED'::character varying, 'PARTIALLY_REFUNDED'::character varying, 'LATE_PAYMENT_CAPTURED'::character varying])::text[]))),
    CONSTRAINT chk_orders_status CHECK (((status)::text = ANY ((ARRAY['RESERVED'::character varying, 'PENDING_PAYMENT'::character varying, 'COMPLETED'::character varying, 'PAID'::character varying, 'CANCELLED'::character varying, 'EXPIRED'::character varying, 'REFUNDED'::character varying, 'EXPIRED_PAYMENT_PENDING_REFUND'::character varying, 'ABANDONED'::character varying, 'DRAFT'::character varying, 'PARTIALLY_REFUNDED'::character varying, 'PENDING_RECONCILIATION'::character varying, 'REFUND_REQUIRED'::character varying, 'PENDING_MANUAL_REVIEW'::character varying])::text[])))
);


ALTER TABLE public.orders OWNER TO postgres;

--
-- Name: orders_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.orders_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.orders_id_seq OWNER TO postgres;

--
-- Name: orders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.orders_id_seq OWNED BY public.orders.id;


--
-- Name: organizers; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.organizers OWNER TO postgres;

--
-- Name: organizers_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.organizers_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.organizers_id_seq OWNER TO postgres;

--
-- Name: organizers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.organizers_id_seq OWNED BY public.organizers.id;


--
-- Name: payment_transactions; Type: TABLE; Schema: public; Owner: postgres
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
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.payment_transactions OWNER TO postgres;

--
-- Name: payment_transactions_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.payment_transactions_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.payment_transactions_id_seq OWNER TO postgres;

--
-- Name: payment_transactions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.payment_transactions_id_seq OWNED BY public.payment_transactions.id;


--
-- Name: promo_codes; Type: TABLE; Schema: public; Owner: postgres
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
    expiry_date timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp with time zone,
    CONSTRAINT chk_promo_codes_discount CHECK ((discount >= 0.00)),
    CONSTRAINT chk_promo_codes_usage CHECK (((order_usage_count >= 0) AND ((max_allowed_usages IS NULL) OR (order_usage_count <= max_allowed_usages))))
);


ALTER TABLE public.promo_codes OWNER TO postgres;

--
-- Name: promo_codes_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.promo_codes_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.promo_codes_id_seq OWNER TO postgres;

--
-- Name: promo_codes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.promo_codes_id_seq OWNED BY public.promo_codes.id;


--
-- Name: refund_requests; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.refund_requests OWNER TO postgres;

--
-- Name: refund_requests_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.refund_requests_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.refund_requests_id_seq OWNER TO postgres;

--
-- Name: refund_requests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.refund_requests_id_seq OWNED BY public.refund_requests.id;


--
-- Name: reports; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.reports OWNER TO postgres;

--
-- Name: reports_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.reports_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.reports_id_seq OWNER TO postgres;

--
-- Name: reports_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.reports_id_seq OWNED BY public.reports.id;


--
-- Name: star_follows; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.star_follows (
    id bigint NOT NULL,
    star_id bigint NOT NULL,
    follower_key character varying(120) NOT NULL,
    user_id bigint,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.star_follows OWNER TO postgres;

--
-- Name: star_follows_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.star_follows_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.star_follows_id_seq OWNER TO postgres;

--
-- Name: star_follows_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.star_follows_id_seq OWNED BY public.star_follows.id;


--
-- Name: stars; Type: TABLE; Schema: public; Owner: postgres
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


ALTER TABLE public.stars OWNER TO postgres;

--
-- Name: stars_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.stars_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.stars_id_seq OWNER TO postgres;

--
-- Name: stars_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.stars_id_seq OWNED BY public.stars.id;


--
-- Name: ticket_tiers; Type: TABLE; Schema: public; Owner: postgres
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
    sort_order integer DEFAULT 1 NOT NULL,
    sale_start_date timestamp with time zone,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp with time zone,
    CONSTRAINT chk_ticket_tiers_min_max CHECK ((min_per_order <= max_per_order)),
    CONSTRAINT chk_ticket_tiers_price CHECK ((price >= 0.00)),
    CONSTRAINT chk_ticket_tiers_remaining_quantity CHECK (((remaining_quantity >= 0) AND (remaining_quantity <= initial_quantity)))
);


ALTER TABLE public.ticket_tiers OWNER TO postgres;

--
-- Name: ticket_tiers_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.ticket_tiers_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ticket_tiers_id_seq OWNER TO postgres;

--
-- Name: ticket_tiers_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.ticket_tiers_id_seq OWNED BY public.ticket_tiers.id;


--
-- Name: tickets; Type: VIEW; Schema: public; Owner: postgres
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


ALTER VIEW public.tickets OWNER TO postgres;

--
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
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
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    deleted_at timestamp with time zone,
    phone character varying(50),
    is_suspended boolean DEFAULT false,
    avatar_url text,
    description text,
    CONSTRAINT chk_users_role CHECK (((role)::text = ANY ((ARRAY['ATTENDEE'::character varying, 'ORGANIZER'::character varying, 'ADMIN'::character varying])::text[])))
);


ALTER TABLE public.users OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.users_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.users_id_seq OWNER TO postgres;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: account_users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.account_users ALTER COLUMN id SET DEFAULT nextval('public.account_users_id_seq'::regclass);


--
-- Name: accounts id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.accounts ALTER COLUMN id SET DEFAULT nextval('public.accounts_id_seq'::regclass);


--
-- Name: announcements id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.announcements ALTER COLUMN id SET DEFAULT nextval('public.announcements_id_seq'::regclass);


--
-- Name: attendees id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendees ALTER COLUMN id SET DEFAULT nextval('public.attendees_id_seq'::regclass);


--
-- Name: audit_logs id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs ALTER COLUMN id SET DEFAULT nextval('public.audit_logs_id_seq'::regclass);


--
-- Name: escrow_deficit_ledger id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.escrow_deficit_ledger ALTER COLUMN id SET DEFAULT nextval('public.escrow_deficit_ledger_id_seq'::regclass);


--
-- Name: event_media_assets id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_media_assets ALTER COLUMN id SET DEFAULT nextval('public.event_media_assets_id_seq'::regclass);


--
-- Name: event_settings id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_settings ALTER COLUMN id SET DEFAULT nextval('public.event_settings_id_seq'::regclass);


--
-- Name: events id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.events ALTER COLUMN id SET DEFAULT nextval('public.events_id_seq'::regclass);


--
-- Name: migrations id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.migrations ALTER COLUMN id SET DEFAULT nextval('public.migrations_id_seq'::regclass);


--
-- Name: news_posts id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.news_posts ALTER COLUMN id SET DEFAULT nextval('public.news_posts_id_seq'::regclass);


--
-- Name: notifications id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications ALTER COLUMN id SET DEFAULT nextval('public.notifications_id_seq'::regclass);


--
-- Name: order_items id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items ALTER COLUMN id SET DEFAULT nextval('public.order_items_id_seq'::regclass);


--
-- Name: orders id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders ALTER COLUMN id SET DEFAULT nextval('public.orders_id_seq'::regclass);


--
-- Name: organizers id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.organizers ALTER COLUMN id SET DEFAULT nextval('public.organizers_id_seq'::regclass);


--
-- Name: payment_transactions id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_transactions ALTER COLUMN id SET DEFAULT nextval('public.payment_transactions_id_seq'::regclass);


--
-- Name: promo_codes id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.promo_codes ALTER COLUMN id SET DEFAULT nextval('public.promo_codes_id_seq'::regclass);


--
-- Name: refund_requests id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refund_requests ALTER COLUMN id SET DEFAULT nextval('public.refund_requests_id_seq'::regclass);


--
-- Name: reports id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reports ALTER COLUMN id SET DEFAULT nextval('public.reports_id_seq'::regclass);


--
-- Name: star_follows id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.star_follows ALTER COLUMN id SET DEFAULT nextval('public.star_follows_id_seq'::regclass);


--
-- Name: stars id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stars ALTER COLUMN id SET DEFAULT nextval('public.stars_id_seq'::regclass);


--
-- Name: ticket_tiers id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ticket_tiers ALTER COLUMN id SET DEFAULT nextval('public.ticket_tiers_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: account_users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.account_users (id, account_id, user_id, role, is_account_owner, status, created_at, updated_at, deleted_at) FROM stdin;
1	1	1	SUPERADMIN	t	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
2	2	2	ORGANIZER	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
3	3	3	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
4	1	4	SUPERADMIN	t	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
5	2	5	ORGANIZER	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
6	3	6	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
7	2	7	ORGANIZER	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
8	2	8	ORGANIZER	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
9	2	9	ORGANIZER	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
10	2	10	ORGANIZER	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
11	3	11	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
12	3	12	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
13	3	13	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
14	3	14	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
15	3	15	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
16	3	16	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
17	3	17	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
18	3	18	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
19	3	19	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
20	3	20	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
21	3	21	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
22	3	22	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
23	3	23	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
24	3	24	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
25	3	25	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
26	3	26	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
27	3	27	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
28	3	28	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
29	3	29	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
30	3	30	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
31	3	31	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
32	3	32	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
33	3	33	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
34	3	34	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
35	3	35	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
36	3	36	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
37	3	37	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
38	3	38	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
39	3	39	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
40	3	40	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
41	3	41	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
42	3	42	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
43	3	43	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
44	3	44	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
45	3	45	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
46	3	46	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
47	3	47	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
48	3	48	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
49	3	49	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
50	3	50	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
51	3	51	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
52	3	52	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
53	3	53	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
54	3	54	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
55	3	55	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
56	3	56	ATTENDEE	f	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
\.


--
-- Data for Name: accounts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.accounts (id, name, email, currency_code, timezone, short_id, is_suspended, created_at, updated_at, deleted_at) FROM stdin;
1	Ticketflow Platform Org	admin@ticketflow.local	VND	Asia/Ho_Chi_Minh	acc_admin	f	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
2	Global Events Producer Org	organizer@ticketflow.local	VND	Asia/Ho_Chi_Minh	acc_organizer	f	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
3	Community Attendee Org	attendee@ticketflow.local	VND	Asia/Ho_Chi_Minh	acc_attendee	f	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
\.


--
-- Data for Name: announcements; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.announcements (id, title, message, type, target_role, recipients_count, created_by, created_at) FROM stdin;
1	Chào mừng đến với nền tảng Ticketflow 2026	Hệ thống bán vé trực tuyến bảo mật, chống đầu cơ và thanh toán 100% online đã chính thức vận hành.	GENERAL	ALL	56	1	2026-12-08 16:12:57.637163+07
2	Cập nhật chính sách hoàn hủy vé sự kiện	Chính sách hoàn tiền tự động 100% khi sự kiện dời ngày hoặc hủy bỏ đã có hiệu lực trên toàn sàn.	POLICY	ALL	56	1	2026-12-11 16:12:57.637163+07
\.


--
-- Data for Name: attendees; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.attendees (id, short_id, public_id, order_id, ticket_tier_id, event_id, first_name, last_name, email, status, barcode, checked_in_at, created_at, updated_at, deleted_at) FROM stdin;
1	att_2001	att_pub_1797153177935_1_sio2	1	3	2	Bình 1	Trần	attendee1@ticketflow.local	ACTIVE	TKT-1-1-TQVG26	\N	2026-12-13 15:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
2	att_2002	att_pub_1797153177939_2_v8at	1	3	2	Bình 2	Trần	attendee2@ticketflow.local	ACTIVE	TKT-1-2-3RQPFO	\N	2026-12-13 15:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
3	att_2003	att_pub_1797153177940_3_9hb6	2	5	3	Chi 1	Lê	attendee3@ticketflow.local	ACTIVE	TKT-2-3-UQ5LF4	\N	2026-12-13 14:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
4	att_2004	att_pub_1797153177940_4_187r	2	5	3	Chi 2	Lê	attendee4@ticketflow.local	ACTIVE	TKT-2-4-SV7Y2Z	\N	2026-12-13 14:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
5	att_2005	att_pub_1797153177940_5_t0q6	2	5	3	Chi 3	Lê	attendee5@ticketflow.local	ACTIVE	TKT-2-5-ZGPF73	\N	2026-12-13 14:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
6	att_2006	att_pub_1797153177941_6_a07t	3	7	4	Dũng 1	Phạm	attendee6@ticketflow.local	CANCELLED	TKT-3-6-5KSFZS	\N	2026-12-13 13:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
7	att_2007	att_pub_1797153177943_7_x84z	4	9	5	Em 1	Hoàng	attendee7@ticketflow.local	ACTIVE	TKT-4-7-CHWSTD	\N	2026-12-13 12:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
8	att_2008	att_pub_1797153177943_8_uvja	4	9	5	Em 2	Hoàng	attendee8@ticketflow.local	ACTIVE	TKT-4-8-QZI6IU	\N	2026-12-13 12:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
9	att_2009	att_pub_1797153177944_9_2m5r	5	11	6	Giang 1	Phan	attendee9@ticketflow.local	ACTIVE	TKT-5-9-RU7IMY	\N	2026-12-13 11:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
10	att_2010	att_pub_1797153177944_10_p03j	5	11	6	Giang 2	Phan	attendee10@ticketflow.local	ACTIVE	TKT-5-10-TKOPEU	\N	2026-12-13 11:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
11	att_2011	att_pub_1797153177945_11_j0u5	5	11	6	Giang 3	Phan	attendee11@ticketflow.local	ACTIVE	TKT-5-11-ONDFW7	\N	2026-12-13 11:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
12	att_2012	att_pub_1797153177945_12_xcge	6	13	7	Huy 1	Vũ	attendee12@ticketflow.local	CANCELLED	TKT-6-12-RF9XOA	\N	2026-12-13 10:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
13	att_2013	att_pub_1797153177946_13_xp9v	7	15	8	Khoa 1	Đặng	attendee13@ticketflow.local	ACTIVE	TKT-7-13-V37XZ5	\N	2026-12-13 09:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
14	att_2014	att_pub_1797153177946_14_gvyx	7	15	8	Khoa 2	Đặng	attendee14@ticketflow.local	ACTIVE	TKT-7-14-SI1XHY	\N	2026-12-13 09:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
15	att_2015	att_pub_1797153177947_15_arob	8	102	9	Lan 1	Bùi	attendee15@ticketflow.local	ACTIVE	TKT-8-15-3RBDXH	\N	2026-12-13 08:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
16	att_2016	att_pub_1797153177947_16_izh6	8	102	9	Lan 2	Bùi	attendee16@ticketflow.local	ACTIVE	TKT-8-16-T5DLRQ	\N	2026-12-13 08:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
17	att_2017	att_pub_1797153177947_17_bb6s	8	102	9	Lan 3	Bùi	attendee17@ticketflow.local	ACTIVE	TKT-8-17-DQDJ1I	\N	2026-12-13 08:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
18	att_2018	att_pub_1797153177948_18_ow8c	9	201	10	Mai 1	Đỗ	attendee18@ticketflow.local	ACTIVE	TKT-9-18-OFS4KL	\N	2026-12-13 07:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
19	att_2019	att_pub_1797153177949_19_u42s	10	201	11	Nam 1	Hồ	attendee19@ticketflow.local	CANCELLED	TKT-10-19-MEAVK3	\N	2026-12-13 06:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
20	att_2020	att_pub_1797153177949_20_vrax	10	201	11	Nam 2	Hồ	attendee20@ticketflow.local	CANCELLED	TKT-10-20-6XOBF4	\N	2026-12-13 06:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
21	att_2021	att_pub_1797153177950_21_crx5	11	201	12	Oanh 1	Ngô	attendee21@ticketflow.local	ACTIVE	TKT-11-21-0F94J9	\N	2026-12-13 05:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
22	att_2022	att_pub_1797153177951_22_sc4f	11	201	12	Oanh 2	Ngô	attendee22@ticketflow.local	ACTIVE	TKT-11-22-SJYUM0	\N	2026-12-13 05:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
23	att_2023	att_pub_1797153177951_23_8ncg	11	201	12	Oanh 3	Ngô	attendee23@ticketflow.local	ACTIVE	TKT-11-23-FP1UO6	\N	2026-12-13 05:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
24	att_2024	att_pub_1797153177952_24_jslq	12	201	13	Phúc 1	Dương	attendee24@ticketflow.local	ACTIVE	TKT-12-24-CHKKXE	\N	2026-12-13 04:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
25	att_2025	att_pub_1797153177952_25_pwjd	13	201	14	Quang 1	Lý	attendee25@ticketflow.local	CANCELLED	TKT-13-25-VEQ4X9	\N	2026-12-13 03:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
26	att_2026	att_pub_1797153177953_26_lwge	13	201	14	Quang 2	Lý	attendee26@ticketflow.local	CANCELLED	TKT-13-26-Y6XQJV	\N	2026-12-13 03:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
27	att_2027	att_pub_1797153177953_27_2omj	14	201	15	Sơn 1	Nguyễn	attendee27@ticketflow.local	ACTIVE	TKT-14-27-XIX9K5	\N	2026-12-13 02:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
28	att_2028	att_pub_1797153177953_28_u0dp	14	201	15	Sơn 2	Nguyễn	attendee28@ticketflow.local	ACTIVE	TKT-14-28-G4BAIO	\N	2026-12-13 02:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
29	att_2029	att_pub_1797153177954_29_o14w	14	201	15	Sơn 3	Nguyễn	attendee29@ticketflow.local	ACTIVE	TKT-14-29-DXUIWT	\N	2026-12-13 02:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
30	att_2030	att_pub_1797153177954_30_pf23	15	201	16	Thảo 1	Trần	attendee30@ticketflow.local	ACTIVE	TKT-15-30-2RCAGK	\N	2026-12-13 01:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
31	att_2031	att_pub_1797153177955_31_jdyq	16	201	17	Uyên 1	Lê	attendee31@ticketflow.local	ACTIVE	TKT-16-31-6CFSCO	\N	2026-12-13 00:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
32	att_2032	att_pub_1797153177956_32_14xs	16	201	17	Uyên 2	Lê	attendee32@ticketflow.local	ACTIVE	TKT-16-32-ZSXAMN	\N	2026-12-13 00:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
33	att_2033	att_pub_1797153177956_33_awp5	17	201	18	Việt 1	Phạm	attendee33@ticketflow.local	CANCELLED	TKT-17-33-YZ1CMQ	\N	2026-12-12 23:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
34	att_2034	att_pub_1797153177956_34_yk90	17	201	18	Việt 2	Phạm	attendee34@ticketflow.local	CANCELLED	TKT-17-34-QJ57WG	\N	2026-12-12 23:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
35	att_2035	att_pub_1797153177957_35_og2k	17	201	18	Việt 3	Phạm	attendee35@ticketflow.local	CANCELLED	TKT-17-35-JPN7TX	\N	2026-12-12 23:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
36	att_2036	att_pub_1797153177957_36_mknr	18	201	19	Xuân 1	Hoàng	attendee36@ticketflow.local	ACTIVE	TKT-18-36-LI3UFI	\N	2026-12-12 22:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
37	att_2037	att_pub_1797153177958_37_i2th	19	201	20	Yến 1	Phan	attendee37@ticketflow.local	ACTIVE	TKT-19-37-D01480	\N	2026-12-12 21:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
38	att_2038	att_pub_1797153177958_38_ob4w	19	201	20	Yến 2	Phan	attendee38@ticketflow.local	ACTIVE	TKT-19-38-CXYR8Z	\N	2026-12-12 21:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
39	att_2039	att_pub_1797153177959_39_0x2i	20	201	21	An 1	Vũ	attendee39@ticketflow.local	CANCELLED	TKT-20-39-KG787U	\N	2026-12-12 20:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
40	att_2040	att_pub_1797153177959_40_acen	20	201	21	An 2	Vũ	attendee40@ticketflow.local	CANCELLED	TKT-20-40-JFDQRR	\N	2026-12-12 20:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
41	att_2041	att_pub_1797153177959_41_5rj3	20	201	21	An 3	Vũ	attendee41@ticketflow.local	CANCELLED	TKT-20-41-9YA8OX	\N	2026-12-12 20:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
42	att_2042	att_pub_1797153177960_42_jg44	21	201	22	Bình 1	Đặng	attendee42@ticketflow.local	ACTIVE	TKT-21-42-NF2EXN	\N	2026-12-12 19:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
43	att_2043	att_pub_1797153177960_43_yskz	22	201	23	Chi 1	Bùi	attendee43@ticketflow.local	ACTIVE	TKT-22-43-3JZNQE	\N	2026-12-12 18:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
44	att_2044	att_pub_1797153177961_44_g6mb	22	201	23	Chi 2	Bùi	attendee44@ticketflow.local	ACTIVE	TKT-22-44-SZI2G0	\N	2026-12-12 18:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
45	att_2045	att_pub_1797153177962_45_xq50	23	201	24	Dũng 1	Đỗ	attendee45@ticketflow.local	ACTIVE	TKT-23-45-046DGA	\N	2026-12-12 17:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
46	att_2046	att_pub_1797153177962_46_so9x	23	201	24	Dũng 2	Đỗ	attendee46@ticketflow.local	ACTIVE	TKT-23-46-Y6Y3JY	\N	2026-12-12 17:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
47	att_2047	att_pub_1797153177962_47_pvex	23	201	24	Dũng 3	Đỗ	attendee47@ticketflow.local	ACTIVE	TKT-23-47-9XM853	\N	2026-12-12 17:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
48	att_2048	att_pub_1797153177962_48_cctb	24	201	25	Em 1	Hồ	attendee48@ticketflow.local	CANCELLED	TKT-24-48-LBVZ3R	\N	2026-12-12 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
49	att_2049	att_pub_1797153177963_49_r0wf	25	201	26	Giang 1	Ngô	attendee49@ticketflow.local	ACTIVE	TKT-25-49-5MJVG7	\N	2026-12-12 15:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
50	att_2050	att_pub_1797153177963_50_fvgz	25	201	26	Giang 2	Ngô	attendee50@ticketflow.local	ACTIVE	TKT-25-50-ZMVPCO	\N	2026-12-12 15:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
51	att_2051	att_pub_1797153177964_51_t5ne	26	201	27	Huy 1	Dương	attendee51@ticketflow.local	ACTIVE	TKT-26-51-2WQEFA	\N	2026-12-12 14:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
52	att_2052	att_pub_1797153177964_52_bacv	26	201	27	Huy 2	Dương	attendee52@ticketflow.local	ACTIVE	TKT-26-52-8PV1BD	\N	2026-12-12 14:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
53	att_2053	att_pub_1797153177964_53_r2dd	26	201	27	Huy 3	Dương	attendee53@ticketflow.local	ACTIVE	TKT-26-53-VVNUE7	\N	2026-12-12 14:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
54	att_2054	att_pub_1797153177965_54_9bh2	27	201	28	Khoa 1	Lý	attendee54@ticketflow.local	CANCELLED	TKT-27-54-TOVFBW	\N	2026-12-12 13:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
55	att_2055	att_pub_1797153177966_55_ep5j	28	201	29	Lan 1	Nguyễn	attendee55@ticketflow.local	ACTIVE	TKT-28-55-TD0DFG	\N	2026-12-12 12:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
56	att_2056	att_pub_1797153177966_56_56y2	28	201	29	Lan 2	Nguyễn	attendee56@ticketflow.local	ACTIVE	TKT-28-56-JBX75A	\N	2026-12-12 12:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
57	att_2057	att_pub_1797153177967_57_zzjl	29	201	30	Mai 1	Trần	attendee57@ticketflow.local	ACTIVE	TKT-29-57-EXL5CH	\N	2026-12-12 11:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
58	att_2058	att_pub_1797153177967_58_scyw	29	201	30	Mai 2	Trần	attendee58@ticketflow.local	ACTIVE	TKT-29-58-M5JNFZ	\N	2026-12-12 11:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
59	att_2059	att_pub_1797153177967_59_b9rj	29	201	30	Mai 3	Trần	attendee59@ticketflow.local	ACTIVE	TKT-29-59-22K2C2	\N	2026-12-12 11:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
60	att_2060	att_pub_1797153177968_60_9pb0	30	201	31	Nam 1	Lê	attendee60@ticketflow.local	ACTIVE	TKT-30-60-I018WC	\N	2026-12-12 10:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
61	att_2061	att_pub_1797153177968_61_xlqz	31	201	32	Oanh 1	Phạm	attendee61@ticketflow.local	CANCELLED	TKT-31-61-M1BPNM	\N	2026-12-12 09:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
62	att_2062	att_pub_1797153177969_62_gtl0	31	201	32	Oanh 2	Phạm	attendee62@ticketflow.local	CANCELLED	TKT-31-62-UUVRG1	\N	2026-12-12 09:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
63	att_2063	att_pub_1797153177969_63_slsj	32	201	33	Phúc 1	Hoàng	attendee63@ticketflow.local	ACTIVE	TKT-32-63-46584J	\N	2026-12-12 08:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
64	att_2064	att_pub_1797153177969_64_r5k2	32	201	33	Phúc 2	Hoàng	attendee64@ticketflow.local	ACTIVE	TKT-32-64-TCR73K	\N	2026-12-12 08:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
65	att_2065	att_pub_1797153177970_65_t30s	32	201	33	Phúc 3	Hoàng	attendee65@ticketflow.local	ACTIVE	TKT-32-65-W4EHQP	\N	2026-12-12 08:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
66	att_2066	att_pub_1797153177971_66_kbon	33	201	34	Quang 1	Phan	attendee66@ticketflow.local	ACTIVE	TKT-33-66-C2Y0FP	\N	2026-12-12 07:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
67	att_2067	att_pub_1797153177971_67_onl7	34	201	35	Sơn 1	Vũ	attendee67@ticketflow.local	CANCELLED	TKT-34-67-C2YHXM	\N	2026-12-12 06:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
68	att_2068	att_pub_1797153177972_68_vodx	34	201	35	Sơn 2	Vũ	attendee68@ticketflow.local	CANCELLED	TKT-34-68-IS4SD0	\N	2026-12-12 06:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
69	att_2069	att_pub_1797153177973_69_w7nb	35	201	36	Thảo 1	Đặng	attendee69@ticketflow.local	ACTIVE	TKT-35-69-A5ZU3H	\N	2026-12-12 05:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
70	att_2070	att_pub_1797153177973_70_t2o0	35	201	36	Thảo 2	Đặng	attendee70@ticketflow.local	ACTIVE	TKT-35-70-8ARYH8	\N	2026-12-12 05:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
71	att_2071	att_pub_1797153177974_71_qq31	35	201	36	Thảo 3	Đặng	attendee71@ticketflow.local	ACTIVE	TKT-35-71-4YTRQ5	\N	2026-12-12 05:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
72	att_2072	att_pub_1797153177975_72_dd7m	36	201	37	Uyên 1	Bùi	attendee72@ticketflow.local	ACTIVE	TKT-36-72-OIYF6U	\N	2026-12-12 04:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
73	att_2073	att_pub_1797153177976_73_sfli	37	201	38	Việt 1	Đỗ	attendee73@ticketflow.local	ACTIVE	TKT-37-73-WCD9J3	\N	2026-12-12 03:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
74	att_2074	att_pub_1797153177976_74_1wsf	37	201	38	Việt 2	Đỗ	attendee74@ticketflow.local	ACTIVE	TKT-37-74-XKL0MK	\N	2026-12-12 03:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
75	att_2075	att_pub_1797153177977_75_h98d	38	201	39	Xuân 1	Hồ	attendee75@ticketflow.local	CANCELLED	TKT-38-75-UC1VVJ	\N	2026-12-12 02:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
76	att_2076	att_pub_1797153177977_76_gmft	38	201	39	Xuân 2	Hồ	attendee76@ticketflow.local	CANCELLED	TKT-38-76-F0CM7C	\N	2026-12-12 02:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
77	att_2077	att_pub_1797153177978_77_wfal	38	201	39	Xuân 3	Hồ	attendee77@ticketflow.local	CANCELLED	TKT-38-77-D7TSAL	\N	2026-12-12 02:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
78	att_2078	att_pub_1797153177979_78_0cc5	39	201	40	Yến 1	Ngô	attendee78@ticketflow.local	ACTIVE	TKT-39-78-VI6Q5H	\N	2026-12-12 01:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
79	att_2079	att_pub_1797153177980_79_lcm1	40	201	41	An 1	Dương	attendee79@ticketflow.local	ACTIVE	TKT-40-79-BBBR6F	\N	2026-12-12 00:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
80	att_2080	att_pub_1797153177980_80_cv7l	40	201	41	An 2	Dương	attendee80@ticketflow.local	ACTIVE	TKT-40-80-7MOD5F	\N	2026-12-12 00:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
81	att_2081	att_pub_1797153177981_81_afld	41	201	42	Bình 1	Lý	attendee81@ticketflow.local	CANCELLED	TKT-41-81-19H7NY	\N	2026-12-11 23:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
82	att_2082	att_pub_1797153177981_82_vvpj	41	201	42	Bình 2	Lý	attendee82@ticketflow.local	CANCELLED	TKT-41-82-GZ4G7M	\N	2026-12-11 23:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
83	att_2083	att_pub_1797153177981_83_t9ys	41	201	42	Bình 3	Lý	attendee83@ticketflow.local	CANCELLED	TKT-41-83-KNFP5A	\N	2026-12-11 23:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
84	att_2084	att_pub_1797153177982_84_fx5e	42	201	43	Chi 1	Nguyễn	attendee84@ticketflow.local	ACTIVE	TKT-42-84-677FTS	\N	2026-12-11 22:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
85	att_2085	att_pub_1797153177983_85_6e8s	43	201	44	Dũng 1	Trần	attendee85@ticketflow.local	ACTIVE	TKT-43-85-X9JXGD	\N	2026-12-11 21:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
86	att_2086	att_pub_1797153177983_86_bv8t	43	201	44	Dũng 2	Trần	attendee86@ticketflow.local	ACTIVE	TKT-43-86-BCU9ZU	\N	2026-12-11 21:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
87	att_2087	att_pub_1797153177983_87_8mx1	44	201	45	Em 1	Lê	attendee87@ticketflow.local	ACTIVE	TKT-44-87-T5Z47C	\N	2026-12-11 20:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
88	att_2088	att_pub_1797153177984_88_xii6	44	201	45	Em 2	Lê	attendee88@ticketflow.local	ACTIVE	TKT-44-88-2J7MD7	\N	2026-12-11 20:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
89	att_2089	att_pub_1797153177984_89_j7ny	44	201	45	Em 3	Lê	attendee89@ticketflow.local	ACTIVE	TKT-44-89-K64K0L	\N	2026-12-11 20:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
90	att_2090	att_pub_1797153177984_90_s33d	45	201	46	Giang 1	Phạm	attendee90@ticketflow.local	CANCELLED	TKT-45-90-1ZKJMV	\N	2026-12-11 19:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
91	att_2091	att_pub_1797153177985_91_f85w	46	201	47	Huy 1	Hoàng	attendee91@ticketflow.local	ACTIVE	TKT-46-91-BN60KZ	\N	2026-12-11 18:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
92	att_2092	att_pub_1797153177985_92_f92b	46	201	47	Huy 2	Hoàng	attendee92@ticketflow.local	ACTIVE	TKT-46-92-QL76GV	\N	2026-12-11 18:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
93	att_2093	att_pub_1797153177986_93_akn1	47	201	48	Khoa 1	Phan	attendee93@ticketflow.local	ACTIVE	TKT-47-93-HDDHKK	\N	2026-12-11 17:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
94	att_2094	att_pub_1797153177987_94_rg1y	47	201	48	Khoa 2	Phan	attendee94@ticketflow.local	ACTIVE	TKT-47-94-NH06LA	\N	2026-12-11 17:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
95	att_2095	att_pub_1797153177987_95_f8os	47	201	48	Khoa 3	Phan	attendee95@ticketflow.local	ACTIVE	TKT-47-95-N6IAWS	\N	2026-12-11 17:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
96	att_2096	att_pub_1797153177988_96_gksp	48	201	49	Lan 1	Vũ	attendee96@ticketflow.local	CANCELLED	TKT-48-96-VEP2OJ	\N	2026-12-11 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
97	att_2097	att_pub_1797153177988_97_h4pz	49	201	50	Mai 1	Đặng	attendee97@ticketflow.local	ACTIVE	TKT-49-97-HQAK2H	\N	2026-12-11 15:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
98	att_2098	att_pub_1797153177989_98_is4i	49	201	50	Mai 2	Đặng	attendee98@ticketflow.local	ACTIVE	TKT-49-98-F9KZUX	\N	2026-12-11 15:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
99	att_2099	att_pub_1797153177989_99_byp9	50	1	1	Nam 1	Bùi	attendee99@ticketflow.local	ACTIVE	TKT-50-99-6XOKQE	\N	2026-12-11 14:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
100	att_2100	att_pub_1797153177990_100_2aqj	50	1	1	Nam 2	Bùi	attendee100@ticketflow.local	ACTIVE	TKT-50-100-JT8TWN	\N	2026-12-11 14:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
101	att_2101	att_pub_1797153177990_101_aufv	50	1	1	Nam 3	Bùi	attendee101@ticketflow.local	ACTIVE	TKT-50-101-GZIVFD	\N	2026-12-11 14:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
102	att_2102	att_pub_1797153177991_102_2t8d	51	3	2	Oanh 1	Đỗ	attendee102@ticketflow.local	ACTIVE	TKT-51-102-FHUFIP	\N	2026-12-11 13:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
103	att_2103	att_pub_1797153177991_103_1s7r	52	5	3	Phúc 1	Hồ	attendee103@ticketflow.local	CANCELLED	TKT-52-103-ZUBT0D	\N	2026-12-11 12:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
104	att_2104	att_pub_1797153177992_104_s1c0	52	5	3	Phúc 2	Hồ	attendee104@ticketflow.local	CANCELLED	TKT-52-104-KNI2BX	\N	2026-12-11 12:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
105	att_2105	att_pub_1797153177992_105_yv0f	53	7	4	Quang 1	Ngô	attendee105@ticketflow.local	ACTIVE	TKT-53-105-RJV5VN	\N	2026-12-11 11:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
106	att_2106	att_pub_1797153177992_106_cm0n	53	7	4	Quang 2	Ngô	attendee106@ticketflow.local	ACTIVE	TKT-53-106-7S5080	\N	2026-12-11 11:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
107	att_2107	att_pub_1797153177993_107_yao1	53	7	4	Quang 3	Ngô	attendee107@ticketflow.local	ACTIVE	TKT-53-107-JYKIES	\N	2026-12-11 11:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
108	att_2108	att_pub_1797153177993_108_ypju	54	9	5	Sơn 1	Dương	attendee108@ticketflow.local	ACTIVE	TKT-54-108-FXHGQE	\N	2026-12-11 10:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
109	att_2109	att_pub_1797153177994_109_9jnk	55	11	6	Thảo 1	Lý	attendee109@ticketflow.local	CANCELLED	TKT-55-109-C1N6SP	\N	2026-12-11 09:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
110	att_2110	att_pub_1797153177994_110_dm6f	55	11	6	Thảo 2	Lý	attendee110@ticketflow.local	CANCELLED	TKT-55-110-2E9RQF	\N	2026-12-11 09:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
111	att_2111	att_pub_1797153177995_111_1dmm	56	13	7	Uyên 1	Nguyễn	attendee111@ticketflow.local	ACTIVE	TKT-56-111-I07QQL	\N	2026-12-11 08:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
112	att_2112	att_pub_1797153177995_112_bhwg	56	13	7	Uyên 2	Nguyễn	attendee112@ticketflow.local	ACTIVE	TKT-56-112-AUNIJU	\N	2026-12-11 08:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
113	att_2113	att_pub_1797153177996_113_j8s3	56	13	7	Uyên 3	Nguyễn	attendee113@ticketflow.local	ACTIVE	TKT-56-113-EO004M	\N	2026-12-11 08:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
114	att_2114	att_pub_1797153177996_114_ml4y	57	15	8	Việt 1	Trần	attendee114@ticketflow.local	ACTIVE	TKT-57-114-TODM2U	\N	2026-12-11 07:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
115	att_2115	att_pub_1797153177997_115_i29a	58	102	9	Xuân 1	Lê	attendee115@ticketflow.local	ACTIVE	TKT-58-115-S7L3EY	\N	2026-12-11 06:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
116	att_2116	att_pub_1797153177997_116_oxvz	58	102	9	Xuân 2	Lê	attendee116@ticketflow.local	ACTIVE	TKT-58-116-B34Y9U	\N	2026-12-11 06:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
117	att_2117	att_pub_1797153177998_117_m2d2	59	201	10	Yến 1	Phạm	attendee117@ticketflow.local	CANCELLED	TKT-59-117-HRWKGI	\N	2026-12-11 05:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
118	att_2118	att_pub_1797153177998_118_q939	59	201	10	Yến 2	Phạm	attendee118@ticketflow.local	CANCELLED	TKT-59-118-TXYQ3Q	\N	2026-12-11 05:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
119	att_2119	att_pub_1797153177998_119_9q5p	59	201	10	Yến 3	Phạm	attendee119@ticketflow.local	CANCELLED	TKT-59-119-YB0EQ7	\N	2026-12-11 05:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
120	att_2120	att_pub_1797153177999_120_4ymt	60	201	11	An 1	Hoàng	attendee120@ticketflow.local	ACTIVE	TKT-60-120-EO0AVU	\N	2026-12-11 04:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
121	att_2121	att_pub_1797153177999_121_5smf	61	201	12	Bình 1	Phan	attendee121@ticketflow.local	ACTIVE	TKT-61-121-9BP4GF	\N	2026-12-11 03:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
122	att_2122	att_pub_1797153177999_122_v4qh	61	201	12	Bình 2	Phan	attendee122@ticketflow.local	ACTIVE	TKT-61-122-CX2WDI	\N	2026-12-11 03:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
123	att_2123	att_pub_1797153178000_123_x896	62	201	13	Chi 1	Vũ	attendee123@ticketflow.local	CANCELLED	TKT-62-123-H0P1MO	\N	2026-12-11 02:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
124	att_2124	att_pub_1797153178000_124_yy76	62	201	13	Chi 2	Vũ	attendee124@ticketflow.local	CANCELLED	TKT-62-124-XZDX5A	\N	2026-12-11 02:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
125	att_2125	att_pub_1797153178000_125_fq25	62	201	13	Chi 3	Vũ	attendee125@ticketflow.local	CANCELLED	TKT-62-125-HZANCH	\N	2026-12-11 02:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
126	att_2126	att_pub_1797153178001_126_96ia	63	201	14	Dũng 1	Đặng	attendee126@ticketflow.local	ACTIVE	TKT-63-126-VRDN1D	\N	2026-12-11 01:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
127	att_2127	att_pub_1797153178002_127_yz3d	64	201	15	Em 1	Bùi	attendee127@ticketflow.local	ACTIVE	TKT-64-127-H2US96	\N	2026-12-11 00:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
128	att_2128	att_pub_1797153178002_128_g9uy	64	201	15	Em 2	Bùi	attendee128@ticketflow.local	ACTIVE	TKT-64-128-2STZLY	\N	2026-12-11 00:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
129	att_2129	att_pub_1797153178003_129_r1ns	65	201	16	Giang 1	Đỗ	attendee129@ticketflow.local	ACTIVE	TKT-65-129-2XK0KL	\N	2026-12-10 23:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
130	att_2130	att_pub_1797153178003_130_sc02	65	201	16	Giang 2	Đỗ	attendee130@ticketflow.local	ACTIVE	TKT-65-130-SZJOLH	\N	2026-12-10 23:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
131	att_2131	att_pub_1797153178003_131_qlul	65	201	16	Giang 3	Đỗ	attendee131@ticketflow.local	ACTIVE	TKT-65-131-6YCX7I	\N	2026-12-10 23:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
132	att_2132	att_pub_1797153178005_132_5a10	66	201	17	Huy 1	Hồ	attendee132@ticketflow.local	CANCELLED	TKT-66-132-MK6TTU	\N	2026-12-10 22:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
133	att_2133	att_pub_1797153178006_133_mqr8	67	201	18	Khoa 1	Ngô	attendee133@ticketflow.local	ACTIVE	TKT-67-133-02L9E7	\N	2026-12-10 21:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
134	att_2134	att_pub_1797153178006_134_p9vg	67	201	18	Khoa 2	Ngô	attendee134@ticketflow.local	ACTIVE	TKT-67-134-CKZFBM	\N	2026-12-10 21:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
135	att_2135	att_pub_1797153178006_135_m8hb	68	201	19	Lan 1	Dương	attendee135@ticketflow.local	ACTIVE	TKT-68-135-HCOR70	\N	2026-12-10 20:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
136	att_2136	att_pub_1797153178007_136_bsq7	68	201	19	Lan 2	Dương	attendee136@ticketflow.local	ACTIVE	TKT-68-136-G54LX6	\N	2026-12-10 20:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
137	att_2137	att_pub_1797153178007_137_a14b	68	201	19	Lan 3	Dương	attendee137@ticketflow.local	ACTIVE	TKT-68-137-Z3VXMA	\N	2026-12-10 20:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
138	att_2138	att_pub_1797153178008_138_xtr9	69	201	20	Mai 1	Lý	attendee138@ticketflow.local	CANCELLED	TKT-69-138-VL49OS	\N	2026-12-10 19:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
139	att_2139	att_pub_1797153178008_139_o8fv	70	201	21	Nam 1	Nguyễn	attendee139@ticketflow.local	ACTIVE	TKT-70-139-6UTWCC	\N	2026-12-10 18:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
140	att_2140	att_pub_1797153178009_140_qkc1	70	201	21	Nam 2	Nguyễn	attendee140@ticketflow.local	ACTIVE	TKT-70-140-WB02H4	\N	2026-12-10 18:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
141	att_2141	att_pub_1797153178009_141_r43f	71	201	22	Oanh 1	Trần	attendee141@ticketflow.local	ACTIVE	TKT-71-141-GGU9FN	\N	2026-12-10 17:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
142	att_2142	att_pub_1797153178009_142_o2tf	71	201	22	Oanh 2	Trần	attendee142@ticketflow.local	ACTIVE	TKT-71-142-GFR4PS	\N	2026-12-10 17:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
143	att_2143	att_pub_1797153178009_143_segk	71	201	22	Oanh 3	Trần	attendee143@ticketflow.local	ACTIVE	TKT-71-143-AUOMGM	\N	2026-12-10 17:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
144	att_2144	att_pub_1797153178010_144_myz7	72	201	23	Phúc 1	Lê	attendee144@ticketflow.local	ACTIVE	TKT-72-144-FUC26J	\N	2026-12-10 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
145	att_2145	att_pub_1797153178011_145_xwb2	73	201	24	Quang 1	Phạm	attendee145@ticketflow.local	CANCELLED	TKT-73-145-1IW85G	\N	2026-12-10 15:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
146	att_2146	att_pub_1797153178011_146_js1q	73	201	24	Quang 2	Phạm	attendee146@ticketflow.local	CANCELLED	TKT-73-146-M7KNDP	\N	2026-12-10 15:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
147	att_2147	att_pub_1797153178011_147_3rnr	74	201	25	Sơn 1	Hoàng	attendee147@ticketflow.local	ACTIVE	TKT-74-147-C57AD0	\N	2026-12-10 14:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
148	att_2148	att_pub_1797153178012_148_ujt0	74	201	25	Sơn 2	Hoàng	attendee148@ticketflow.local	ACTIVE	TKT-74-148-TUNKQ3	\N	2026-12-10 14:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
149	att_2149	att_pub_1797153178012_149_qxlk	74	201	25	Sơn 3	Hoàng	attendee149@ticketflow.local	ACTIVE	TKT-74-149-0RED4W	\N	2026-12-10 14:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
150	att_2150	att_pub_1797153178012_150_t1fq	75	201	26	Thảo 1	Phan	attendee150@ticketflow.local	ACTIVE	TKT-75-150-3Z3SIO	\N	2026-12-10 13:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
151	att_2151	att_pub_1797153178013_151_xex2	76	201	27	Uyên 1	Vũ	attendee151@ticketflow.local	CANCELLED	TKT-76-151-M6NY3E	\N	2026-12-10 12:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
152	att_2152	att_pub_1797153178013_152_4qbs	76	201	27	Uyên 2	Vũ	attendee152@ticketflow.local	CANCELLED	TKT-76-152-O0GD0J	\N	2026-12-10 12:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
153	att_2153	att_pub_1797153178014_153_xjbg	77	201	28	Việt 1	Đặng	attendee153@ticketflow.local	ACTIVE	TKT-77-153-IGXE62	\N	2026-12-10 11:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
154	att_2154	att_pub_1797153178014_154_g6ur	77	201	28	Việt 2	Đặng	attendee154@ticketflow.local	ACTIVE	TKT-77-154-VDQUNZ	\N	2026-12-10 11:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
155	att_2155	att_pub_1797153178014_155_83y5	77	201	28	Việt 3	Đặng	attendee155@ticketflow.local	ACTIVE	TKT-77-155-3K4DA0	\N	2026-12-10 11:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
156	att_2156	att_pub_1797153178015_156_zlkq	78	201	29	Xuân 1	Bùi	attendee156@ticketflow.local	ACTIVE	TKT-78-156-PZR2JX	\N	2026-12-10 10:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
157	att_2157	att_pub_1797153178015_157_li7g	79	201	30	Yến 1	Đỗ	attendee157@ticketflow.local	ACTIVE	TKT-79-157-31WDTB	\N	2026-12-10 09:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
158	att_2158	att_pub_1797153178016_158_gf9q	79	201	30	Yến 2	Đỗ	attendee158@ticketflow.local	ACTIVE	TKT-79-158-FHRCI6	\N	2026-12-10 09:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
159	att_2159	att_pub_1797153178016_159_9chc	80	201	31	An 1	Hồ	attendee159@ticketflow.local	CANCELLED	TKT-80-159-CFE3TC	\N	2026-12-10 08:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
160	att_2160	att_pub_1797153178016_160_jaes	80	201	31	An 2	Hồ	attendee160@ticketflow.local	CANCELLED	TKT-80-160-X158NK	\N	2026-12-10 08:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
161	att_2161	att_pub_1797153178017_161_phck	80	201	31	An 3	Hồ	attendee161@ticketflow.local	CANCELLED	TKT-80-161-91BQK9	\N	2026-12-10 08:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
162	att_2162	att_pub_1797153178018_162_jpgz	81	201	32	Bình 1	Ngô	attendee162@ticketflow.local	ACTIVE	TKT-81-162-SQ398J	\N	2026-12-10 07:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
163	att_2163	att_pub_1797153178018_163_csaf	82	201	33	Chi 1	Dương	attendee163@ticketflow.local	ACTIVE	TKT-82-163-BR3VW9	\N	2026-12-10 06:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
164	att_2164	att_pub_1797153178019_164_6nbq	82	201	33	Chi 2	Dương	attendee164@ticketflow.local	ACTIVE	TKT-82-164-C1UNT0	\N	2026-12-10 06:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
165	att_2165	att_pub_1797153178019_165_yhst	83	201	34	Dũng 1	Lý	attendee165@ticketflow.local	CANCELLED	TKT-83-165-61M3KB	\N	2026-12-10 05:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
166	att_2166	att_pub_1797153178020_166_ksna	83	201	34	Dũng 2	Lý	attendee166@ticketflow.local	CANCELLED	TKT-83-166-PGIRPQ	\N	2026-12-10 05:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
167	att_2167	att_pub_1797153178020_167_dbvh	83	201	34	Dũng 3	Lý	attendee167@ticketflow.local	CANCELLED	TKT-83-167-A1WU5H	\N	2026-12-10 05:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
168	att_2168	att_pub_1797153178020_168_82pq	84	201	35	Em 1	Nguyễn	attendee168@ticketflow.local	ACTIVE	TKT-84-168-YTYHNN	\N	2026-12-10 04:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
169	att_2169	att_pub_1797153178021_169_gm22	85	201	36	Giang 1	Trần	attendee169@ticketflow.local	ACTIVE	TKT-85-169-GL0MRC	\N	2026-12-10 03:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
170	att_2170	att_pub_1797153178021_170_zxz1	85	201	36	Giang 2	Trần	attendee170@ticketflow.local	ACTIVE	TKT-85-170-LKCO13	\N	2026-12-10 03:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
\.


--
-- Data for Name: audit_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.audit_logs (id, actor_id, actor_email, actor_role, action, target_type, target_id, old_values, new_values, ip_address, user_agent, created_at) FROM stdin;
\.


--
-- Data for Name: escrow_accounts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.escrow_accounts (event_id, gross_revenue, refunded_amount, current_balance, commission_held, payout_status, updated_at, deficit_amount, deficit_occurred_at) FROM stdin;
54	0.00	0.00	0.00	0.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
29	850000.00	0.00	807500.00	42500.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
4	1150000.00	250000.00	842500.00	57500.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
34	0.00	0.00	0.00	0.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
51	0.00	0.00	0.00	0.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
52	0.00	0.00	0.00	0.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
10	1150000.00	900000.00	192500.00	57500.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
35	250000.00	0.00	237500.00	12500.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
45	900000.00	0.00	855000.00	45000.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
6	0.00	0.00	0.00	0.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
39	900000.00	900000.00	0.00	45000.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
36	1500000.00	0.00	1425000.00	75000.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
31	1150000.00	900000.00	192500.00	57500.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
50	600000.00	0.00	570000.00	30000.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
14	250000.00	0.00	237500.00	12500.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
22	1150000.00	0.00	1092500.00	57500.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
13	0.00	0.00	0.00	0.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
2	850000.00	0.00	807500.00	42500.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
16	1150000.00	0.00	1092500.00	57500.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
44	600000.00	0.00	570000.00	30000.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
11	850000.00	600000.00	207500.00	42500.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
42	0.00	0.00	0.00	0.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
41	0.00	0.00	0.00	0.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
46	250000.00	250000.00	0.00	12500.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
40	250000.00	0.00	237500.00	12500.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
43	250000.00	0.00	237500.00	12500.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
53	0.00	0.00	0.00	0.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
32	850000.00	600000.00	207500.00	42500.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
9	1500000.00	0.00	1425000.00	75000.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
7	900000.00	0.00	855000.00	45000.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
38	600000.00	0.00	570000.00	30000.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
15	1500000.00	0.00	1425000.00	75000.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
48	0.00	0.00	0.00	0.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
26	600000.00	0.00	570000.00	30000.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
12	900000.00	0.00	855000.00	45000.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
24	1500000.00	600000.00	825000.00	75000.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
19	250000.00	0.00	237500.00	12500.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
25	1150000.00	250000.00	842500.00	57500.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
30	1500000.00	0.00	1425000.00	75000.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
21	600000.00	0.00	570000.00	30000.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
49	0.00	0.00	0.00	0.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
47	600000.00	0.00	570000.00	30000.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
3	1500000.00	600000.00	825000.00	75000.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
17	850000.00	250000.00	557500.00	42500.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
37	250000.00	0.00	237500.00	12500.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
28	900000.00	0.00	855000.00	45000.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
20	0.00	0.00	0.00	0.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
33	900000.00	0.00	855000.00	45000.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
1	900000.00	0.00	855000.00	45000.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
5	600000.00	0.00	570000.00	30000.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
18	1500000.00	900000.00	525000.00	75000.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
27	0.00	0.00	0.00	0.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
23	850000.00	0.00	807500.00	42500.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
8	850000.00	0.00	807500.00	42500.00	HOLDING	2026-12-13 16:12:57.637163+07	0.00	\N
\.


--
-- Data for Name: escrow_deficit_ledger; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.escrow_deficit_ledger (id, event_id, order_id, refund_request_id, refund_amount, balance_before, balance_after, shortage_amount, reason, created_at) FROM stdin;
\.


--
-- Data for Name: event_media_assets; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.event_media_assets (id, account_id, event_id, bucket, storage_path, public_url, media_type, original_filename, mime_type, size_bytes, width, height, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: event_settings; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.event_settings (id, event_id, require_attendee_details, order_timeout_in_minutes, created_at, updated_at, deleted_at) FROM stdin;
1	1	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
2	2	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
3	3	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
4	4	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
5	5	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
6	6	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
7	7	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
8	8	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
9	9	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
10	10	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
11	11	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
12	12	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
13	13	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
14	14	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
15	15	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
16	16	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
17	17	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
18	18	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
19	19	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
20	20	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
21	21	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
22	22	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
23	23	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
24	24	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
25	25	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
26	26	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
27	27	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
28	28	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
29	29	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
30	30	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
31	31	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
32	32	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
33	33	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
34	34	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
35	35	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
36	36	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
37	37	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
38	38	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
39	39	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
40	40	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
41	41	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
42	42	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
43	43	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
44	44	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
45	45	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
46	46	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
47	47	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
48	48	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
49	49	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
50	50	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
51	51	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
52	52	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
53	53	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
54	54	t	15	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
\.


--
-- Data for Name: events; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.events (id, short_id, account_id, organizer_id, user_id, title, slug, description, status, type, category, currency, timezone, location, location_details, start_date, end_date, ticket_quantity_available, created_at, updated_at, deleted_at, province_code, location_name, tags, refund_policy, commission_rate, pdf_attachments, cover, banner) FROM stdin;
2	event-2	2	2	2	Saigon Jazz Night	event-2	<p>A seated evening of quartet sets, vinyl interludes, and a late trumpet encore on the Saigon riverfront.</p><ul><li>Doors 19:00</li><li>Two sets, no standing pit</li></ul>	LIVE	SINGLE	MUSIC	VND	Asia/Ho_Chi_Minh	Riverside Palace — 360D Bến Vân Đồn, Phường 1, Quận 4, TP. Hồ Chí Minh	{"tags": ["MUSIC", "TicketFlow", "Sự kiện nổi bật"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/002/cover.webp", "venue": "Riverside Palace", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/002/banner.webp", "map_query": "Riverside Palace, 360D Bến Vân Đồn, Phường 1, Quận 4, TP. Hồ Chí Minh", "venue_name": "Riverside Palace", "blog_blocks": [{"text": "<p>A seated evening of quartet sets, vinyl interludes, and a late trumpet encore on the Saigon riverfront.</p><ul><li>Doors 19:00</li><li>Two sets, no standing pit</li></ul>", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:30", "title": "Đón tiếp khách tham dự"}, {"time": "09:30", "title": "Phiên thảo luận chính"}, {"time": "16:30", "title": "Bế mạc & Giao lưu"}]}], "checkin_note": "Mở cửa check-in từ 18:30 tại sảnh tầng 1.", "location_name": "Riverside Palace", "province_code": "HCM", "province_name": "TP. Hồ Chí Minh", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 7, "min_days_before_event": 3}, "street_address": "360D Bến Vân Đồn, Phường 1, Quận 4", "pdf_attachments": [{"id": "att_2_1", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_002.pdf", "size": "1.4 MB", "title": "Cẩm nang tham dự sự kiện (PDF)", "filename": "document_002.pdf", "uploaded_at": "2026-12-13T09:12:57.846Z"}]}	2027-01-03 19:00:00+07	2027-01-03 23:00:00+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.101103+07	\N	HCM	Riverside Palace	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/002/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/002/banner.webp
4	event-4	2	2	2	Indie Film Weekend	event-4	<p>Four features, two shorts blocks, and a director conversation under a single weekend pass.</p><p>Seats are numbered. Late entry waits for the next reel.</p>	LIVE	SINGLE	FILM	VND	Asia/Ho_Chi_Minh	Trung tâm Chiếu phim Quốc gia (NCC) — 87 Láng Hạ, Thành Công, Ba Đình, Hà Nội	{"tags": ["FILM", "TicketFlow", "Sự kiện nổi bật"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/004/cover.webp", "venue": "Trung tâm Chiếu phim Quốc gia (NCC)", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/004/banner.webp", "map_query": "Trung tâm Chiếu phim Quốc gia (NCC), 87 Láng Hạ, Thành Công, Ba Đình, Hà Nội", "venue_name": "Trung tâm Chiếu phim Quốc gia (NCC)", "blog_blocks": [{"text": "<p>Four features, two shorts blocks, and a director conversation under a single weekend pass.</p><p>Seats are numbered. Late entry waits for the next reel.</p>", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:30", "title": "Đón tiếp khách tham dự"}, {"time": "09:30", "title": "Phiên thảo luận chính"}, {"time": "16:30", "title": "Bế mạc & Giao lưu"}]}], "checkin_note": "Quét mã QR tại sảnh tầng 2 trước suất chiếu.", "location_name": "Trung tâm Chiếu phim Quốc gia (NCC)", "province_code": "HN", "province_name": "Hà Nội", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 7, "min_days_before_event": 3}, "street_address": "87 Láng Hạ, Thành Công, Ba Đình", "pdf_attachments": [{"id": "att_4_1", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_004.pdf", "size": "1.4 MB", "title": "Cẩm nang tham dự sự kiện (PDF)", "filename": "document_004.pdf", "uploaded_at": "2026-12-13T09:12:57.848Z"}]}	2027-01-17 15:00:00+07	2027-01-19 01:00:00+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.102757+07	\N	HN	Trung tâm Chiếu phim Quốc gia (NCC)	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/004/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/004/banner.webp
6	event-6	2	2	2	Midnight EDM Flash Sale	event-6	<p>One warehouse, three rooms, and a deliberately small floor allocation.</p><p>When the last ticket is held, the next buyer gets a sold-out response. No oversell.</p>	LIVE	SINGLE	MUSIC	VND	Asia/Ho_Chi_Minh	Cảng Sài Gòn — Kho 9 (Warehouse 9) — 5 Nguyễn Tất Thành, Phường 12, Quận 4, TP. Hồ Chí Minh	{"tags": ["MUSIC", "TicketFlow", "Sự kiện nổi bật"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/006/cover.webp", "venue": "Cảng Sài Gòn — Kho 9 (Warehouse 9)", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/006/banner.webp", "map_query": "Cảng Sài Gòn — Kho 9 (Warehouse 9), 5 Nguyễn Tất Thành, Phường 12, Quận 4, TP. Hồ Chí Minh", "venue_name": "Cảng Sài Gòn — Kho 9 (Warehouse 9)", "blog_blocks": [{"text": "<p>One warehouse, three rooms, and a deliberately small floor allocation.</p><p>When the last ticket is held, the next buyer gets a sold-out response. No oversell.</p>", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:30", "title": "Đón tiếp khách tham dự"}, {"time": "09:30", "title": "Phiên thảo luận chính"}, {"time": "16:30", "title": "Bế mạc & Giao lưu"}]}], "checkin_note": "Xuất trình QR đổi vòng tay phát sáng tại cổng an ninh số 2.", "location_name": "Cảng Sài Gòn — Kho 9 (Warehouse 9)", "province_code": "HCM", "province_name": "TP. Hồ Chí Minh", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 7, "min_days_before_event": 3}, "street_address": "5 Nguyễn Tất Thành, Phường 12, Quận 4", "pdf_attachments": [{"id": "att_6_1", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_006.pdf", "size": "1.4 MB", "title": "Cẩm nang tham dự sự kiện (PDF)", "filename": "document_006.pdf", "uploaded_at": "2026-12-13T09:12:57.849Z"}]}	2027-01-31 22:00:00+07	2027-02-01 11:00:00+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.103613+07	\N	HCM	Cảng Sài Gòn — Kho 9 (Warehouse 9)	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/006/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/006/banner.webp
7	event-7	2	2	2	Startup Pitch Night	event-7	<p>Eight founders, five minutes each, and a room of operators who actually stay for the questions.</p><p>Audience seats are free. Founder badges include rehearsal time.</p>	LIVE	SINGLE	BUSINESS	VND	Asia/Ho_Chi_Minh	Không gian Khởi nghiệp The Hive Đà Nẵng — 179 Trần Hưng Đạo, An Hải Bắc, Sơn Trà, Đà Nẵng	{"tags": ["BUSINESS", "TicketFlow", "Sự kiện nổi bật"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/007/cover.webp", "venue": "Không gian Khởi nghiệp The Hive Đà Nẵng", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/007/banner.webp", "map_query": "Không gian Khởi nghiệp The Hive Đà Nẵng, 179 Trần Hưng Đạo, An Hải Bắc, Sơn Trà, Đà Nẵng", "venue_name": "Không gian Khởi nghiệp The Hive Đà Nẵng", "blog_blocks": [{"text": "<p>Eight founders, five minutes each, and a room of operators who actually stay for the questions.</p><p>Audience seats are free. Founder badges include rehearsal time.</p>", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:30", "title": "Đón tiếp khách tham dự"}, {"time": "09:30", "title": "Phiên thảo luận chính"}, {"time": "16:30", "title": "Bế mạc & Giao lưu"}]}], "checkin_note": "Sảnh lễ tân tầng 3 — hỗ trợ giữ xe tầng trệt miễn phí.", "location_name": "Không gian Khởi nghiệp The Hive Đà Nẵng", "province_code": "DN", "province_name": "Đà Nẵng", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 7, "min_days_before_event": 3}, "street_address": "179 Trần Hưng Đạo, An Hải Bắc, Sơn Trà", "pdf_attachments": [{"id": "att_7_1", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_007.pdf", "size": "1.4 MB", "title": "Cẩm nang tham dự sự kiện (PDF)", "filename": "document_007.pdf", "uploaded_at": "2026-12-13T09:12:57.850Z"}]}	2027-02-11 18:00:00+07	2027-02-11 22:00:00+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.104192+07	\N	DN	Không gian Khởi nghiệp The Hive Đà Nẵng	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/007/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/007/banner.webp
8	event-8	2	2	2	UX Studio Workshop	event-8	<p>A full-day critique studio: research walls, interface redlines, and a printed take-home brief.</p><p>Student pricing is a separate tier with the same seat.</p>	LIVE	SINGLE	DESIGN	VND	Asia/Ho_Chi_Minh	Design Hall Saigon — 38 Trần Cao Vân, Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh	{"tags": ["DESIGN", "TicketFlow", "Sự kiện nổi bật"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/008/cover.webp", "venue": "Design Hall Saigon", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/008/banner.webp", "map_query": "Design Hall Saigon, 38 Trần Cao Vân, Võ Thị Sáu, Quận 3, TP. Hồ Chí Minh", "venue_name": "Design Hall Saigon", "blog_blocks": [{"text": "<p>A full-day critique studio: research walls, interface redlines, and a printed take-home brief.</p><p>Student pricing is a separate tier with the same seat.</p>", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:30", "title": "Đón tiếp khách tham dự"}, {"time": "09:30", "title": "Phiên thảo luận chính"}, {"time": "16:30", "title": "Bế mạc & Giao lưu"}]}], "checkin_note": "Mang theo laptop đã sạc pin; có khu vực trà bánh từ 08:30.", "location_name": "Design Hall Saigon", "province_code": "HCM", "province_name": "TP. Hồ Chí Minh", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 7, "min_days_before_event": 3}, "street_address": "38 Trần Cao Vân, Võ Thị Sáu, Quận 3", "pdf_attachments": [{"id": "att_8_1", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_008.pdf", "size": "1.4 MB", "title": "Cẩm nang tham dự sự kiện (PDF)", "filename": "document_008.pdf", "uploaded_at": "2026-12-13T09:12:57.851Z"}]}	2027-02-26 09:00:00+07	2027-02-26 17:00:00+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.10478+07	\N	HCM	Design Hall Saigon	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/008/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/008/banner.webp
9	tech-conf-2026	2	2	2	Tech Conference 2026	tech-conf-2026	Premier developer conference on cloud, AI and distributed systems.	LIVE	SINGLE	TECH	VND	Asia/Ho_Chi_Minh	GEM Center — 8 Nguyễn Bỉnh Khiêm, Đa Kao, Quận 1, TP. Hồ Chí Minh	{"venue": "GEM Center", "map_query": "GEM Center, 8 Nguyễn Bỉnh Khiêm, Đa Kao, Quận 1, TP. Hồ Chí Minh", "venue_name": "GEM Center", "checkin_note": "Check-in tại sảnh Castor tầng 3 từ 08:00.", "location_name": "GEM Center", "province_code": "HCM", "province_name": "TP. Hồ Chí Minh", "street_address": "8 Nguyễn Bỉnh Khiêm, Đa Kao, Quận 1"}	2027-01-02 16:12:57.637163+07	2027-01-04 16:12:57.637163+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.105361+07	\N	HCM	GEM Center	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	\N	\N
10	ev-10-hanoi-ai-cloud-expo-2026	2	2	2	Hanoi AI & Cloud Expo 2026	hanoi-ai-cloud-expo-2026	<p>Hanoi AI & Cloud Expo 2026 diễn ra tại Trung tâm Hội nghị Quốc gia, Hà Nội, Hà Nội. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	TECH	VND	Asia/Ho_Chi_Minh	Trung tâm Hội nghị Quốc gia (NCC) — Cổng số 1, Đại lộ Thăng Long, Mễ Trì, Nam Từ Liêm, Hà Nội	{"tags": ["TECH", "Hà Nội", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/010/cover.webp", "venue": "Trung tâm Hội nghị Quốc gia (NCC)", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/010/banner.webp", "map_query": "Trung tâm Hội nghị Quốc gia (NCC), Cổng số 1, Đại lộ Thăng Long, Mễ Trì, Nam Từ Liêm, Hà Nội", "venue_name": "Trung tâm Hội nghị Quốc gia (NCC)", "blog_blocks": [{"text": "Tổng quan về Hanoi AI & Cloud Expo 2026", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Hanoi AI & Cloud Expo 2026 tổ chức tại Trung tâm Hội nghị Quốc gia, Hà Nội, Hà Nội. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Gửi xe qua Cổng A Đại lộ Thăng Long, di chuyển vào Phòng Khánh tiết tầng 2.", "location_name": "Trung tâm Hội nghị Quốc gia (NCC)", "province_code": "HN", "province_name": "Hà Nội", "refund_policy": {"allow_refund": false, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "Cổng số 1, Đại lộ Thăng Long, Mễ Trì, Nam Từ Liêm", "pdf_attachments": [{"id": "att_10_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_010.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Hanoi AI & Cloud Expo 2026 (PDF)", "filename": "document_010.pdf", "uploaded_at": "2026-12-13T09:12:57.864Z"}]}	2026-12-15 16:12:57.864+07	2026-12-17 16:12:57.864+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.105725+07	\N	HN	Trung tâm Hội nghị Quốc gia (NCC)	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/010/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/010/banner.webp
12	ev-12-da-nang-beach-volleyball	2	2	2	Da Nang Beach Volleyball Open	da-nang-beach-volleyball-open	<p>Da Nang Beach Volleyball Open diễn ra tại Cung Thể thao Tiên Sơn, Đà Nẵng, Đà Nẵng. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	SPORTS	VND	Asia/Ho_Chi_Minh	Công viên Biển Đông (Bãi biển Mỹ Khê) — Đường Võ Nguyên Giáp, Phước Mỹ, Sơn Trà, Đà Nẵng	{"tags": ["SPORTS", "Đà Nẵng", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/012/cover.webp", "venue": "Công viên Biển Đông (Bãi biển Mỹ Khê)", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/012/banner.webp", "map_query": "Công viên Biển Đông (Bãi biển Mỹ Khê), Đường Võ Nguyên Giáp, Phước Mỹ, Sơn Trà, Đà Nẵng", "venue_name": "Công viên Biển Đông (Bãi biển Mỹ Khê)", "blog_blocks": [{"text": "Tổng quan về Da Nang Beach Volleyball Open", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Da Nang Beach Volleyball Open tổ chức tại Cung Thể thao Tiên Sơn, Đà Nẵng, Đà Nẵng. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Khu vực khán đài cát số 1 đối diện tượng đài Mẹ Âu Cơ.", "location_name": "Công viên Biển Đông (Bãi biển Mỹ Khê)", "province_code": "DN", "province_name": "Đà Nẵng", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "Đường Võ Nguyên Giáp, Phước Mỹ, Sơn Trà", "pdf_attachments": [{"id": "att_12_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_012.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Da Nang Beach Volleyball Open (PDF)", "filename": "document_012.pdf", "uploaded_at": "2026-12-13T09:12:57.867Z"}]}	2026-12-21 16:12:57.867+07	2026-12-23 16:12:57.867+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.106482+07	\N	DN	Công viên Biển Đông (Bãi biển Mỹ Khê)	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/012/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/012/banner.webp
13	ev-13-hue-heritage-film-festiv	2	2	2	Hue Heritage Film Festival	hue-heritage-film-festival	<p>Hue Heritage Film Festival diễn ra tại Nhà hát Lớn Hải Phòng, Hải Phòng. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	FILM	VND	Asia/Ho_Chi_Minh	Rạp Đông Ba & Trung tâm Văn hóa Điện ảnh Huế — 41A Hùng Vương, Phú Hội, TP. Huế, Thừa Thiên Huế	{"tags": ["FILM", "Hải Phòng", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/013/cover.webp", "venue": "Rạp Đông Ba & Trung tâm Văn hóa Điện ảnh Huế", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/013/banner.webp", "map_query": "Rạp Đông Ba & Trung tâm Văn hóa Điện ảnh Huế, 41A Hùng Vương, Phú Hội, TP. Huế, Thừa Thiên Huế", "venue_name": "Rạp Đông Ba & Trung tâm Văn hóa Điện ảnh Huế", "blog_blocks": [{"text": "Tổng quan về Hue Heritage Film Festival", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Hue Heritage Film Festival tổ chức tại Nhà hát Lớn Hải Phòng, Hải Phòng. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Đổi thẻ khán giả và lịch chiếu bản cứng tại quầy lễ tân.", "location_name": "Rạp Đông Ba & Trung tâm Văn hóa Điện ảnh Huế", "province_code": "TTH", "province_name": "Thừa Thiên Huế", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "41A Hùng Vương, Phú Hội, TP. Huế", "pdf_attachments": [{"id": "att_13_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_013.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Hue Heritage Film Festival (PDF)", "filename": "document_013.pdf", "uploaded_at": "2026-12-13T09:12:57.869Z"}]}	2026-12-24 16:12:57.869+07	2026-12-26 16:12:57.869+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.106936+07	\N	TTH	Rạp Đông Ba & Trung tâm Văn hóa Điện ảnh Huế	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/013/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/013/banner.webp
15	ev-15-nha-trang-ocean-edm-fest	2	2	2	Nha Trang Ocean EDM Festival	nha-trang-ocean-edm-festival	<p>Nha Trang Ocean EDM Festival diễn ra tại Trung tâm Hội nghị Diamond Bay, Nha Trang, Khánh Hòa (Nha Trang). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	BUSINESS	VND	Asia/Ho_Chi_Minh	Quảng trường 2 tháng 4 Nha Trang — 46 Trần Phú, Lộc Thọ, TP. Nha Trang, Khánh Hòa (Nha Trang)	{"tags": ["BUSINESS", "Khánh Hòa (Nha Trang)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/015/cover.webp", "venue": "Quảng trường 2 tháng 4 Nha Trang", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/015/banner.webp", "map_query": "Quảng trường 2 tháng 4 Nha Trang, 46 Trần Phú, Lộc Thọ, TP. Nha Trang, Khánh Hòa (Nha Trang)", "venue_name": "Quảng trường 2 tháng 4 Nha Trang", "blog_blocks": [{"text": "Tổng quan về Nha Trang Ocean EDM Festival", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Nha Trang Ocean EDM Festival tổ chức tại Trung tâm Hội nghị Diamond Bay, Nha Trang, Khánh Hòa (Nha Trang). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Cổng VIP & Fan Zone ở hướng đường Lê Thánh Tôn rẽ vào.", "location_name": "Quảng trường 2 tháng 4 Nha Trang", "province_code": "KH", "province_name": "Khánh Hòa (Nha Trang)", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "46 Trần Phú, Lộc Thọ, TP. Nha Trang", "pdf_attachments": [{"id": "att_15_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_015.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Nha Trang Ocean EDM Festival (PDF)", "filename": "document_015.pdf", "uploaded_at": "2026-12-13T09:12:57.872Z"}]}	2026-12-30 16:12:57.872+07	2027-01-01 16:12:57.872+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.108035+07	\N	KH	Quảng trường 2 tháng 4 Nha Trang	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/015/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/015/banner.webp
16	ev-16-dalat-pine-acoustic-suns	2	2	2	Dalat Pine Acoustic Sunset	dalat-pine-acoustic-sunset	<p>Dalat Pine Acoustic Sunset diễn ra tại Quảng trường Lâm Viên, Đà Lạt, Lâm Đồng (Đà Lạt). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	DESIGN	VND	Asia/Ho_Chi_Minh	Khu du lịch Thung Lũng Tình Yêu — Đồi Thông Mơ — 7 Mai Anh Đào, Phường 8, TP. Đà Lạt, Lâm Đồng (Đà Lạt)	{"tags": ["DESIGN", "Lâm Đồng (Đà Lạt)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/016/cover.webp", "venue": "Khu du lịch Thung Lũng Tình Yêu — Đồi Thông Mơ", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/016/banner.webp", "map_query": "Khu du lịch Thung Lũng Tình Yêu — Đồi Thông Mơ, 7 Mai Anh Đào, Phường 8, TP. Đà Lạt, Lâm Đồng (Đà Lạt)", "venue_name": "Khu du lịch Thung Lũng Tình Yêu — Đồi Thông Mơ", "blog_blocks": [{"text": "Tổng quan về Dalat Pine Acoustic Sunset", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Dalat Pine Acoustic Sunset tổ chức tại Quảng trường Lâm Viên, Đà Lạt, Lâm Đồng (Đà Lạt). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Nên mang áo ấm; xe điện trung chuyển miễn phí từ cổng chính.", "location_name": "Khu du lịch Thung Lũng Tình Yêu — Đồi Thông Mơ", "province_code": "LD", "province_name": "Lâm Đồng (Đà Lạt)", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "7 Mai Anh Đào, Phường 8, TP. Đà Lạt", "pdf_attachments": [{"id": "att_16_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_016.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Dalat Pine Acoustic Sunset (PDF)", "filename": "document_016.pdf", "uploaded_at": "2026-12-13T09:12:57.873Z"}]}	2027-01-02 16:12:57.873+07	2027-01-04 16:12:57.873+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.108496+07	\N	LD	Khu du lịch Thung Lũng Tình Yêu — Đồi Thông Mơ	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/016/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/016/banner.webp
17	ev-17-vung-tau-sunset-run-21k	2	2	2	Vung Tau Sunset Run 21K	vung-tau-sunset-run-21k	<p>Vung Tau Sunset Run 21K diễn ra tại Trung tâm Văn hóa Thông tin Huế, Lê Lợi, Thừa Thiên Huế. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	FOOD	VND	Asia/Ho_Chi_Minh	Công viên Bãi Sau (Thùy Vân) — 155 Thùy Vân, Thắng Tam, TP. Vũng Tàu, Bà Rịa - Vũng Tàu	{"tags": ["FOOD", "Thừa Thiên Huế", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/017/cover.webp", "venue": "Công viên Bãi Sau (Thùy Vân)", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/017/banner.webp", "map_query": "Công viên Bãi Sau (Thùy Vân), 155 Thùy Vân, Thắng Tam, TP. Vũng Tàu, Bà Rịa - Vũng Tàu", "venue_name": "Công viên Bãi Sau (Thùy Vân)", "blog_blocks": [{"text": "Tổng quan về Vung Tau Sunset Run 21K", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Vung Tau Sunset Run 21K tổ chức tại Trung tâm Văn hóa Thông tin Huế, Lê Lợi, Thừa Thiên Huế. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Cổng xuất phát đặt cạnh Quảng trường Cột Cờ Bãi Sau.", "location_name": "Công viên Bãi Sau (Thùy Vân)", "province_code": "VT", "province_name": "Bà Rịa - Vũng Tàu", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "155 Thùy Vân, Thắng Tam, TP. Vũng Tàu", "pdf_attachments": [{"id": "att_17_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_017.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Vung Tau Sunset Run 21K (PDF)", "filename": "document_017.pdf", "uploaded_at": "2026-12-13T09:12:57.875Z"}]}	2027-01-05 16:12:57.875+07	2027-01-07 16:12:57.875+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.108898+07	\N	VT	Công viên Bãi Sau (Thùy Vân)	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/017/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/017/banner.webp
18	ev-18-ha-long-bay-luxury-regat	2	2	2	Ha Long Bay Luxury Regatta Gala	ha-long-bay-luxury-regatta-gala	<p>Ha Long Bay Luxury Regatta Gala diễn ra tại Khách sạn Pullman Vũng Tàu Convention Center, Bà Rịa - Vũng Tàu. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	TECH	VND	Asia/Ho_Chi_Minh	Cảng Tàu khách Quốc tế Hạ Long (Sun Group) — Bến Đoan, Đường Kỳ Quan, Bãi Cháy, TP. Hạ Long, Quảng Ninh (Hạ Long)	{"tags": ["TECH", "Bà Rịa - Vũng Tàu", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/018/cover.webp", "venue": "Cảng Tàu khách Quốc tế Hạ Long (Sun Group)", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/018/banner.webp", "map_query": "Cảng Tàu khách Quốc tế Hạ Long (Sun Group), Bến Đoan, Đường Kỳ Quan, Bãi Cháy, TP. Hạ Long, Quảng Ninh (Hạ Long)", "venue_name": "Cảng Tàu khách Quốc tế Hạ Long (Sun Group)", "blog_blocks": [{"text": "Tổng quan về Ha Long Bay Luxury Regatta Gala", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Ha Long Bay Luxury Regatta Gala tổ chức tại Khách sạn Pullman Vũng Tàu Convention Center, Bà Rịa - Vũng Tàu. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Check-in lên du thuyền tại Cầu cảng số 2 trước giờ khởi hành 30 phút.", "location_name": "Cảng Tàu khách Quốc tế Hạ Long (Sun Group)", "province_code": "QN", "province_name": "Quảng Ninh (Hạ Long)", "refund_policy": {"allow_refund": false, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "Bến Đoan, Đường Kỳ Quan, Bãi Cháy, TP. Hạ Long", "pdf_attachments": [{"id": "att_18_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_018.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Ha Long Bay Luxury Regatta Gala (PDF)", "filename": "document_018.pdf", "uploaded_at": "2026-12-13T09:12:57.877Z"}]}	2027-01-08 16:12:57.877+07	2027-01-10 16:12:57.877+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.109284+07	\N	QN	Cảng Tàu khách Quốc tế Hạ Long (Sun Group)	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/018/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/018/banner.webp
19	ev-19-binh-duong-smart-industr	2	2	2	Binh Duong Smart Industry Expo	binh-duong-smart-industry-expo	<p>Binh Duong Smart Industry Expo diễn ra tại Cung Quy hoạch Triển lãm Hạ Long, Quảng Ninh (Hạ Long). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	MUSIC	VND	Asia/Ho_Chi_Minh	Trung tâm Triển lãm Quốc tế WTC EXPO Bình Dương — A19 Đường Hùng Vương, Hòa Phú, Thủ Dầu Một, Bình Dương	{"tags": ["MUSIC", "Quảng Ninh (Hạ Long)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/019/cover.webp", "venue": "Trung tâm Triển lãm Quốc tế WTC EXPO Bình Dương", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/019/banner.webp", "map_query": "Trung tâm Triển lãm Quốc tế WTC EXPO Bình Dương, A19 Đường Hùng Vương, Hòa Phú, Thủ Dầu Một, Bình Dương", "venue_name": "Trung tâm Triển lãm Quốc tế WTC EXPO Bình Dương", "blog_blocks": [{"text": "Tổng quan về Binh Duong Smart Industry Expo", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Binh Duong Smart Industry Expo tổ chức tại Cung Quy hoạch Triển lãm Hạ Long, Quảng Ninh (Hạ Long). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Sảnh Hall A1; có tuyến xe buýt đưa đón từ Ngã tư Hàng Xanh.", "location_name": "Trung tâm Triển lãm Quốc tế WTC EXPO Bình Dương", "province_code": "BD", "province_name": "Bình Dương", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "A19 Đường Hùng Vương, Hòa Phú, Thủ Dầu Một", "pdf_attachments": [{"id": "att_19_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_019.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Binh Duong Smart Industry Expo (PDF)", "filename": "document_019.pdf", "uploaded_at": "2026-12-13T09:12:57.878Z"}]}	2027-01-11 16:12:57.878+07	2027-01-13 16:12:57.878+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.109666+07	\N	BD	Trung tâm Triển lãm Quốc tế WTC EXPO Bình Dương	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/019/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/019/banner.webp
21	ev-21-saigon-indie-rock-weeken	2	2	2	Saigon Indie Rock Weekend	saigon-indie-rock-weekend	<p>Saigon Indie Rock Weekend diễn ra tại Trung tâm Hội nghị The Mira Central Park, Biên Hòa, Đồng Nai (Biên Hòa). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	FILM	VND	Asia/Ho_Chi_Minh	Saigon Outcast Thảo Điền — 188/1 Nguyễn Văn Hưởng, Thảo Điền, TP. Thủ Đức, TP. Hồ Chí Minh	{"tags": ["FILM", "Đồng Nai (Biên Hòa)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/021/cover.webp", "venue": "Saigon Outcast Thảo Điền", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/021/banner.webp", "map_query": "Saigon Outcast Thảo Điền, 188/1 Nguyễn Văn Hưởng, Thảo Điền, TP. Thủ Đức, TP. Hồ Chí Minh", "venue_name": "Saigon Outcast Thảo Điền", "blog_blocks": [{"text": "Tổng quan về Saigon Indie Rock Weekend", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Saigon Indie Rock Weekend tổ chức tại Trung tâm Hội nghị The Mira Central Park, Biên Hòa, Đồng Nai (Biên Hòa). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Không gian ngoài trời, mở cổng từ 16:00.", "location_name": "Saigon Outcast Thảo Điền", "province_code": "HCM", "province_name": "TP. Hồ Chí Minh", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "188/1 Nguyễn Văn Hưởng, Thảo Điền, TP. Thủ Đức", "pdf_attachments": [{"id": "att_21_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_021.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Saigon Indie Rock Weekend (PDF)", "filename": "document_021.pdf", "uploaded_at": "2026-12-13T09:12:57.881Z"}]}	2027-01-17 16:12:57.881+07	2027-01-19 16:12:57.881+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.110423+07	\N	HCM	Saigon Outcast Thảo Điền	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/021/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/021/banner.webp
23	ev-23-da-nang-international-ma	2	2	2	Da Nang International Marathon	da-nang-international-marathon	<p>Da Nang International Marathon diễn ra tại Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7, TP. Hồ Chí Minh. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	BUSINESS	VND	Asia/Ho_Chi_Minh	Công viên Biển Đông — Cung đường Võ Nguyên Giáp — Giao lộ Võ Nguyên Giáp & Phạm Văn Đồng, Sơn Trà, Đà Nẵng	{"tags": ["BUSINESS", "TP. Hồ Chí Minh", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/023/cover.webp", "venue": "Công viên Biển Đông — Cung đường Võ Nguyên Giáp", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/023/banner.webp", "map_query": "Công viên Biển Đông — Cung đường Võ Nguyên Giáp, Giao lộ Võ Nguyên Giáp & Phạm Văn Đồng, Sơn Trà, Đà Nẵng", "venue_name": "Công viên Biển Đông — Cung đường Võ Nguyên Giáp", "blog_blocks": [{"text": "Tổng quan về Da Nang International Marathon", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Da Nang International Marathon tổ chức tại Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7, TP. Hồ Chí Minh. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Khu vực Race Kit Expo & vạch xuất phát 42K.", "location_name": "Công viên Biển Đông — Cung đường Võ Nguyên Giáp", "province_code": "DN", "province_name": "Đà Nẵng", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "Giao lộ Võ Nguyên Giáp & Phạm Văn Đồng, Sơn Trà", "pdf_attachments": [{"id": "att_23_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_023.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Da Nang International Marathon (PDF)", "filename": "document_023.pdf", "uploaded_at": "2026-12-13T09:12:57.884Z"}]}	2027-01-23 16:12:57.884+07	2027-01-25 16:12:57.884+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.111316+07	\N	DN	Công viên Biển Đông — Cung đường Võ Nguyên Giáp	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/023/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/023/banner.webp
24	ev-24-mekong-river-tech-camp	2	2	2	Mekong River Tech Camp	mekong-river-tech-camp	<p>Mekong River Tech Camp diễn ra tại Cung Thể thao Tiên Sơn, Đà Nẵng, Đà Nẵng. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	DESIGN	VND	Asia/Ho_Chi_Minh	Đại học Cần Thơ — Hội trường Rùa — Khu II, Đường 3/2, Xuân Khánh, Ninh Kiều, Cần Thơ	{"tags": ["DESIGN", "Đà Nẵng", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/024/cover.webp", "venue": "Đại học Cần Thơ — Hội trường Rùa", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/024/banner.webp", "map_query": "Đại học Cần Thơ — Hội trường Rùa, Khu II, Đường 3/2, Xuân Khánh, Ninh Kiều, Cần Thơ", "venue_name": "Đại học Cần Thơ — Hội trường Rùa", "blog_blocks": [{"text": "Tổng quan về Mekong River Tech Camp", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Mekong River Tech Camp tổ chức tại Cung Thể thao Tiên Sơn, Đà Nẵng, Đà Nẵng. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Gửi xe tại cổng A đường 3/2, đi bộ 150m vào Hội trường lớn.", "location_name": "Đại học Cần Thơ — Hội trường Rùa", "province_code": "CT", "province_name": "Cần Thơ", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "Khu II, Đường 3/2, Xuân Khánh, Ninh Kiều", "pdf_attachments": [{"id": "att_24_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_024.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Mekong River Tech Camp (PDF)", "filename": "document_024.pdf", "uploaded_at": "2026-12-13T09:12:57.885Z"}]}	2027-01-26 16:12:57.885+07	2027-01-28 16:12:57.885+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.111839+07	\N	CT	Đại học Cần Thơ — Hội trường Rùa	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/024/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/024/banner.webp
25	ev-25-hue-royal-culinary-fair	2	2	2	Hue Royal Culinary Fair	hue-royal-culinary-fair	<p>Hue Royal Culinary Fair diễn ra tại Nhà hát Lớn Hải Phòng, Hải Phòng. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	FOOD	VND	Asia/Ho_Chi_Minh	Công viên Tứ Tượng & Phố đi bộ Nguyễn Đình Chiểu — Đường Lê Lợi, Phú Hội, TP. Huế, Thừa Thiên Huế	{"tags": ["FOOD", "Hải Phòng", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/025/cover.webp", "venue": "Công viên Tứ Tượng & Phố đi bộ Nguyễn Đình Chiểu", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/025/banner.webp", "map_query": "Công viên Tứ Tượng & Phố đi bộ Nguyễn Đình Chiểu, Đường Lê Lợi, Phú Hội, TP. Huế, Thừa Thiên Huế", "venue_name": "Công viên Tứ Tượng & Phố đi bộ Nguyễn Đình Chiểu", "blog_blocks": [{"text": "Tổng quan về Hue Royal Culinary Fair", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Hue Royal Culinary Fair tổ chức tại Nhà hát Lớn Hải Phòng, Hải Phòng. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Khu vực gian hàng ẩm thực dọc bờ Nam sông Hương.", "location_name": "Công viên Tứ Tượng & Phố đi bộ Nguyễn Đình Chiểu", "province_code": "TTH", "province_name": "Thừa Thiên Huế", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "Đường Lê Lợi, Phú Hội, TP. Huế", "pdf_attachments": [{"id": "att_25_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_025.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Hue Royal Culinary Fair (PDF)", "filename": "document_025.pdf", "uploaded_at": "2026-12-13T09:12:57.887Z"}]}	2027-01-29 16:12:57.887+07	2027-01-31 16:12:57.887+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.112469+07	\N	TTH	Công viên Tứ Tượng & Phố đi bộ Nguyễn Đình Chiểu	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/025/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/025/banner.webp
26	ev-26-phu-quoc-sunset-jazz-by	2	2	2	Phu Quoc Sunset Jazz by the Beach	phu-quoc-sunset-jazz-by-the-beach	<p>Phu Quoc Sunset Jazz by the Beach diễn ra tại Trung tâm Văn hóa TP. Cần Thơ, Ninh Kiều, Cần Thơ. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	TECH	VND	Asia/Ho_Chi_Minh	Sunset Sanato Beach Club Phú Quốc — Tổ 3, Ấp Đường Bào, Dương Tơ, TP. Phú Quốc, Kiên Giang (Phú Quốc)	{"tags": ["TECH", "Cần Thơ", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/026/cover.webp", "venue": "Sunset Sanato Beach Club Phú Quốc", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/026/banner.webp", "map_query": "Sunset Sanato Beach Club Phú Quốc, Tổ 3, Ấp Đường Bào, Dương Tơ, TP. Phú Quốc, Kiên Giang (Phú Quốc)", "venue_name": "Sunset Sanato Beach Club Phú Quốc", "blog_blocks": [{"text": "Tổng quan về Phu Quoc Sunset Jazz by the Beach", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Phu Quoc Sunset Jazz by the Beach tổ chức tại Trung tâm Văn hóa TP. Cần Thơ, Ninh Kiều, Cần Thơ. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Check-in tại cổng bãi biển từ 16:30 để đón hoàng hôn.", "location_name": "Sunset Sanato Beach Club Phú Quốc", "province_code": "KG", "province_name": "Kiên Giang (Phú Quốc)", "refund_policy": {"allow_refund": false, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "Tổ 3, Ấp Đường Bào, Dương Tơ, TP. Phú Quốc", "pdf_attachments": [{"id": "att_26_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_026.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Phu Quoc Sunset Jazz by the Beach (PDF)", "filename": "document_026.pdf", "uploaded_at": "2026-12-13T09:12:57.888Z"}]}	2027-02-01 16:12:57.888+07	2027-02-03 16:12:57.888+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.112841+07	\N	KG	Sunset Sanato Beach Club Phú Quốc	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/026/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/026/banner.webp
27	ev-27-nha-trang-diving-conserv	2	2	2	Nha Trang Diving & Conservation Expo	nha-trang-diving-conservation-expo	<p>Nha Trang Diving & Conservation Expo diễn ra tại Trung tâm Hội nghị Diamond Bay, Nha Trang, Khánh Hòa (Nha Trang). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	MUSIC	VND	Asia/Ho_Chi_Minh	Viện Hải dương học & Bến tàu Du lịch Vĩnh Trường — 1 Cầu Đá, Vĩnh Nguyên, TP. Nha Trang, Khánh Hòa (Nha Trang)	{"tags": ["MUSIC", "Khánh Hòa (Nha Trang)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/027/cover.webp", "venue": "Viện Hải dương học & Bến tàu Du lịch Vĩnh Trường", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/027/banner.webp", "map_query": "Viện Hải dương học & Bến tàu Du lịch Vĩnh Trường, 1 Cầu Đá, Vĩnh Nguyên, TP. Nha Trang, Khánh Hòa (Nha Trang)", "venue_name": "Viện Hải dương học & Bến tàu Du lịch Vĩnh Trường", "blog_blocks": [{"text": "Tổng quan về Nha Trang Diving & Conservation Expo", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Nha Trang Diving & Conservation Expo tổ chức tại Trung tâm Hội nghị Diamond Bay, Nha Trang, Khánh Hòa (Nha Trang). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Tập trung tại sảnh chính Bảo tàng Hải dương học lúc 07:30.", "location_name": "Viện Hải dương học & Bến tàu Du lịch Vĩnh Trường", "province_code": "KH", "province_name": "Khánh Hòa (Nha Trang)", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "1 Cầu Đá, Vĩnh Nguyên, TP. Nha Trang", "pdf_attachments": [{"id": "att_27_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_027.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Nha Trang Diving & Conservation Expo (PDF)", "filename": "document_027.pdf", "uploaded_at": "2026-12-13T09:12:57.889Z"}]}	2027-02-04 16:12:57.889+07	2027-02-06 16:12:57.889+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.113173+07	\N	KH	Viện Hải dương học & Bến tàu Du lịch Vĩnh Trường	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/027/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/027/banner.webp
28	ev-28-dalat-flower-music-carni	2	2	2	Dalat Flower & Music Carnival	dalat-flower-music-carnival	<p>Dalat Flower & Music Carnival diễn ra tại Quảng trường Lâm Viên, Đà Lạt, Lâm Đồng (Đà Lạt). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	SPORTS	VND	Asia/Ho_Chi_Minh	Công viên Hoa Đà Lạt — Số 2 Trần Quốc Toản, Phường 8, TP. Đà Lạt, Lâm Đồng (Đà Lạt)	{"tags": ["SPORTS", "Lâm Đồng (Đà Lạt)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/028/cover.webp", "venue": "Công viên Hoa Đà Lạt", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/028/banner.webp", "map_query": "Công viên Hoa Đà Lạt, Số 2 Trần Quốc Toản, Phường 8, TP. Đà Lạt, Lâm Đồng (Đà Lạt)", "venue_name": "Công viên Hoa Đà Lạt", "blog_blocks": [{"text": "Tổng quan về Dalat Flower & Music Carnival", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Dalat Flower & Music Carnival tổ chức tại Quảng trường Lâm Viên, Đà Lạt, Lâm Đồng (Đà Lạt). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Cổng hoa chính đối diện Vườn hoa Thành phố.", "location_name": "Công viên Hoa Đà Lạt", "province_code": "LD", "province_name": "Lâm Đồng (Đà Lạt)", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "Số 2 Trần Quốc Toản, Phường 8, TP. Đà Lạt", "pdf_attachments": [{"id": "att_28_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_028.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Dalat Flower & Music Carnival (PDF)", "filename": "document_028.pdf", "uploaded_at": "2026-12-13T09:12:57.890Z"}]}	2027-02-07 16:12:57.89+07	2027-02-09 16:12:57.89+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.113582+07	\N	LD	Công viên Hoa Đà Lạt	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/028/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/028/banner.webp
31	ev-31-saigon-coffee-roastery-c	2	2	2	Saigon Coffee & Roastery Championship	saigon-coffee-roastery-championship	<p>Saigon Coffee & Roastery Championship diễn ra tại Cung Quy hoạch Triển lãm Hạ Long, Quảng Ninh (Hạ Long). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	BUSINESS	VND	Asia/Ho_Chi_Minh	White Palace Phạm Văn Đồng — 108 Phạm Văn Đồng, Hiệp Bình Chánh, TP. Thủ Đức, TP. Hồ Chí Minh	{"tags": ["BUSINESS", "Quảng Ninh (Hạ Long)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/031/cover.webp", "venue": "White Palace Phạm Văn Đồng", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/031/banner.webp", "map_query": "White Palace Phạm Văn Đồng, 108 Phạm Văn Đồng, Hiệp Bình Chánh, TP. Thủ Đức, TP. Hồ Chí Minh", "venue_name": "White Palace Phạm Văn Đồng", "blog_blocks": [{"text": "Tổng quan về Saigon Coffee & Roastery Championship", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Saigon Coffee & Roastery Championship tổ chức tại Cung Quy hoạch Triển lãm Hạ Long, Quảng Ninh (Hạ Long). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Sảnh Alabaster tầng trệt — vào cổng đường Phạm Văn Đồng.", "location_name": "White Palace Phạm Văn Đồng", "province_code": "HCM", "province_name": "TP. Hồ Chí Minh", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "108 Phạm Văn Đồng, Hiệp Bình Chánh, TP. Thủ Đức", "pdf_attachments": [{"id": "att_31_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_031.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Saigon Coffee & Roastery Championship (PDF)", "filename": "document_031.pdf", "uploaded_at": "2026-12-13T09:12:57.894Z"}]}	2027-02-16 16:12:57.894+07	2027-02-18 16:12:57.894+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.114641+07	\N	HCM	White Palace Phạm Văn Đồng	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/031/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/031/banner.webp
33	ev-33-hanoi-chamber-music-gala	2	2	2	Hanoi Chamber Music Gala	hanoi-chamber-music-gala	<p>Hanoi Chamber Music Gala diễn ra tại Trung tâm Hội nghị The Mira Central Park, Biên Hòa, Đồng Nai (Biên Hòa). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	FOOD	VND	Asia/Ho_Chi_Minh	Nhà hát Lớn Hà Nội (Hanoi Opera House) — Số 1 Tràng Tiền, Phan Chu Trinh, Hoàn Kiếm, Hà Nội	{"tags": ["FOOD", "Đồng Nai (Biên Hòa)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/033/cover.webp", "venue": "Nhà hát Lớn Hà Nội (Hanoi Opera House)", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/033/banner.webp", "map_query": "Nhà hát Lớn Hà Nội (Hanoi Opera House), Số 1 Tràng Tiền, Phan Chu Trinh, Hoàn Kiếm, Hà Nội", "venue_name": "Nhà hát Lớn Hà Nội (Hanoi Opera House)", "blog_blocks": [{"text": "Tổng quan về Hanoi Chamber Music Gala", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Hanoi Chamber Music Gala tổ chức tại Trung tâm Hội nghị The Mira Central Park, Biên Hòa, Đồng Nai (Biên Hòa). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Đóng cửa khán phòng trước giờ hòa nhạc 10 phút.", "location_name": "Nhà hát Lớn Hà Nội (Hanoi Opera House)", "province_code": "HN", "province_name": "Hà Nội", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "Số 1 Tràng Tiền, Phan Chu Trinh, Hoàn Kiếm", "pdf_attachments": [{"id": "att_33_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_033.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Hanoi Chamber Music Gala (PDF)", "filename": "document_033.pdf", "uploaded_at": "2026-12-13T09:12:57.896Z"}]}	2027-02-22 16:12:57.896+07	2027-02-24 16:12:57.896+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.115294+07	\N	HN	Nhà hát Lớn Hà Nội (Hanoi Opera House)	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/033/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/033/banner.webp
34	ev-34-da-nang-startup-pitch-ni	2	2	2	Da Nang Startup Pitch Night	da-nang-startup-pitch-night	<p>Da Nang Startup Pitch Night diễn ra tại Trung tâm Hội nghị Quốc gia, Hà Nội, Hà Nội. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	TECH	VND	Asia/Ho_Chi_Minh	Vườn ươm Doanh nghiệp Đà Nẵng (DNES) — 31 Trần Phú, Hải Châu 1, Hải Châu, Đà Nẵng	{"tags": ["TECH", "Hà Nội", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/034/cover.webp", "venue": "Vườn ươm Doanh nghiệp Đà Nẵng (DNES)", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/034/banner.webp", "map_query": "Vườn ươm Doanh nghiệp Đà Nẵng (DNES), 31 Trần Phú, Hải Châu 1, Hải Châu, Đà Nẵng", "venue_name": "Vườn ươm Doanh nghiệp Đà Nẵng (DNES)", "blog_blocks": [{"text": "Tổng quan về Da Nang Startup Pitch Night", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Da Nang Startup Pitch Night tổ chức tại Trung tâm Hội nghị Quốc gia, Hà Nội, Hà Nội. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Co-working Space tầng 2 cạnh cầu Rồng.", "location_name": "Vườn ươm Doanh nghiệp Đà Nẵng (DNES)", "province_code": "DN", "province_name": "Đà Nẵng", "refund_policy": {"allow_refund": false, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "31 Trần Phú, Hải Châu 1, Hải Châu", "pdf_attachments": [{"id": "att_34_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_034.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Da Nang Startup Pitch Night (PDF)", "filename": "document_034.pdf", "uploaded_at": "2026-12-13T09:12:57.898Z"}]}	2027-02-25 16:12:57.898+07	2027-02-27 16:12:57.898+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.115601+07	\N	DN	Vườn ươm Doanh nghiệp Đà Nẵng (DNES)	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/034/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/034/banner.webp
35	ev-35-hai-phong-port-city-mara	2	2	2	Hai Phong Port City Marathon	hai-phong-port-city-marathon	<p>Hai Phong Port City Marathon diễn ra tại Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7, TP. Hồ Chí Minh. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	MUSIC	VND	Asia/Ho_Chi_Minh	Nhà hát Lớn & Dải vườn hoa Trung tâm Hải Phòng — 28 Trần Hưng Đạo, Hoàng Văn Thụ, Hồng Bàng, Hải Phòng	{"tags": ["MUSIC", "TP. Hồ Chí Minh", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/035/cover.webp", "venue": "Nhà hát Lớn & Dải vườn hoa Trung tâm Hải Phòng", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/035/banner.webp", "map_query": "Nhà hát Lớn & Dải vườn hoa Trung tâm Hải Phòng, 28 Trần Hưng Đạo, Hoàng Văn Thụ, Hồng Bàng, Hải Phòng", "venue_name": "Nhà hát Lớn & Dải vườn hoa Trung tâm Hải Phòng", "blog_blocks": [{"text": "Tổng quan về Hai Phong Port City Marathon", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Hai Phong Port City Marathon tổ chức tại Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7, TP. Hồ Chí Minh. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Khu vực gửi đồ VĐV đặt tại sân Quảng trường Nhà hát Thành phố.", "location_name": "Nhà hát Lớn & Dải vườn hoa Trung tâm Hải Phòng", "province_code": "HP", "province_name": "Hải Phòng", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "28 Trần Hưng Đạo, Hoàng Văn Thụ, Hồng Bàng", "pdf_attachments": [{"id": "att_35_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_035.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Hai Phong Port City Marathon (PDF)", "filename": "document_035.pdf", "uploaded_at": "2026-12-13T09:12:57.899Z"}]}	2027-02-28 16:12:57.899+07	2027-03-02 16:12:57.899+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.11597+07	\N	HP	Nhà hát Lớn & Dải vườn hoa Trung tâm Hải Phòng	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/035/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/035/banner.webp
36	ev-36-can-tho-floating-market	2	2	2	Can Tho Floating Market Culture Fest	can-tho-floating-market-culture-fest	<p>Can Tho Floating Market Culture Fest diễn ra tại Cung Thể thao Tiên Sơn, Đà Nẵng, Đà Nẵng. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	SPORTS	VND	Asia/Ho_Chi_Minh	Bến Ninh Kiều & Công viên Lưu Hữu Phước — Đường Hai Bà Trưng, Tân An, Ninh Kiều, Cần Thơ	{"tags": ["SPORTS", "Đà Nẵng", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/036/cover.webp", "venue": "Bến Ninh Kiều & Công viên Lưu Hữu Phước", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/036/banner.webp", "map_query": "Bến Ninh Kiều & Công viên Lưu Hữu Phước, Đường Hai Bà Trưng, Tân An, Ninh Kiều, Cần Thơ", "venue_name": "Bến Ninh Kiều & Công viên Lưu Hữu Phước", "blog_blocks": [{"text": "Tổng quan về Can Tho Floating Market Culture Fest", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Can Tho Floating Market Culture Fest tổ chức tại Cung Thể thao Tiên Sơn, Đà Nẵng, Đà Nẵng. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Tập trung gần cầu đi bộ Ninh Kiều trước giờ khai mạc.", "location_name": "Bến Ninh Kiều & Công viên Lưu Hữu Phước", "province_code": "CT", "province_name": "Cần Thơ", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "Đường Hai Bà Trưng, Tân An, Ninh Kiều", "pdf_attachments": [{"id": "att_36_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_036.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Can Tho Floating Market Culture Fest (PDF)", "filename": "document_036.pdf", "uploaded_at": "2026-12-13T09:12:57.900Z"}]}	2027-03-03 16:12:57.9+07	2027-03-05 16:12:57.9+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.116402+07	\N	CT	Bến Ninh Kiều & Công viên Lưu Hữu Phước	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/036/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/036/banner.webp
37	ev-37-phan-thiet-sand-dune-tra	2	2	2	Phan Thiet Sand Dune Trail 15K	phan-thiet-sand-dune-trail-15k	<p>Phan Thiet Sand Dune Trail 15K diễn ra tại Nhà hát Lớn Hải Phòng, Hải Phòng. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	FILM	VND	Asia/Ho_Chi_Minh	Đồi Cát Bay & Đường Võ Nguyên Giáp Mũi Né — Đường Xuân Thủy, Mũi Né, TP. Phan Thiết, Bình Thuận (Phan Thiết)	{"tags": ["FILM", "Hải Phòng", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/037/cover.webp", "venue": "Đồi Cát Bay & Đường Võ Nguyên Giáp Mũi Né", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/037/banner.webp", "map_query": "Đồi Cát Bay & Đường Võ Nguyên Giáp Mũi Né, Đường Xuân Thủy, Mũi Né, TP. Phan Thiết, Bình Thuận (Phan Thiết)", "venue_name": "Đồi Cát Bay & Đường Võ Nguyên Giáp Mũi Né", "blog_blocks": [{"text": "Tổng quan về Phan Thiet Sand Dune Trail 15K", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Phan Thiet Sand Dune Trail 15K tổ chức tại Nhà hát Lớn Hải Phòng, Hải Phòng. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Xe đưa đón xuất phát từ trung tâm Phan Thiết lúc 04:30.", "location_name": "Đồi Cát Bay & Đường Võ Nguyên Giáp Mũi Né", "province_code": "BTH", "province_name": "Bình Thuận (Phan Thiết)", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "Đường Xuân Thủy, Mũi Né, TP. Phan Thiết", "pdf_attachments": [{"id": "att_37_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_037.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Phan Thiet Sand Dune Trail 15K (PDF)", "filename": "document_037.pdf", "uploaded_at": "2026-12-13T09:12:57.902Z"}]}	2027-03-06 16:12:57.902+07	2027-03-08 16:12:57.902+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.116798+07	\N	BTH	Đồi Cát Bay & Đường Võ Nguyên Giáp Mũi Né	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/037/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/037/banner.webp
40	ev-40-central-highlands-coffee	2	2	2	Central Highlands Coffee Festival	central-highlands-coffee-festival	<p>Central Highlands Coffee Festival diễn ra tại Quảng trường Lâm Viên, Đà Lạt, Lâm Đồng (Đà Lạt). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	DESIGN	VND	Asia/Ho_Chi_Minh	Làng Cà phê Trung Nguyên & Bảo tàng Thế giới Cà phê — Đường Nguyễn Đình Chiểu, Tân Lợi, TP. Buôn Ma Thuột, Đắk Lắk (Buôn Ma Thuột)	{"tags": ["DESIGN", "Lâm Đồng (Đà Lạt)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/040/cover.webp", "venue": "Làng Cà phê Trung Nguyên & Bảo tàng Thế giới Cà phê", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/040/banner.webp", "map_query": "Làng Cà phê Trung Nguyên & Bảo tàng Thế giới Cà phê, Đường Nguyễn Đình Chiểu, Tân Lợi, TP. Buôn Ma Thuột, Đắk Lắk (Buôn Ma Thuột)", "venue_name": "Làng Cà phê Trung Nguyên & Bảo tàng Thế giới Cà phê", "blog_blocks": [{"text": "Tổng quan về Central Highlands Coffee Festival", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Central Highlands Coffee Festival tổ chức tại Quảng trường Lâm Viên, Đà Lạt, Lâm Đồng (Đà Lạt). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Trình mã vé tại cổng Bảo tàng Thế giới Cà phê.", "location_name": "Làng Cà phê Trung Nguyên & Bảo tàng Thế giới Cà phê", "province_code": "DL", "province_name": "Đắk Lắk (Buôn Ma Thuột)", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "Đường Nguyễn Đình Chiểu, Tân Lợi, TP. Buôn Ma Thuột", "pdf_attachments": [{"id": "att_40_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_040.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Central Highlands Coffee Festival (PDF)", "filename": "document_040.pdf", "uploaded_at": "2026-12-13T09:12:57.906Z"}]}	2027-03-15 16:12:57.906+07	2027-03-17 16:12:57.906+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.117955+07	\N	DL	Làng Cà phê Trung Nguyên & Bảo tàng Thế giới Cà phê	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/040/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/040/banner.webp
41	ev-41-vung-tau-seafood-fiesta	2	2	2	Vung Tau Seafood Fiesta	vung-tau-seafood-fiesta	<p>Vung Tau Seafood Fiesta diễn ra tại Trung tâm Văn hóa Thông tin Huế, Lê Lợi, Thừa Thiên Huế. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	FOOD	VND	Asia/Ho_Chi_Minh	Khu vực Cột Cờ Bãi Sau & Công viên Tam Giác Bãi Trước — 86 Hạ Long, Phường 2, TP. Vũng Tàu, Bà Rịa - Vũng Tàu	{"tags": ["FOOD", "Thừa Thiên Huế", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/041/cover.webp", "venue": "Khu vực Cột Cờ Bãi Sau & Công viên Tam Giác Bãi Trước", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/041/banner.webp", "map_query": "Khu vực Cột Cờ Bãi Sau & Công viên Tam Giác Bãi Trước, 86 Hạ Long, Phường 2, TP. Vũng Tàu, Bà Rịa - Vũng Tàu", "venue_name": "Khu vực Cột Cờ Bãi Sau & Công viên Tam Giác Bãi Trước", "blog_blocks": [{"text": "Tổng quan về Vung Tau Seafood Fiesta", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Vung Tau Seafood Fiesta tổ chức tại Trung tâm Văn hóa Thông tin Huế, Lê Lợi, Thừa Thiên Huế. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Không gian ngoài trời ven biển Bãi Trước.", "location_name": "Khu vực Cột Cờ Bãi Sau & Công viên Tam Giác Bãi Trước", "province_code": "VT", "province_name": "Bà Rịa - Vũng Tàu", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "86 Hạ Long, Phường 2, TP. Vũng Tàu", "pdf_attachments": [{"id": "att_41_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_041.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Vung Tau Seafood Fiesta (PDF)", "filename": "document_041.pdf", "uploaded_at": "2026-12-13T09:12:57.907Z"}]}	2027-03-18 16:12:57.907+07	2027-03-20 16:12:57.907+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.118269+07	\N	VT	Khu vực Cột Cờ Bãi Sau & Công viên Tam Giác Bãi Trước	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/041/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/041/banner.webp
42	ev-42-quang-binh-cave-explorat	2	2	2	Quang Binh Cave Exploration Gala	quang-binh-cave-exploration-gala	<p>Quang Binh Cave Exploration Gala diễn ra tại Khách sạn Pullman Vũng Tàu Convention Center, Bà Rịa - Vũng Tàu. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	TECH	VND	Asia/Ho_Chi_Minh	Trung tâm Du lịch Phong Nha — Kẻ Bàng — Sơn Trạch, Bố Trạch, Đồng Hới, Quảng Bình (Đồng Hới)	{"tags": ["TECH", "Bà Rịa - Vũng Tàu", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/042/cover.webp", "venue": "Trung tâm Du lịch Phong Nha — Kẻ Bàng", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/042/banner.webp", "map_query": "Trung tâm Du lịch Phong Nha — Kẻ Bàng, Sơn Trạch, Bố Trạch, Đồng Hới, Quảng Bình (Đồng Hới)", "venue_name": "Trung tâm Du lịch Phong Nha — Kẻ Bàng", "blog_blocks": [{"text": "Tổng quan về Quang Binh Cave Exploration Gala", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Quang Binh Cave Exploration Gala tổ chức tại Khách sạn Pullman Vũng Tàu Convention Center, Bà Rịa - Vũng Tàu. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Lễ gala tổ chức tại khán phòng Trung tâm Du lịch Phong Nha.", "location_name": "Trung tâm Du lịch Phong Nha — Kẻ Bàng", "province_code": "QB", "province_name": "Quảng Bình (Đồng Hới)", "refund_policy": {"allow_refund": false, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "Sơn Trạch, Bố Trạch, Đồng Hới", "pdf_attachments": [{"id": "att_42_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_042.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Quang Binh Cave Exploration Gala (PDF)", "filename": "document_042.pdf", "uploaded_at": "2026-12-13T09:12:57.909Z"}]}	2027-03-21 16:12:57.909+07	2027-03-23 16:12:57.909+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.118613+07	\N	QB	Trung tâm Du lịch Phong Nha — Kẻ Bàng	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/042/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/042/banner.webp
43	ev-43-hanoi-mobile-app-builder	2	2	2	Hanoi Mobile & App Builders Summit	hanoi-mobile-app-builders-summit	<p>Hanoi Mobile & App Builders Summit diễn ra tại Cung Quy hoạch Triển lãm Hạ Long, Quảng Ninh (Hạ Long). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	MUSIC	VND	Asia/Ho_Chi_Minh	Lotte Center Hanoi — Ballroom tầng 6 — 54 Liễu Giai, Cống Vị, Ba Đình, Hà Nội	{"tags": ["MUSIC", "Quảng Ninh (Hạ Long)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/043/cover.webp", "venue": "Lotte Center Hanoi — Ballroom tầng 6", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/043/banner.webp", "map_query": "Lotte Center Hanoi — Ballroom tầng 6, 54 Liễu Giai, Cống Vị, Ba Đình, Hà Nội", "venue_name": "Lotte Center Hanoi — Ballroom tầng 6", "blog_blocks": [{"text": "Tổng quan về Hanoi Mobile & App Builders Summit", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Hanoi Mobile & App Builders Summit tổ chức tại Cung Quy hoạch Triển lãm Hạ Long, Quảng Ninh (Hạ Long). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Thang máy khu vực sảnh khách sạn lên thẳng tầng 6.", "location_name": "Lotte Center Hanoi — Ballroom tầng 6", "province_code": "HN", "province_name": "Hà Nội", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "54 Liễu Giai, Cống Vị, Ba Đình", "pdf_attachments": [{"id": "att_43_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_043.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Hanoi Mobile & App Builders Summit (PDF)", "filename": "document_043.pdf", "uploaded_at": "2026-12-13T09:12:57.910Z"}]}	2027-03-24 16:12:57.91+07	2027-03-26 16:12:57.91+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.11898+07	\N	HN	Lotte Center Hanoi — Ballroom tầng 6	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/043/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/043/banner.webp
44	ev-44-saigon-fintech-forum-202	2	2	2	Saigon Fintech Forum 2026	saigon-fintech-forum-2026	<p>Saigon Fintech Forum 2026 diễn ra tại Trung tâm Triển lãm Quốc tế WTC Expo Bình Dương, Bình Dương. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	SPORTS	VND	Asia/Ho_Chi_Minh	Khách sạn Sheraton Saigon — 88 Đồng Khởi, Bến Nghé, Quận 1, TP. Hồ Chí Minh	{"tags": ["SPORTS", "Bình Dương", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/044/cover.webp", "venue": "Khách sạn Sheraton Saigon", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/044/banner.webp", "map_query": "Khách sạn Sheraton Saigon, 88 Đồng Khởi, Bến Nghé, Quận 1, TP. Hồ Chí Minh", "venue_name": "Khách sạn Sheraton Saigon", "blog_blocks": [{"text": "Tổng quan về Saigon Fintech Forum 2026", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Saigon Fintech Forum 2026 tổ chức tại Trung tâm Triển lãm Quốc tế WTC Expo Bình Dương, Bình Dương. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Grand Ballroom tầng 3 — hỗ trợ vallet parking.", "location_name": "Khách sạn Sheraton Saigon", "province_code": "HCM", "province_name": "TP. Hồ Chí Minh", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "88 Đồng Khởi, Bến Nghé, Quận 1", "pdf_attachments": [{"id": "att_44_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_044.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Saigon Fintech Forum 2026 (PDF)", "filename": "document_044.pdf", "uploaded_at": "2026-12-13T09:12:57.911Z"}]}	2027-03-27 16:12:57.911+07	2027-03-29 16:12:57.911+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.119635+07	\N	HCM	Khách sạn Sheraton Saigon	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/044/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/044/banner.webp
45	ev-45-da-nang-creative-economy	2	2	2	Da Nang Creative Economy Conclave	da-nang-creative-economy-conclave	<p>Da Nang Creative Economy Conclave diễn ra tại Trung tâm Hội nghị The Mira Central Park, Biên Hòa, Đồng Nai (Biên Hòa). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	FILM	VND	Asia/Ho_Chi_Minh	Cung Hội nghị Quốc tế Ariyana Đà Nẵng — 107 Võ Nguyên Giáp, Khuê Mỹ, Ngũ Hành Sơn, Đà Nẵng	{"tags": ["FILM", "Đồng Nai (Biên Hòa)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/045/cover.webp", "venue": "Cung Hội nghị Quốc tế Ariyana Đà Nẵng", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/045/banner.webp", "map_query": "Cung Hội nghị Quốc tế Ariyana Đà Nẵng, 107 Võ Nguyên Giáp, Khuê Mỹ, Ngũ Hành Sơn, Đà Nẵng", "venue_name": "Cung Hội nghị Quốc tế Ariyana Đà Nẵng", "blog_blocks": [{"text": "Tổng quan về Da Nang Creative Economy Conclave", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Da Nang Creative Economy Conclave tổ chức tại Trung tâm Hội nghị The Mira Central Park, Biên Hòa, Đồng Nai (Biên Hòa). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Sảnh chính đối diện bãi biển Bắc Mỹ An.", "location_name": "Cung Hội nghị Quốc tế Ariyana Đà Nẵng", "province_code": "DN", "province_name": "Đà Nẵng", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "107 Võ Nguyên Giáp, Khuê Mỹ, Ngũ Hành Sơn", "pdf_attachments": [{"id": "att_45_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_045.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Da Nang Creative Economy Conclave (PDF)", "filename": "document_045.pdf", "uploaded_at": "2026-12-13T09:12:57.913Z"}]}	2027-03-30 16:12:57.913+07	2027-04-01 16:12:57.913+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.120045+07	\N	DN	Cung Hội nghị Quốc tế Ariyana Đà Nẵng	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/045/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/045/banner.webp
46	ev-46-hue-traditional-ao-dai-p	2	2	2	Hue Traditional Ao Dai Pageant	hue-traditional-ao-dai-pageant	<p>Hue Traditional Ao Dai Pageant diễn ra tại Trung tâm Hội nghị Quốc gia, Hà Nội, Hà Nội. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	COMMUNITY	VND	Asia/Ho_Chi_Minh	Quảng trường Ngọ Môn — Đại Nội Huế — Đường 23 tháng 8, Thuận Hòa, TP. Huế, Thừa Thiên Huế	{"tags": ["COMMUNITY", "Hà Nội", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/046/cover.webp", "venue": "Quảng trường Ngọ Môn — Đại Nội Huế", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/046/banner.webp", "map_query": "Quảng trường Ngọ Môn — Đại Nội Huế, Đường 23 tháng 8, Thuận Hòa, TP. Huế, Thừa Thiên Huế", "venue_name": "Quảng trường Ngọ Môn — Đại Nội Huế", "blog_blocks": [{"text": "Tổng quan về Hue Traditional Ao Dai Pageant", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Hue Traditional Ao Dai Pageant tổ chức tại Trung tâm Hội nghị Quốc gia, Hà Nội, Hà Nội. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Khán đài sân khấu ngoài trời trước kỳ đài Ngọ Môn.", "location_name": "Quảng trường Ngọ Môn — Đại Nội Huế", "province_code": "TTH", "province_name": "Thừa Thiên Huế", "refund_policy": {"allow_refund": false, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "Đường 23 tháng 8, Thuận Hòa, TP. Huế", "pdf_attachments": [{"id": "att_46_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_046.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Hue Traditional Ao Dai Pageant (PDF)", "filename": "document_046.pdf", "uploaded_at": "2026-12-13T09:12:57.914Z"}]}	2027-04-02 16:12:57.914+07	2027-04-04 16:12:57.914+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.120425+07	\N	TTH	Quảng trường Ngọ Môn — Đại Nội Huế	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/046/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/046/banner.webp
48	ev-48-nha-trang-kiteboarding-c	2	2	2	Nha Trang Kiteboarding Cup	nha-trang-kiteboarding-cup	<p>Nha Trang Kiteboarding Cup diễn ra tại Cung Thể thao Tiên Sơn, Đà Nẵng, Đà Nẵng. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	DESIGN	VND	Asia/Ho_Chi_Minh	Bãi biển Phạm Văn Đồng & Sailing Club Nha Trang — 72-74 Trần Phú, Lộc Thọ, TP. Nha Trang, Khánh Hòa (Nha Trang)	{"tags": ["DESIGN", "Đà Nẵng", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/048/cover.webp", "venue": "Bãi biển Phạm Văn Đồng & Sailing Club Nha Trang", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/048/banner.webp", "map_query": "Bãi biển Phạm Văn Đồng & Sailing Club Nha Trang, 72-74 Trần Phú, Lộc Thọ, TP. Nha Trang, Khánh Hòa (Nha Trang)", "venue_name": "Bãi biển Phạm Văn Đồng & Sailing Club Nha Trang", "blog_blocks": [{"text": "Tổng quan về Nha Trang Kiteboarding Cup", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Nha Trang Kiteboarding Cup tổ chức tại Cung Thể thao Tiên Sơn, Đà Nẵng, Đà Nẵng. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Khu vực đường đua lướt ván diều hướng bãi cát trung tâm.", "location_name": "Bãi biển Phạm Văn Đồng & Sailing Club Nha Trang", "province_code": "KH", "province_name": "Khánh Hòa (Nha Trang)", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "72-74 Trần Phú, Lộc Thọ, TP. Nha Trang", "pdf_attachments": [{"id": "att_48_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_048.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Nha Trang Kiteboarding Cup (PDF)", "filename": "document_048.pdf", "uploaded_at": "2026-12-13T09:12:57.916Z"}]}	2027-04-08 16:12:57.916+07	2027-04-10 16:12:57.916+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.121185+07	\N	KH	Bãi biển Phạm Văn Đồng & Sailing Club Nha Trang	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/048/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/048/banner.webp
50	ev-50-can-tho-agritech-innovat	2	2	2	Can Tho Agritech Innovation Forum	can-tho-agritech-innovation-forum	<p>Can Tho Agritech Innovation Forum diễn ra tại Trung tâm Văn hóa TP. Cần Thơ, Ninh Kiều, Cần Thơ. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	TECH	VND	Asia/Ho_Chi_Minh	Trung tâm Xúc tiến Đầu tư & Hội chợ Triển lãm Cần Thơ — 108A Lê Lợi, Cái Khế, Ninh Kiều, Cần Thơ	{"tags": ["TECH", "Cần Thơ", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/050/cover.webp", "venue": "Trung tâm Xúc tiến Đầu tư & Hội chợ Triển lãm Cần Thơ", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/050/banner.webp", "map_query": "Trung tâm Xúc tiến Đầu tư & Hội chợ Triển lãm Cần Thơ, 108A Lê Lợi, Cái Khế, Ninh Kiều, Cần Thơ", "venue_name": "Trung tâm Xúc tiến Đầu tư & Hội chợ Triển lãm Cần Thơ", "blog_blocks": [{"text": "Tổng quan về Can Tho Agritech Innovation Forum", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Can Tho Agritech Innovation Forum tổ chức tại Trung tâm Văn hóa TP. Cần Thơ, Ninh Kiều, Cần Thơ. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Khu triển lãm máy móc & giải pháp nông nghiệp thông minh.", "location_name": "Trung tâm Xúc tiến Đầu tư & Hội chợ Triển lãm Cần Thơ", "province_code": "CT", "province_name": "Cần Thơ", "refund_policy": {"allow_refund": false, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "108A Lê Lợi, Cái Khế, Ninh Kiều", "pdf_attachments": [{"id": "att_50_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_050.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Can Tho Agritech Innovation Forum (PDF)", "filename": "document_050.pdf", "uploaded_at": "2026-12-13T09:12:57.918Z"}]}	2027-04-14 16:12:57.918+07	2027-04-16 16:12:57.918+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.121879+07	\N	CT	Trung tâm Xúc tiến Đầu tư & Hội chợ Triển lãm Cần Thơ	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/050/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/050/banner.webp
51	ev-51-saigon-electronic-beats	2	2	2	Saigon Electronic Beats Showcase	saigon-electronic-beats-showcase	<p>Saigon Electronic Beats Showcase diễn ra tại Trung tâm Hội nghị Diamond Bay, Nha Trang, Khánh Hòa (Nha Trang). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	MUSIC	VND	Asia/Ho_Chi_Minh	Thiskyhall Sala Convention — 10 Mai Chí Thọ, Thủ Thiêm, TP. Thủ Đức, TP. Hồ Chí Minh	{"tags": ["MUSIC", "Khánh Hòa (Nha Trang)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/051/cover.webp", "venue": "Thiskyhall Sala Convention", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/051/banner.webp", "map_query": "Thiskyhall Sala Convention, 10 Mai Chí Thọ, Thủ Thiêm, TP. Thủ Đức, TP. Hồ Chí Minh", "venue_name": "Thiskyhall Sala Convention", "blog_blocks": [{"text": "Tổng quan về Saigon Electronic Beats Showcase", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Saigon Electronic Beats Showcase tổ chức tại Trung tâm Hội nghị Diamond Bay, Nha Trang, Khánh Hòa (Nha Trang). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Gửi xe hầm B2-B3 khu đô thị Sala, đi thang máy lên tầng 5.", "location_name": "Thiskyhall Sala Convention", "province_code": "HCM", "province_name": "TP. Hồ Chí Minh", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "10 Mai Chí Thọ, Thủ Thiêm, TP. Thủ Đức", "pdf_attachments": [{"id": "att_51_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_051.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Saigon Electronic Beats Showcase (PDF)", "filename": "document_051.pdf", "uploaded_at": "2026-12-13T09:12:57.920Z"}]}	2027-04-17 16:12:57.92+07	2027-04-19 16:12:57.92+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.122185+07	\N	HCM	Thiskyhall Sala Convention	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/051/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/051/banner.webp
52	ev-52-hanoi-classical-guitar-r	2	2	2	Hanoi Classical Guitar Recital	hanoi-classical-guitar-recital	<p>Hanoi Classical Guitar Recital diễn ra tại Quảng trường Lâm Viên, Đà Lạt, Lâm Đồng (Đà Lạt). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	SPORTS	VND	Asia/Ho_Chi_Minh	Học viện Âm nhạc Quốc gia Việt Nam — 77 Hào Nam, Ô Chợ Dừa, Đống Đa, Hà Nội	{"tags": ["SPORTS", "Lâm Đồng (Đà Lạt)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/052/cover.webp", "venue": "Học viện Âm nhạc Quốc gia Việt Nam", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/052/banner.webp", "map_query": "Học viện Âm nhạc Quốc gia Việt Nam, 77 Hào Nam, Ô Chợ Dừa, Đống Đa, Hà Nội", "venue_name": "Học viện Âm nhạc Quốc gia Việt Nam", "blog_blocks": [{"text": "Tổng quan về Hanoi Classical Guitar Recital", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Hanoi Classical Guitar Recital tổ chức tại Quảng trường Lâm Viên, Đà Lạt, Lâm Đồng (Đà Lạt). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Phòng hòa nhạc Lớn tòa nhà trung tâm.", "location_name": "Học viện Âm nhạc Quốc gia Việt Nam", "province_code": "HN", "province_name": "Hà Nội", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "77 Hào Nam, Ô Chợ Dừa, Đống Đa", "pdf_attachments": [{"id": "att_52_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_052.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Hanoi Classical Guitar Recital (PDF)", "filename": "document_052.pdf", "uploaded_at": "2026-12-13T09:12:57.921Z"}]}	2027-04-20 16:12:57.921+07	2027-04-22 16:12:57.921+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.122641+07	\N	HN	Học viện Âm nhạc Quốc gia Việt Nam	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/052/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/052/banner.webp
53	ev-53-da-nang-digital-nomad-su	2	2	2	Da Nang Digital Nomad Summit	da-nang-digital-nomad-summit	<p>Da Nang Digital Nomad Summit diễn ra tại Trung tâm Văn hóa Thông tin Huế, Lê Lợi, Thừa Thiên Huế. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	FILM	VND	Asia/Ho_Chi_Minh	Enouvo Space & An Thượng Hub — 15 Tạ Mỹ Duật, An Hải Bắc, Sơn Trà, Đà Nẵng	{"tags": ["FILM", "Thừa Thiên Huế", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/053/cover.webp", "venue": "Enouvo Space & An Thượng Hub", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/053/banner.webp", "map_query": "Enouvo Space & An Thượng Hub, 15 Tạ Mỹ Duật, An Hải Bắc, Sơn Trà, Đà Nẵng", "venue_name": "Enouvo Space & An Thượng Hub", "blog_blocks": [{"text": "Tổng quan về Da Nang Digital Nomad Summit", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Da Nang Digital Nomad Summit tổ chức tại Trung tâm Văn hóa Thông tin Huế, Lê Lợi, Thừa Thiên Huế. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Không gian kết nối Digital Nomad cách biển Mỹ Khê 5 phút.", "location_name": "Enouvo Space & An Thượng Hub", "province_code": "DN", "province_name": "Đà Nẵng", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "15 Tạ Mỹ Duật, An Hải Bắc, Sơn Trà", "pdf_attachments": [{"id": "att_53_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_053.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Da Nang Digital Nomad Summit (PDF)", "filename": "document_053.pdf", "uploaded_at": "2026-12-13T09:12:57.923Z"}]}	2027-04-23 16:12:57.923+07	2027-04-25 16:12:57.923+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.123025+07	\N	DN	Enouvo Space & An Thượng Hub	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/053/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/053/banner.webp
54	ev-54-vietnam-robotics-drone-c	2	2	2	Vietnam Robotics & Drone Challenge	vietnam-robotics-drone-challenge	<p>Vietnam Robotics & Drone Challenge diễn ra tại Khách sạn Pullman Vũng Tàu Convention Center, Bà Rịa - Vũng Tàu. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	COMMUNITY	VND	Asia/Ho_Chi_Minh	Nhà thi đấu TDTT Phú Thọ — Số 1 Lữ Gia, Phường 15, Quận 11, TP. Hồ Chí Minh	{"tags": ["COMMUNITY", "Bà Rịa - Vũng Tàu", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/054/cover.webp", "venue": "Nhà thi đấu TDTT Phú Thọ", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/054/banner.webp", "map_query": "Nhà thi đấu TDTT Phú Thọ, Số 1 Lữ Gia, Phường 15, Quận 11, TP. Hồ Chí Minh", "venue_name": "Nhà thi đấu TDTT Phú Thọ", "blog_blocks": [{"text": "Tổng quan về Vietnam Robotics & Drone Challenge", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Vietnam Robotics & Drone Challenge tổ chức tại Khách sạn Pullman Vũng Tàu Convention Center, Bà Rịa - Vũng Tàu. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Sân thi đấu chính Cổng đường Lý Thường Kiệt.", "location_name": "Nhà thi đấu TDTT Phú Thọ", "province_code": "HCM", "province_name": "TP. Hồ Chí Minh", "refund_policy": {"allow_refund": false, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "Số 1 Lữ Gia, Phường 15, Quận 11", "pdf_attachments": [{"id": "att_54_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_054.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Vietnam Robotics & Drone Challenge (PDF)", "filename": "document_054.pdf", "uploaded_at": "2026-12-13T09:12:57.925Z"}]}	2027-04-26 16:12:57.925+07	2027-04-28 16:12:57.925+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.123393+07	\N	HCM	Nhà thi đấu TDTT Phú Thọ	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/054/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/054/banner.webp
1	event-1	2	2	2	Global Tech Summit 2026	event-1	<p>Premier developer conference on cloud, AI and distributed systems.</p><p>Three days of keynotes, hallway tracks, and late-night architecture reviews at Moscone Center.</p>	LIVE	SINGLE	TECH	VND	Asia/Ho_Chi_Minh	Trung tâm Hội nghị & Triển lãm Sài Gòn (SECC) — 799 Nguyễn Văn Linh, Tân Phú, Quận 7, TP. Hồ Chí Minh	{"tags": ["TECH", "TicketFlow", "Sự kiện nổi bật"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/001/cover.webp", "venue": "Trung tâm Hội nghị & Triển lãm Sài Gòn (SECC)", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/001/banner.webp", "map_query": "Trung tâm Hội nghị & Triển lãm Sài Gòn (SECC), 799 Nguyễn Văn Linh, Tân Phú, Quận 7, TP. Hồ Chí Minh", "venue_name": "Trung tâm Hội nghị & Triển lãm Sài Gòn (SECC)", "blog_blocks": [{"text": "<p>Premier developer conference on cloud, AI and distributed systems.</p><p>Three days of keynotes, hallway tracks, and late-night architecture reviews at Moscone Center.</p>", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:30", "title": "Đón tiếp khách tham dự"}, {"time": "09:30", "title": "Phiên thảo luận chính"}, {"time": "16:30", "title": "Bế mạc & Giao lưu"}]}], "checkin_note": "Cổng chính Hall A — gửi xe máy/ô tô tại hầm B1 & B2 SECC.", "location_name": "Trung tâm Hội nghị & Triển lãm Sài Gòn (SECC)", "province_code": "HCM", "province_name": "TP. Hồ Chí Minh", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 7, "min_days_before_event": 3}, "street_address": "799 Nguyễn Văn Linh, Tân Phú, Quận 7", "pdf_attachments": [{"id": "att_1_1", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_001.pdf", "size": "1.4 MB", "title": "Cẩm nang tham dự sự kiện (PDF)", "filename": "document_001.pdf", "uploaded_at": "2026-12-13T09:12:57.841Z"}]}	2026-12-27 16:00:00+07	2026-12-30 01:00:00+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.098399+07	\N	HCM	Trung tâm Hội nghị & Triển lãm Sài Gòn (SECC)	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/001/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/001/banner.webp
3	event-3	2	2	2	Dalat Highland Marathon	event-3	<p>Pine-ridge start, mist on the switchbacks, and a finish festival in the old market square.</p><p>10K and half-marathon share the same bib pickup window.</p>	LIVE	SINGLE	SPORTS	VND	Asia/Ho_Chi_Minh	Quảng trường Lâm Viên (Hồ Xuân Hương) — Đường Trần Quốc Toản, Phường 1, Đà Lạt, Lâm Đồng (Đà Lạt)	{"tags": ["SPORTS", "TicketFlow", "Sự kiện nổi bật"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/003/cover.webp", "venue": "Quảng trường Lâm Viên (Hồ Xuân Hương)", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/003/banner.webp", "map_query": "Quảng trường Lâm Viên (Hồ Xuân Hương), Đường Trần Quốc Toản, Phường 1, Đà Lạt, Lâm Đồng (Đà Lạt)", "venue_name": "Quảng trường Lâm Viên (Hồ Xuân Hương)", "blog_blocks": [{"text": "<p>Pine-ridge start, mist on the switchbacks, and a finish festival in the old market square.</p><p>10K and half-marathon share the same bib pickup window.</p>", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:30", "title": "Đón tiếp khách tham dự"}, {"time": "09:30", "title": "Phiên thảo luận chính"}, {"time": "16:30", "title": "Bế mạc & Giao lưu"}]}], "checkin_note": "Tập trung tại khu vực Nụ Hoa Atiso trước giờ xuất phát 45 phút.", "location_name": "Quảng trường Lâm Viên (Hồ Xuân Hương)", "province_code": "LD", "province_name": "Lâm Đồng (Đà Lạt)", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 7, "min_days_before_event": 3}, "street_address": "Đường Trần Quốc Toản, Phường 1, Đà Lạt", "pdf_attachments": [{"id": "att_3_1", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_003.pdf", "size": "1.4 MB", "title": "Cẩm nang tham dự sự kiện (PDF)", "filename": "document_003.pdf", "uploaded_at": "2026-12-13T09:12:57.847Z"}]}	2027-01-10 13:00:00+07	2027-01-10 22:00:00+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.101827+07	\N	LD	Quảng trường Lâm Viên (Hồ Xuân Hương)	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/003/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/003/banner.webp
5	event-5	2	2	2	Riverside Community Meetup	event-5	<p>A free Saturday meetup for neighborhood organizers, student clubs, and first-time speakers.</p><p>Bring a name tag. Supporter tickets keep the coffee table stocked.</p>	LIVE	SINGLE	COMMUNITY	VND	Asia/Ho_Chi_Minh	Công viên Bến Bạch Đằng — Số 2 Tôn Đức Thắng, Bến Nghé, Quận 1, TP. Hồ Chí Minh	{"tags": ["COMMUNITY", "TicketFlow", "Sự kiện nổi bật"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/005/cover.webp", "venue": "Công viên Bến Bạch Đằng", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/005/banner.webp", "map_query": "Công viên Bến Bạch Đằng, Số 2 Tôn Đức Thắng, Bến Nghé, Quận 1, TP. Hồ Chí Minh", "venue_name": "Công viên Bến Bạch Đằng", "blog_blocks": [{"text": "<p>A free Saturday meetup for neighborhood organizers, student clubs, and first-time speakers.</p><p>Bring a name tag. Supporter tickets keep the coffee table stocked.</p>", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:30", "title": "Đón tiếp khách tham dự"}, {"time": "09:30", "title": "Phiên thảo luận chính"}, {"time": "16:30", "title": "Bế mạc & Giao lưu"}]}], "checkin_note": "Khu vực sân khấu mở gần bến tàu Waterbus Quận 1.", "location_name": "Công viên Bến Bạch Đằng", "province_code": "HCM", "province_name": "TP. Hồ Chí Minh", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 7, "min_days_before_event": 3}, "street_address": "Số 2 Tôn Đức Thắng, Bến Nghé, Quận 1", "pdf_attachments": [{"id": "att_5_1", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_005.pdf", "size": "1.4 MB", "title": "Cẩm nang tham dự sự kiện (PDF)", "filename": "document_005.pdf", "uploaded_at": "2026-12-13T09:12:57.848Z"}]}	2027-01-24 09:00:00+07	2027-01-24 13:00:00+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.103201+07	\N	HCM	Công viên Bến Bạch Đằng	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/005/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/005/banner.webp
11	ev-11-vietnam-symphony-autumn	2	2	2	Vietnam Symphony Autumn Concert	vietnam-symphony-autumn-concert	<p>Vietnam Symphony Autumn Concert diễn ra tại Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7, TP. Hồ Chí Minh. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	MUSIC	VND	Asia/Ho_Chi_Minh	Nhà hát Thành phố Hồ Chí Minh (Saigon Opera House) — 7 Công trường Lam Sơn, Bến Nghé, Quận 1, TP. Hồ Chí Minh	{"tags": ["MUSIC", "TP. Hồ Chí Minh", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/011/cover.webp", "venue": "Nhà hát Thành phố Hồ Chí Minh (Saigon Opera House)", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/011/banner.webp", "map_query": "Nhà hát Thành phố Hồ Chí Minh (Saigon Opera House), 7 Công trường Lam Sơn, Bến Nghé, Quận 1, TP. Hồ Chí Minh", "venue_name": "Nhà hát Thành phố Hồ Chí Minh (Saigon Opera House)", "blog_blocks": [{"text": "Tổng quan về Vietnam Symphony Autumn Concert", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Vietnam Symphony Autumn Concert tổ chức tại Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7, TP. Hồ Chí Minh. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Trang phục lịch sự; cửa khán phòng đóng đúng giờ biểu diễn.", "location_name": "Nhà hát Thành phố Hồ Chí Minh (Saigon Opera House)", "province_code": "HCM", "province_name": "TP. Hồ Chí Minh", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "7 Công trường Lam Sơn, Bến Nghé, Quận 1", "pdf_attachments": [{"id": "att_11_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_011.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Vietnam Symphony Autumn Concert (PDF)", "filename": "document_011.pdf", "uploaded_at": "2026-12-13T09:12:57.865Z"}]}	2026-12-18 16:12:57.865+07	2026-12-20 16:12:57.865+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.106072+07	\N	HCM	Nhà hát Thành phố Hồ Chí Minh (Saigon Opera House)	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/011/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/011/banner.webp
14	ev-14-can-tho-tech-startups-fo	2	2	2	Can Tho Tech Startups Forum	can-tho-tech-startups-forum	<p>Can Tho Tech Startups Forum diễn ra tại Trung tâm Văn hóa TP. Cần Thơ, Ninh Kiều, Cần Thơ. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	COMMUNITY	VND	Asia/Ho_Chi_Minh	Trung tâm Hội nghị & Triển lãm Cần Thơ (Mekong Expo) — 108A Lê Lợi, Cái Khế, Ninh Kiều, Cần Thơ	{"tags": ["COMMUNITY", "Cần Thơ", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/014/cover.webp", "venue": "Trung tâm Hội nghị & Triển lãm Cần Thơ (Mekong Expo)", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/014/banner.webp", "map_query": "Trung tâm Hội nghị & Triển lãm Cần Thơ (Mekong Expo), 108A Lê Lợi, Cái Khế, Ninh Kiều, Cần Thơ", "venue_name": "Trung tâm Hội nghị & Triển lãm Cần Thơ (Mekong Expo)", "blog_blocks": [{"text": "Tổng quan về Can Tho Tech Startups Forum", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Can Tho Tech Startups Forum tổ chức tại Trung tâm Văn hóa TP. Cần Thơ, Ninh Kiều, Cần Thơ. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Hội trường B tầng 1, có khu vực kết nối nhà đầu tư.", "location_name": "Trung tâm Hội nghị & Triển lãm Cần Thơ (Mekong Expo)", "province_code": "CT", "province_name": "Cần Thơ", "refund_policy": {"allow_refund": false, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "108A Lê Lợi, Cái Khế, Ninh Kiều", "pdf_attachments": [{"id": "att_14_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_014.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Can Tho Tech Startups Forum (PDF)", "filename": "document_014.pdf", "uploaded_at": "2026-12-13T09:12:57.870Z"}]}	2026-12-27 16:12:57.87+07	2026-12-29 16:12:57.87+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.10753+07	\N	CT	Trung tâm Hội nghị & Triển lãm Cần Thơ (Mekong Expo)	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/014/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/014/banner.webp
20	ev-20-dong-nai-green-logistics	2	2	2	Dong Nai Green Logistics Summit	dong-nai-green-logistics-summit	<p>Dong Nai Green Logistics Summit diễn ra tại Trung tâm Triển lãm Quốc tế WTC Expo Bình Dương, Bình Dương. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	SPORTS	VND	Asia/Ho_Chi_Minh	Trung tâm Hội nghị Aurora Biên Hòa — 253 Phạm Văn Thuận, Tân Mai, TP. Biên Hòa, Đồng Nai (Biên Hòa)	{"tags": ["SPORTS", "Bình Dương", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/020/cover.webp", "venue": "Trung tâm Hội nghị Aurora Biên Hòa", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/020/banner.webp", "map_query": "Trung tâm Hội nghị Aurora Biên Hòa, 253 Phạm Văn Thuận, Tân Mai, TP. Biên Hòa, Đồng Nai (Biên Hòa)", "venue_name": "Trung tâm Hội nghị Aurora Biên Hòa", "blog_blocks": [{"text": "Tổng quan về Dong Nai Green Logistics Summit", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Dong Nai Green Logistics Summit tổ chức tại Trung tâm Triển lãm Quốc tế WTC Expo Bình Dương, Bình Dương. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Khu vực hội thảo tầng 2, hỗ trợ bãi giữ xe ô tô miễn phí.", "location_name": "Trung tâm Hội nghị Aurora Biên Hòa", "province_code": "DNAI", "province_name": "Đồng Nai (Biên Hòa)", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "253 Phạm Văn Thuận, Tân Mai, TP. Biên Hòa", "pdf_attachments": [{"id": "att_20_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_020.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Dong Nai Green Logistics Summit (PDF)", "filename": "document_020.pdf", "uploaded_at": "2026-12-13T09:12:57.880Z"}]}	2027-01-14 16:12:57.88+07	2027-01-16 16:12:57.88+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.110041+07	\N	DNAI	Trung tâm Hội nghị Aurora Biên Hòa	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/020/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/020/banner.webp
22	ev-22-hanoi-food-craft-beer-fe	2	2	2	Hanoi Food & Craft Beer Festival	hanoi-food-craft-beer-festival	<p>Hanoi Food & Craft Beer Festival diễn ra tại Trung tâm Hội nghị Quốc gia, Hà Nội, Hà Nội. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	COMMUNITY	VND	Asia/Ho_Chi_Minh	Công viên Thống Nhất (Cổng Trần Nhân Tông) — 354A Lê Duẩn, Phương Liên, Đống Đa, Hà Nội	{"tags": ["COMMUNITY", "Hà Nội", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/022/cover.webp", "venue": "Công viên Thống Nhất (Cổng Trần Nhân Tông)", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/022/banner.webp", "map_query": "Công viên Thống Nhất (Cổng Trần Nhân Tông), 354A Lê Duẩn, Phương Liên, Đống Đa, Hà Nội", "venue_name": "Công viên Thống Nhất (Cổng Trần Nhân Tông)", "blog_blocks": [{"text": "Tổng quan về Hanoi Food & Craft Beer Festival", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Hanoi Food & Craft Beer Festival tổ chức tại Trung tâm Hội nghị Quốc gia, Hà Nội, Hà Nội. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Vào cổng chính phố đi bộ Trần Nhân Tông.", "location_name": "Công viên Thống Nhất (Cổng Trần Nhân Tông)", "province_code": "HN", "province_name": "Hà Nội", "refund_policy": {"allow_refund": false, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "354A Lê Duẩn, Phương Liên, Đống Đa", "pdf_attachments": [{"id": "att_22_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_022.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Hanoi Food & Craft Beer Festival (PDF)", "filename": "document_022.pdf", "uploaded_at": "2026-12-13T09:12:57.882Z"}]}	2027-01-20 16:12:57.882+07	2027-01-22 16:12:57.882+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.110788+07	\N	HN	Công viên Thống Nhất (Cổng Trần Nhân Tông)	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/022/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/022/banner.webp
29	ev-29-vung-tau-motorbike-weeke	2	2	2	Vung Tau Motorbike Weekend	vung-tau-motorbike-weekend	<p>Vung Tau Motorbike Weekend diễn ra tại Trung tâm Văn hóa Thông tin Huế, Lê Lợi, Thừa Thiên Huế. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	FILM	VND	Asia/Ho_Chi_Minh	Khu du lịch Hồ Mây & Đường ven biển Hạ Long — 1A Trần Phú, Phường 1, TP. Vũng Tàu, Bà Rịa - Vũng Tàu	{"tags": ["FILM", "Thừa Thiên Huế", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/029/cover.webp", "venue": "Khu du lịch Hồ Mây & Đường ven biển Hạ Long", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/029/banner.webp", "map_query": "Khu du lịch Hồ Mây & Đường ven biển Hạ Long, 1A Trần Phú, Phường 1, TP. Vũng Tàu, Bà Rịa - Vũng Tàu", "venue_name": "Khu du lịch Hồ Mây & Đường ven biển Hạ Long", "blog_blocks": [{"text": "Tổng quan về Vung Tau Motorbike Weekend", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Vung Tau Motorbike Weekend tổ chức tại Trung tâm Văn hóa Thông tin Huế, Lê Lợi, Thừa Thiên Huế. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Bãi tập kết xe PKL tại quảng trường Cáp treo Hồ Mây.", "location_name": "Khu du lịch Hồ Mây & Đường ven biển Hạ Long", "province_code": "VT", "province_name": "Bà Rịa - Vũng Tàu", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "1A Trần Phú, Phường 1, TP. Vũng Tàu", "pdf_attachments": [{"id": "att_29_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_029.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Vung Tau Motorbike Weekend (PDF)", "filename": "document_029.pdf", "uploaded_at": "2026-12-13T09:12:57.891Z"}]}	2027-02-10 16:12:57.891+07	2027-02-12 16:12:57.891+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.113949+07	\N	VT	Khu du lịch Hồ Mây & Đường ven biển Hạ Long	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/029/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/029/banner.webp
30	ev-30-quang-ninh-heritage-art	2	2	2	Quang Ninh Heritage Art Expo	quang-ninh-heritage-art-expo	<p>Quang Ninh Heritage Art Expo diễn ra tại Khách sạn Pullman Vũng Tàu Convention Center, Bà Rịa - Vũng Tàu. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	COMMUNITY	VND	Asia/Ho_Chi_Minh	Bảo tàng & Thư viện Quảng Ninh — Đường Trần Quốc Nghiễn, Hồng Hải, TP. Hạ Long, Quảng Ninh (Hạ Long)	{"tags": ["COMMUNITY", "Bà Rịa - Vũng Tàu", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/030/cover.webp", "venue": "Bảo tàng & Thư viện Quảng Ninh", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/030/banner.webp", "map_query": "Bảo tàng & Thư viện Quảng Ninh, Đường Trần Quốc Nghiễn, Hồng Hải, TP. Hạ Long, Quảng Ninh (Hạ Long)", "venue_name": "Bảo tàng & Thư viện Quảng Ninh", "blog_blocks": [{"text": "Tổng quan về Quang Ninh Heritage Art Expo", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Quang Ninh Heritage Art Expo tổ chức tại Khách sạn Pullman Vũng Tàu Convention Center, Bà Rịa - Vũng Tàu. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Không gian triển lãm tầng 1 & tầng 2 mặt hướng Vịnh Hạ Long.", "location_name": "Bảo tàng & Thư viện Quảng Ninh", "province_code": "QN", "province_name": "Quảng Ninh (Hạ Long)", "refund_policy": {"allow_refund": false, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "Đường Trần Quốc Nghiễn, Hồng Hải, TP. Hạ Long", "pdf_attachments": [{"id": "att_30_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_030.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Quang Ninh Heritage Art Expo (PDF)", "filename": "document_030.pdf", "uploaded_at": "2026-12-13T09:12:57.893Z"}]}	2027-02-13 16:12:57.893+07	2027-02-15 16:12:57.893+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.114319+07	\N	QN	Bảo tàng & Thư viện Quảng Ninh	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/030/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/030/banner.webp
32	ev-32-vietnam-cybersecurity-su	2	2	2	Vietnam Cybersecurity Summit 2026	vietnam-cybersecurity-summit-2026	<p>Vietnam Cybersecurity Summit 2026 diễn ra tại Trung tâm Triển lãm Quốc tế WTC Expo Bình Dương, Bình Dương. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	DESIGN	VND	Asia/Ho_Chi_Minh	Khách sạn JW Marriott Hanoi — Số 8 Đỗ Đức Dục, Mễ Trì, Nam Từ Liêm, Hà Nội	{"tags": ["DESIGN", "Bình Dương", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/032/cover.webp", "venue": "Khách sạn JW Marriott Hanoi", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/032/banner.webp", "map_query": "Khách sạn JW Marriott Hanoi, Số 8 Đỗ Đức Dục, Mễ Trì, Nam Từ Liêm, Hà Nội", "venue_name": "Khách sạn JW Marriott Hanoi", "blog_blocks": [{"text": "Tổng quan về Vietnam Cybersecurity Summit 2026", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Vietnam Cybersecurity Summit 2026 tổ chức tại Trung tâm Triển lãm Quốc tế WTC Expo Bình Dương, Bình Dương. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Grand Ballroom tầng 1; xuất trình QR nhận thẻ đại biểu.", "location_name": "Khách sạn JW Marriott Hanoi", "province_code": "HN", "province_name": "Hà Nội", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "Số 8 Đỗ Đức Dục, Mễ Trì, Nam Từ Liêm", "pdf_attachments": [{"id": "att_32_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_032.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Vietnam Cybersecurity Summit 2026 (PDF)", "filename": "document_032.pdf", "uploaded_at": "2026-12-13T09:12:57.895Z"}]}	2027-02-19 16:12:57.895+07	2027-02-21 16:12:57.895+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.114956+07	\N	HN	Khách sạn JW Marriott Hanoi	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/032/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/032/banner.webp
38	ev-38-saigon-design-architectu	2	2	2	Saigon Design & Architecture Week	saigon-design-architecture-week	<p>Saigon Design & Architecture Week diễn ra tại Trung tâm Văn hóa TP. Cần Thơ, Ninh Kiều, Cần Thơ. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	COMMUNITY	VND	Asia/Ho_Chi_Minh	The Sentry Connect & Saigon Centre — 15 Lê Thánh Tôn, Bến Nghé, Quận 1, TP. Hồ Chí Minh	{"tags": ["COMMUNITY", "Cần Thơ", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/038/cover.webp", "venue": "The Sentry Connect & Saigon Centre", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/038/banner.webp", "map_query": "The Sentry Connect & Saigon Centre, 15 Lê Thánh Tôn, Bến Nghé, Quận 1, TP. Hồ Chí Minh", "venue_name": "The Sentry Connect & Saigon Centre", "blog_blocks": [{"text": "Tổng quan về Saigon Design & Architecture Week", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Saigon Design & Architecture Week tổ chức tại Trung tâm Văn hóa TP. Cần Thơ, Ninh Kiều, Cần Thơ. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Quầy đăng ký đặt tại tầng trệt Zone B.", "location_name": "The Sentry Connect & Saigon Centre", "province_code": "HCM", "province_name": "TP. Hồ Chí Minh", "refund_policy": {"allow_refund": false, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "15 Lê Thánh Tôn, Bến Nghé, Quận 1", "pdf_attachments": [{"id": "att_38_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_038.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Saigon Design & Architecture Week (PDF)", "filename": "document_038.pdf", "uploaded_at": "2026-12-13T09:12:57.903Z"}]}	2027-03-09 16:12:57.903+07	2027-03-11 16:12:57.903+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.117209+07	\N	HCM	The Sentry Connect & Saigon Centre	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/038/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/038/banner.webp
39	ev-39-hanoi-comic-cosplay-conv	2	2	2	Hanoi Comic & Cosplay Convention	hanoi-comic-cosplay-convention	<p>Hanoi Comic & Cosplay Convention diễn ra tại Trung tâm Hội nghị Diamond Bay, Nha Trang, Khánh Hòa (Nha Trang). Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	BUSINESS	VND	Asia/Ho_Chi_Minh	Cung Văn hóa Hữu nghị Việt Xô — 91 Trần Hưng Đạo, Trần Hưng Đạo, Hoàn Kiếm, Hà Nội	{"tags": ["BUSINESS", "Khánh Hòa (Nha Trang)", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/039/cover.webp", "venue": "Cung Văn hóa Hữu nghị Việt Xô", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/039/banner.webp", "map_query": "Cung Văn hóa Hữu nghị Việt Xô, 91 Trần Hưng Đạo, Trần Hưng Đạo, Hoàn Kiếm, Hà Nội", "venue_name": "Cung Văn hóa Hữu nghị Việt Xô", "blog_blocks": [{"text": "Tổng quan về Hanoi Comic & Cosplay Convention", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Hanoi Comic & Cosplay Convention tổ chức tại Trung tâm Hội nghị Diamond Bay, Nha Trang, Khánh Hòa (Nha Trang). Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Cổng vào chính từ phố Trần Hưng Đạo; có khu vực thay trang phục cosplay.", "location_name": "Cung Văn hóa Hữu nghị Việt Xô", "province_code": "HN", "province_name": "Hà Nội", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "91 Trần Hưng Đạo, Trần Hưng Đạo, Hoàn Kiếm", "pdf_attachments": [{"id": "att_39_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_039.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Hanoi Comic & Cosplay Convention (PDF)", "filename": "document_039.pdf", "uploaded_at": "2026-12-13T09:12:57.905Z"}]}	2027-03-12 16:12:57.905+07	2027-03-14 16:12:57.905+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.117581+07	\N	HN	Cung Văn hóa Hữu nghị Việt Xô	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/039/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/039/banner.webp
47	ev-47-dalat-boardgame-indie-ga	2	2	2	Dalat Boardgame & Indie Games Retreat	dalat-boardgame-indie-games-retreat	<p>Dalat Boardgame & Indie Games Retreat diễn ra tại Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7, TP. Hồ Chí Minh. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	BUSINESS	VND	Asia/Ho_Chi_Minh	Ana Mandara Villas Dalat Resort & Spa — Đường Lê Lai, Phường 5, TP. Đà Lạt, Lâm Đồng (Đà Lạt)	{"tags": ["BUSINESS", "TP. Hồ Chí Minh", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/047/cover.webp", "venue": "Ana Mandara Villas Dalat Resort & Spa", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/047/banner.webp", "map_query": "Ana Mandara Villas Dalat Resort & Spa, Đường Lê Lai, Phường 5, TP. Đà Lạt, Lâm Đồng (Đà Lạt)", "venue_name": "Ana Mandara Villas Dalat Resort & Spa", "blog_blocks": [{"text": "Tổng quan về Dalat Boardgame & Indie Games Retreat", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Dalat Boardgame & Indie Games Retreat tổ chức tại Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7, TP. Hồ Chí Minh. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Không gian villa cổ điển yên tĩnh dành cho cộng đồng indie & boardgame.", "location_name": "Ana Mandara Villas Dalat Resort & Spa", "province_code": "LD", "province_name": "Lâm Đồng (Đà Lạt)", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "Đường Lê Lai, Phường 5, TP. Đà Lạt", "pdf_attachments": [{"id": "att_47_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_047.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Dalat Boardgame & Indie Games Retreat (PDF)", "filename": "document_047.pdf", "uploaded_at": "2026-12-13T09:12:57.915Z"}]}	2027-04-05 16:12:57.915+07	2027-04-07 16:12:57.915+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.120798+07	\N	LD	Ana Mandara Villas Dalat Resort & Spa	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/047/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/047/banner.webp
49	ev-49-hai-phong-street-food-ca	2	2	2	Hai Phong Street Food Carnival	hai-phong-street-food-carnival	<p>Hai Phong Street Food Carnival diễn ra tại Nhà hát Lớn Hải Phòng, Hải Phòng. Đặt vé ngay hôm nay để nhận ưu đãi.</p>	LIVE	SINGLE	FOOD	VND	Asia/Ho_Chi_Minh	Phố đi bộ Thế Lữ & Tam Bạc Hải Phòng — Đường Tam Bạc, Hạ Lý, Hồng Bàng, Hải Phòng	{"tags": ["FOOD", "Hải Phòng", "TicketFlow", "Sự kiện 2026"], "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/049/cover.webp", "venue": "Phố đi bộ Thế Lữ & Tam Bạc Hải Phòng", "banner": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/049/banner.webp", "map_query": "Phố đi bộ Thế Lữ & Tam Bạc Hải Phòng, Đường Tam Bạc, Hạ Lý, Hồng Bàng, Hải Phòng", "venue_name": "Phố đi bộ Thế Lữ & Tam Bạc Hải Phòng", "blog_blocks": [{"text": "Tổng quan về Hai Phong Street Food Carnival", "type": "heading", "level": 1}, {"text": "Chào mừng bạn đến với Hai Phong Street Food Carnival tổ chức tại Nhà hát Lớn Hải Phòng, Hải Phòng. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.", "type": "paragraph"}, {"type": "schedule", "items": [{"time": "08:00", "title": "Đón tiếp khách tham dự tại cổng"}, {"time": "09:30", "title": "Khai mạc & Tiết mục nghệ thuật chào mừng"}, {"time": "14:00", "title": "Phiên hội thảo chuyên đề & Trải nghiệm thực tế"}, {"time": "18:00", "title": "Bế mạc & Giao lưu kết nối"}]}, {"text": "Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.", "type": "paragraph"}], "checkin_note": "Khuôn viên ven sông Tam Bạc kéo dài từ cầu Lạc Long.", "location_name": "Phố đi bộ Thế Lữ & Tam Bạc Hải Phòng", "province_code": "HP", "province_name": "Hải Phòng", "refund_policy": {"allow_refund": true, "refund_percentage": 100, "max_days_after_order": 5, "min_days_before_event": 3}, "street_address": "Đường Tam Bạc, Hạ Lý, Hồng Bàng", "pdf_attachments": [{"id": "att_49_brochure", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_049.pdf", "size": "2.5 MB", "title": "Cẩm nang sự kiện Hai Phong Street Food Carnival (PDF)", "filename": "document_049.pdf", "uploaded_at": "2026-12-13T09:12:57.917Z"}]}	2027-04-11 16:12:57.917+07	2027-04-13 16:12:57.917+07	500	2026-12-13 16:12:57.637163+07	2026-12-13 16:13:18.121562+07	\N	HP	Phố đi bộ Thế Lữ & Tam Bạc Hải Phòng	{}	{"allow_refund": true, "refund_percentage": 100, "min_days_before_event": 3, "max_days_after_purchase": 3}	5.00	[]	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/049/cover.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/049/banner.webp
\.


--
-- Data for Name: migrations; Type: TABLE DATA; Schema: public; Owner: postgres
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
34	024_organizer_payout_vietqr_and_venues.sql	2026-12-13 15:03:38.780456+07
35	025_allow_vietqr_payment_gateway.sql	2026-12-13 15:03:38.796239+07
36	026_cleanup_unused_schema.sql	2026-12-13 16:12:43.77661+07
\.


--
-- Data for Name: news_posts; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.news_posts (id, title, summary, content, category, cover_image, event_id, author_id, author_name, views_count, is_pinned, blocks, pdf_attachments, created_at, updated_at, author_role) FROM stdin;
1	Công bố dàn nghệ sĩ khách mời & khung giờ biểu diễn chính thức tại Saigon Jazz Night	Đêm nhạc bên sông Sài Gòn hé lộ bộ tứ nghệ sĩ Jazz quốc tế cùng hai set diễn trọn vẹn trong không gian ghế ngồi ấm cúng tại Riverside Hall.	Sau gần ba tháng dàn dựng âm thanh và tuyển chọn tác phẩm, Ban tổ chức Saigon Jazz Night chính thức xác nhận sự góp mặt của Saigon Brass Quartet cùng khách mời đặc biệt – nghệ sĩ trumpet Kenji Takahashi đến từ Tokyo.\n\nKhác với các lễ hội âm nhạc ngoài trời đông đúc, Saigon Jazz Night theo đuổi trải nghiệm thưởng thức thính phòng gần gũi. Toàn bộ khán phòng Riverside Hall chỉ mở tối đa 120 chỗ ngồi theo mô hình bàn trà và ghế tầng trên để giữ trọn vẹn độ vang tự nhiên của kèn đồng, piano cơ và contrabass.	ANNOUNCEMENT	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/002/cover.webp	2	2	Global Events Producer	1420	t	[{"id": "nb_1_1", "type": "paragraph", "title": "Hai chương âm nhạc nối tiếp bên bờ sông Sài Gòn", "content": "Chương trình được biên tập thành hai phần có mạch cảm xúc rõ rệt. Phần mở màn mang âm hưởng Classic Swing và Bossa Nova thập niên 1960, tạo không gian thư giãn cho khán giả sau giờ làm việc. Sau 15 phút giải lao, phần hai chuyển sang Contemporary Jazz với những màn đối đáp ngẫu hứng giữa kèn saxophone tenor, trống jazz và trumpet.\\n\\nĐặc biệt, ở tiết mục Encore cuối đêm, toàn bộ nghệ sĩ sẽ cùng trình diễn bản phối mới lấy cảm hứng từ âm thanh đô thị Sài Gòn về đêm."}, {"id": "nb_1_2", "type": "paragraph", "title": "Quyền lợi hạng vé & Lưu ý trang phục", "content": "Khán giả sở hữu vé Floor Seat ngồi sát sân khấu ở cự ly chưa tới 4 mét, cảm nhận trực tiếp từng nhịp chạm của dây đàn và bộ gõ. Trong khi đó, vé Balcony trên tầng lửng bao gồm tầm nhìn toàn cảnh khán phòng kèm một phần đồ uống chào mừng được phục vụ riêng tại sảnh chờ.\\n\\nBan tổ chức khuyến khích trang phục lịch sự (Smart Casual). Để giữ không gian lắng đọng cho phần thu âm live, khán giả vui lòng chuyển điện thoại sang chế độ im lặng và hạn chế sử dụng đèn flash khi chụp ảnh."}, {"id": "nb_1_3", "type": "schedule", "items": [{"desc": "Quét mã QR tại sảnh chính Riverside Hall, thưởng thức vinyl interlude và đồ uống nhẹ.", "time": "18:30", "title": "Mở cửa đón khách & Check-in QR"}, {"desc": "45 phút trình diễn các tác phẩm kinh điển của Miles Davis và Chet Baker.", "time": "19:30", "title": "Set 1: Saigon Brass Quartet – Classic Swing"}, {"desc": "15 phút nghỉ giữa giờ tại khu vực lounge hướng sông.", "time": "20:30", "title": "Giải lao & Giao lưu đĩa than"}, {"desc": "Các bản phối hiện đại và màn ngẫu hứng trumpet cuối đêm.", "time": "20:45", "title": "Set 2: Contemporary Jazz ft. Kenji Takahashi"}], "title": "Lịch trình đêm nhạc chi tiết"}, {"id": "nb_1_4", "type": "paragraph", "title": "Hướng dẫn di chuyển & gửi xe", "content": "Riverside Hall có hầm giữ xe máy và bãi đỗ ô tô ngay trong khuôn viên tòa nhà, mở cửa từ 18:00 đến 23:30. Nếu đi bằng xe công nghệ, bạn nên đặt điểm đón/trả tại Cổng B đường Tôn Đức Thắng để tránh ùn ứ khu vực bến tàu vào khung giờ cao điểm."}]	[]	2026-12-13 14:12:57.637163+07	2026-12-13 16:12:57.637163+07	ORGANIZER
2	5 lưu ý quan trọng bảo vệ mã vé QR khi tham dự sự kiện trực tiếp	Tuyệt đối không đăng ảnh chụp rõ mã QR lên mạng xã hội và luôn xuất trình vé chính chủ từ mục Vé của tôi để tránh mất quyền vào cổng.	Trên nền tảng TicketFlow, mỗi vé điện tử sau khi thanh toán thành công đều được cấp một mã định danh QR duy nhất gắn liền với hệ thống soát vé tại cổng sự kiện. Mã này hoạt động theo cơ chế chỉ hợp lệ cho một lượt check-in đầu tiên.\n\nThực tế ở nhiều đêm nhạc lớn, không ít khán giả vì quá hào hứng đã vô tình để lộ mã vé lên mạng xã hội trước ngày diễn, dẫn đến việc kẻ gian dùng ảnh chụp đó vào cổng trước. Dưới đây là 5 nguyên tắc đơn giản nhưng cực kỳ quan trọng để bảo vệ tấm vé của bạn.	GUIDE	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/news/002/cover.webp	\N	1	Ban Biên Tập TicketFlow	2380	t	[{"id": "nb_2_1", "type": "paragraph", "title": "1. Tuyệt đối không đăng ảnh chụp màn hình vé công khai", "content": "Nhiều bạn trẻ có thói quen chụp ảnh vé điện tử để đăng story Instagram, Facebook hoặc TikTok. Ngay cả khi bạn dùng sticker che bớt một phần mã QR, thuật toán phục hồi mã vạch vẫn có thể đọc được toàn bộ chuỗi ký tự bên dưới. Nếu muốn chia sẻ niềm vui sắp đi xem show, hãy chỉ chụp ảnh poster sự kiện hoặc che hoàn toàn vùng QR và mã vé."}, {"id": "nb_2_2", "type": "paragraph", "title": "2. Mở vé trực tiếp từ mục Vé của tôi tại cổng check-in", "content": "Khi đến khu vực soát vé, bạn nên đăng nhập sẵn vào TicketFlow và mở mục Vé của tôi. Nhấp vào ô mã QR để bật chế độ phóng to toàn màn hình trên nền trắng, đồng thời tăng độ sáng điện thoại lên 80–100%. Cách này giúp máy quét nhận diện chỉ trong 1 giây, giảm tình trạng ùn tắc phía sau."}, {"id": "nb_2_3", "type": "paragraph", "title": "3. Đi theo nhóm nhiều người vẫn nên nhập đúng thông tin từng thành viên", "content": "Khi đặt một đơn hàng gồm nhiều vé cho bạn bè hoặc người thân, TicketFlow cho phép điền riêng họ tên và email của từng người tham dự. Việc nhập chính xác giúp Ban tổ chức đối chiếu nhanh trong trường hợp một thành viên trong nhóm đến muộn hoặc điện thoại hết pin ngay tại cổng."}, {"id": "nb_2_4", "type": "paragraph", "title": "4. Cảnh giác với giao dịch chuyển nhượng vé ngoài hệ thống", "content": "TicketFlow không bảo đảm tính hợp lệ cho các giao dịch mua đi bán lại vé qua ảnh chụp màn hình hoặc tin nhắn cá nhân. Một ảnh chụp mã QR có thể bị người bán gửi cho nhiều người mua cùng lúc, và chỉ người quét đầu tiên mới vào được sân khấu."}]	[]	2026-12-13 11:12:57.637163+07	2026-12-13 16:12:57.637163+07	ADMIN
3	Global Tech Summit 2026 công bố lịch trình Keynote AI & Kiến trúc Hệ thống phân tán	Ba ngày hội nghị chuyên sâu với hơn 24 phiên thảo luận kỹ thuật, phòng thực hành trực tiếp và khu vực Architecture Clinic dành cho kỹ sư phần mềm tại TP.HCM.	Global Tech Summit 2026 chính thức công bố toàn bộ lịch trình chi tiết và danh sách diễn giả đến từ các đội ngũ hạ tầng đám mây, AI và bảo mật hàng đầu khu vực.\n\nVới chủ đề "Building Resilient Systems in the Era of Autonomous Agents", hội nghị năm nay không dừng lại ở các bài nói chuyện tổng quan mà đi thẳng vào kiến trúc thực chiến, bài học xử lý sự cố quy mô lớn và tối ưu chi phí vận hành.	SCHEDULE	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/001/cover.webp	1	2	Global Events Producer	980	f	[{"id": "nb_3_1", "type": "paragraph", "title": "Cấu trúc 3 Track chuyên sâu & Phòng Architecture Clinic", "content": "Buổi sáng của cả ba ngày hội nghị sẽ diễn ra tại Hội trường chính với các bài Keynote từ những kiến trúc sư hệ thống kỳ cựu. Từ 13:30 trở đi, người tham dự có thể tự do lựa chọn tham gia một trong ba track song song: Distributed Systems & Databases, Applied AI Engineering và Cloud Security & Observability.\\n\\nNgoài ra, khu vực Architecture Clinic mở cửa xuyên suốt buổi chiều để các nhóm kỹ sư mang sơ đồ hệ thống thực tế của công ty mình tới trao đổi 1-1 cùng chuyên gia."}, {"id": "nb_3_2", "type": "schedule", "items": [{"desc": "Nhận bộ welcome kit tại sảnh A, dùng cà phê sáng kết nối cộng đồng.", "time": "08:00", "title": "Đón khách, Check-in QR & Cấp thẻ đại biểu"}, {"desc": "Hội trường chính — Cách vận hành hệ thống AI chịu tải cao và kiểm soát độ trễ.", "time": "09:00", "title": "Opening Keynote: Designing Resilient AI Platforms"}, {"desc": "Chia sẻ kinh nghiệm chuyển đổi cơ sở dữ liệu hàng trăm triệu bản ghi.", "time": "11:00", "title": "Panel: Multi-Region Postgres & Zero-Downtime Migrations"}, {"desc": "Diễn ra tại các phòng Workshop 1, 2 và 3 (có phiên hỏi đáp 20 phút cuối mỗi bài).", "time": "13:30", "title": "3 Track chuyên đề song song"}, {"desc": "Giao lưu tự do cùng diễn giả và các đội ngũ kỹ thuật.", "time": "17:30", "title": "Tech Mixer & Lightning Talks"}], "title": "Lịch trình tiêu biểu Ngày khai mạc"}, {"id": "nb_3_3", "type": "paragraph", "title": "Chuẩn bị trước khi tham dự", "content": "Người tham dự các phiên Workshop thực hành buổi chiều nên mang theo laptop cá nhân đã cài sẵn Docker và Git. Wi-Fi băng thông cao và ổ cắm điện được bố trí đầy đủ dưới từng dãy bàn trong các phòng chuyên đề."}]	[{"id": "natt_3", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_001.pdf", "size": "1.8 MB", "title": "Sơ đồ hội trường & Lịch trình PDF Global Tech Summit", "filename": "gts2026-agenda.pdf"}]	2026-12-13 07:12:57.637163+07	2026-12-13 16:12:57.637163+07	ORGANIZER
4	Dalat Highland Marathon: Thời gian nhận Race-kit, gửi đồ và chiến thuật chạy cung đường đồi thông	Hướng dẫn đầy đủ từ khâu nhận Bib gắn chip, chuẩn bị trang phục giữ ấm sáng sớm đến vị trí 6 trạm tiếp nước quanh Hồ Xuân Hương.	Chỉ còn vài tuần nữa là giải chạy Dalat Highland Marathon chính thức khởi tranh giữa tiết trời se lạnh đặc trưng của cao nguyên Lâm Viên. Để các vận động viên ở cả hai cự ly 10K và Bán Marathon (21K) có sự chuẩn bị tốt nhất, Ban tổ chức tổng hợp đầy đủ các thông tin vận hành quan trọng.\n\nTheo dự báo, nhiệt độ lúc 04:30 sáng tại khu vực Hồ Xuân Hương dao động từ 13 đến 15°C kèm sương mù nhẹ trên các đoạn dốc quanh đồi thông. Việc khởi động kỹ và chọn trang phục nhiều lớp mỏng là yếu tố then chốt giúp cơ thể giữ nhiệt ổn định.	GUIDE	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/003/cover.webp	3	2	Global Events Producer	865	f	[{"id": "nb_4_1", "type": "paragraph", "title": "Quy trình nhận Race-kit tại Expo Đà Lạt", "content": "Quầy phát Race-kit (gồm số Bib gắn chip tính giờ, áo đấu chính thức, túi gửi đồ và cẩm nang cung đường) mở cửa từ 09:30 đến 19:30 ngày thứ Sáu và thứ Bảy trước ngày chạy. Vận động viên xuất trình mã QR vé trên TicketFlow cùng CCCD bản gốc hoặc VNeID để hoàn tất thủ tục trong chưa đầy 2 phút.\\n\\nTrong trường hợp nhờ bạn bè nhận hộ, người nhận thay cần mang theo ảnh chụp CCCD và ảnh chụp mã QR ủy quyền của chủ vé."}, {"id": "nb_4_2", "type": "schedule", "items": [{"desc": "Quảng trường Lâm Viên — Đặt đúng tem số Bib lên túi gửi đồ.", "time": "03:45", "title": "Mở khu vực gửi đồ & Kiểm tra chip Bib"}, {"desc": "Làm nóng khớp gối và cổ chân dưới sự hướng dẫn tại sân khấu chính.", "time": "04:15", "title": "Khởi động tập thể cùng HLV"}, {"desc": "Chia làm 2 wave xuất phát cách nhau 3 phút để đảm bảo thông thoáng.", "time": "04:45", "title": "Xuất phát cự ly 21K (Half Marathon)"}, {"desc": "Cung đường ven Hồ Xuân Hương và dốc thông thoáng mát.", "time": "05:30", "title": "Xuất phát cự ly 10K"}, {"desc": "Tôn vinh các VĐV đạt thành tích cao và phục hồi thể lực.", "time": "09:30", "title": "Trao giải & Lễ hội âm nhạc về đích"}], "title": "Lịch trình ngày thi đấu chính thức (Chủ Nhật)"}, {"id": "nb_4_3", "type": "paragraph", "title": "Bố trí 6 trạm tiếp nước, điện giải & hỗ trợ y tế", "content": "Trên toàn tuyến đường chạy có 6 trạm tiếp nước đặt cách nhau mỗi 2.5 km, trang bị đầy đủ nước lọc, nước điện giải, chuối và miếng bọt biển làm mát. Đội ngũ y tế lưu động bằng xe máy điện luôn túc trực xuyên suốt cung đường dốc, sẵn sàng hỗ trợ chỉ trong vòng 2 phút khi có tín hiệu từ tình nguyện viên."}]	[{"id": "natt_4", "url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-docs/catalog/documents/document_003.pdf", "size": "2.1 MB", "title": "Bản đồ cung đường chạy & Cao độ Dalat Highland Marathon", "filename": "dalat-course-map.pdf"}]	2026-12-13 02:12:57.637163+07	2026-12-13 16:12:57.637163+07	ORGANIZER
5	Midnight EDM Flash Sale: Sơ đồ 3 sân khấu Warehouse 9 & Quy định an ninh kiểm soát cổng	Đêm nhạc điện tử giới hạn số lượng vé tại Quận 4 công bố 3 phòng nhạc theo từng dòng nhạc riêng biệt cùng quy định kiểm tra độ tuổi và vật dụng.	Midnight EDM Flash Sale được thiết kế như một đêm tiệc âm thanh – ánh sáng tập trung vào chất lượng hệ thống loa và sự thoải mái khi di chuyển của khán giả. Thay vì nhồi nhét hàng nghìn người trong một không gian chật chội, Ban tổ chức giới hạn chặt chẽ lượng vé phát hành cho từng phòng nhạc tại Warehouse 9.\n\nSân khấu trung tâm Main Warehouse sẽ trình diễn Big Room, Progressive House và Bass; Room 2 tập trung vào Melodic Techno; trong khi Room 3 là không gian đĩa than và UK Garage dành cho những ai muốn tìm nhịp điệu sâu lắng hơn.	ANNOUNCEMENT	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/006/cover.webp	6	2	Global Events Producer	1150	f	[{"id": "nb_5_1", "type": "schedule", "items": [{"desc": "Cổng chính Warehouse 9, Quận 4 — Xuất trình CCCD/VNeID để xác minh 18+.", "time": "20:30", "title": "Mở cổng an ninh, đổi vòng tay & Soát vé QR"}, {"desc": "Khởi động bầu không khí với dàn resident DJ.", "time": "21:30", "title": "Warm-up Set đồng loạt tại 3 phòng nhạc"}, {"desc": "Cao trào tại sân khấu trung tâm Main Warehouse.", "time": "23:30", "title": "Main Headliner Set & Hệ thống Laser đồng bộ"}, {"desc": "Khép lại đêm nhạc lúc 03:30 sáng.", "time": "02:30", "title": "Back-to-Back Closing Set"}], "title": "Khung giờ hoạt động đêm nhạc"}, {"id": "nb_5_2", "type": "paragraph", "title": "Quy định độ tuổi & Danh sách vật dụng kiểm tra tại cổng", "content": "Sự kiện chỉ dành cho khán giả từ đủ 18 tuổi trở lên. Khi qua cửa soát vé, nhân viên an ninh sẽ kiểm tra giấy tờ tùy thân bản gốc hoặc ứng dụng VNeID định danh mức 2.\\n\\nĐể đảm bảo an toàn chung, tuyệt đối không mang chai thủy tinh, vật sắc nhọn, pháo sáng, bình khí, máy ảnh chuyên nghiệp ống kính rời hoặc đồ uống từ bên ngoài. Túi đeo chéo kích thước nhỏ, sạc dự phòng và nút bịt tai chống ồn cá nhân được phép mang vào bình thường."}]	[]	2026-12-12 20:12:57.637163+07	2026-12-13 16:12:57.637163+07	ORGANIZER
6	Ưu đãi vé Sinh viên & Nhóm thiết kế tại UX Studio Workshop TP.HCM (Giảm ngay 20%)	Áp dụng mã SAVE20 ở bước chọn vé để nhận ưu đãi cho workshop thực hành thiết kế sản phẩm cả ngày kèm bộ tài liệu in ấn mang về.	UX Studio Workshop không phải là một buổi hội thảo nghe diễn giả nói chuyện một chiều. Toàn bộ 8 tiếng tại Design Hall Quận 1 được chia thành các bàn nhóm nhỏ từ 5–6 người, cùng làm việc trực tiếp trên các đề bài sản phẩm thực tế như luồng đặt vé di động, bảng điều khiển tài chính và hệ thống thiết kế đa nền tảng.\n\nNhằm tạo điều kiện cho các bạn sinh viên năm cuối và những nhóm thiết kế trẻ đến tham gia cùng đồng đội, Ban tổ chức mở đợt ưu đãi giảm 20% giá vé thông qua mã khuyến mãi SAVE20 trên TicketFlow.	PROMO	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/008/cover.webp	8	2	Global Events Producer	640	f	[{"id": "nb_6_1", "type": "paragraph", "title": "Học viên nhận được gì trong ngày Workshop?", "content": "Mỗi người tham dự sẽ được phát một cuốn sổ tay Take-home Brief in màu khổ A4, bộ thẻ đánh giá Heuristic Usability và quyền truy cập thư viện Figma mẫu sau chương trình. Vào cuối buổi chiều, các mentor sẽ chọn ngẫu nhiên 6 bài làm của các nhóm để góp ý trực tiếp ngay trên màn hình lớn."}, {"id": "nb_6_2", "type": "paragraph", "title": "Hướng dẫn áp dụng mã SAVE20 khi đặt vé", "content": "Bước 1: Mở trang sự kiện UX Studio Workshop và chọn hạng vé phù hợp.\\nBước 2: Ở khung bên phải, nhập chính xác mã SAVE20 vào ô Mã giảm giá ưu đãi rồi bấm Áp dụng.\\nBước 3: Kiểm tra số tiền đã được giảm trước khi bấm giữ chỗ và thanh toán. Số lượt mã ưu đãi có giới hạn và sẽ tự động đóng khi hết suất."}]	[]	2026-12-12 12:12:57.637163+07	2026-12-13 16:12:57.637163+07	ORGANIZER
7	Indie Film Weekend Hà Nội: Lịch chiếu 4 phim dài độc lập & 2 buổi Q&A cùng đạo diễn	Cập nhật khung giờ từng suất chiếu tại Rạp Quốc gia, quy định ghế ngồi theo số thứ tự và nguyên tắc đóng cửa phòng chiếu sau 10 phút.	Indie Film Weekend mang đến Hà Nội 4 bộ phim truyện độc lập từng ghi dấu ấn tại các liên hoan phim khu vực Đông Nam Á, đi kèm 2 chùm phim ngắn của các đạo diễn trẻ trong nước.\n\nĐiểm đặc biệt của sự kiện năm nay là ngay sau hai suất chiếu tối thứ Bảy và Chủ Nhật, khán giả sẽ có 40 phút đối thoại trực tiếp cùng đạo diễn và quay phim về quá trình sản xuất với ngân sách tinh gọn.	SCHEDULE	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/004/cover.webp	4	2	Global Events Producer	510	f	[{"id": "nb_7_1", "type": "schedule", "items": [{"desc": "Phòng chiếu 2 — Đón khách từ 09:00.", "time": "09:30", "title": "Chùm phim ngắn trẻ & Giao lưu mở màn (Thứ 7)"}, {"desc": "Có phụ đề song ngữ Việt – Anh.", "time": "14:00", "title": "Phim dài #1 & #2"}, {"desc": "Phần hỏi đáp kéo dài 40 phút sau khi kết thúc phim.", "time": "19:00", "title": "Phim dài #3 & Q&A cùng Đạo diễn"}, {"desc": "Tổng kết cuối tuần điện ảnh độc lập.", "time": "15:00", "title": "Phim bế mạc & Thảo luận bàn tròn (Chủ Nhật)"}], "title": "Lịch chiếu chọn lọc cuối tuần"}, {"id": "nb_7_2", "type": "paragraph", "title": "Quy định vào rạp & Bảo đảm trải nghiệm xem phim", "content": "Để tôn trọng tác phẩm và không làm gián đoạn cảm xúc của khán giả trong phòng tối, cửa phòng chiếu sẽ đóng sau đúng 10 phút kể từ lúc phim bắt đầu. Người đến muộn sau mốc này sẽ được hướng dẫn chờ đến giờ nghỉ chuyển suất kế tiếp."}]	[]	2026-12-12 04:12:57.637163+07	2026-12-13 16:12:57.637163+07	ORGANIZER
8	Mở đăng ký vé khán giả miễn phí cho Startup Pitch Night Đà Nẵng	8 nhà sáng lập công nghệ trình bày giải pháp trong 5 phút trước hội đồng cố vấn, nhà đầu tư thiên thần và cộng đồng sản phẩm tại The Hive.	Startup Pitch Night quay trở lại Đà Nẵng với nhịp độ nhanh, thẳng thắn và thực chất: mỗi đội ngũ sáng lập chỉ có đúng 5 phút trình bày trên sân khấu, không dùng slide dài dòng, tiếp nối bằng 10 phút phản biện trực diện từ hội đồng gồm các nhà vận hành doanh nghiệp và nhà đầu tư.\n\nDù bạn đang ấp ủ một ý tưởng sản phẩm mới hay đang làm kỹ sư, thiết kế, marketing muốn tìm hiểu cách một startup gọi vốn và kiểm chứng thị trường, đây là buổi tối đáng có mặt.	PROMO	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/007/cover.webp	7	2	Global Events Producer	430	f	[{"id": "nb_8_1", "type": "paragraph", "title": "Vé khán giả miễn phí nhưng cần giữ chỗ trước", "content": "Không gian The Hive Đà Nẵng có sức chứa giới hạn để đảm bảo mọi khán giả đều nghe rõ phần hỏi đáp và có cơ hội kết nối sau chương trình. Vé khán giả hoàn toàn miễn phí (0 ₫), bạn chỉ cần chọn vé và hoàn tất đăng ký trên TicketFlow để nhận mã QR vào cổng."}, {"id": "nb_8_2", "type": "paragraph", "title": "Khung thời gian Networking sau phần Pitching", "content": "Từ 21:00 đến 22:00 là phần giao lưu tự do giữa các đội thi, cố vấn và khán giả. Các nhà sáng lập sẽ đứng tại khu vực bàn giới thiệu sản phẩm để bạn trải nghiệm bản demo thực tế và trao đổi cơ hội hợp tác."}]	[]	2026-12-11 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	ORGANIZER
9	Gặp gỡ cuối tuần tại Riverside Community Meetup: Mang theo câu chuyện & dự án cộng đồng của bạn	Buổi kết nối mở hoàn toàn miễn phí dành cho câu lạc bộ sinh viên, tình nguyện viên và diễn giả trẻ tại Bến Bạch Đằng, TP.HCM.	Không bảng chiếu phức tạp hay nghi thức trang trọng, Riverside Community Meetup tạo nên một buổi sáng cuối tuần nhẹ nhàng bên bờ sông để các trưởng nhóm cộng đồng, câu lạc bộ sinh viên và những người lần đầu cầm micro chia sẻ kinh nghiệm thực tế.\n\nTại đây, mọi người trao đổi thẳng thắn về cách duy trì thành viên, tìm tài trợ nhỏ cho dự án xã hội và phối hợp tổ chức những buổi sinh hoạt định kỳ hiệu quả.	ANNOUNCEMENT	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/005/cover.webp	5	2	Global Events Producer	375	f	[{"id": "nb_9_1", "type": "paragraph", "title": "Vé cộng đồng miễn phí & Hạng vé Supporter", "content": "Vé tham dự thông thường được phát hành miễn phí để ai cũng có thể tham gia. Nếu muốn đóng góp thêm vào quỹ cà phê, bánh ngọt và in ấn tài liệu cho buổi gặp mặt, bạn có thể chọn hạng vé Supporter khi đăng ký."}]	[]	2026-12-11 02:12:57.637163+07	2026-12-13 16:12:57.637163+07	ORGANIZER
10	Chính sách hoàn hủy vé & cơ chế bảo vệ người mua minh bạch trên TicketFlow	Tìm hiểu cách TicketFlow bảo vệ quyền lợi người tham dự thông qua cơ chế giữ quỹ an toàn và quy trình hoàn tiền trực tiếp tại mục Vé của tôi.	Sự an tâm của người mua vé là nền tảng cốt lõi khi TicketFlow xây dựng hệ thống giao dịch trực tuyến. Bên cạnh việc phát hành vé điện tử QR tức thì, nền tảng áp dụng quy trình kiểm soát dòng tiền rõ ràng đối với mọi sự kiện mở bán.\n\nTrong trường hợp bất khả kháng khiến sự kiện bị hoãn hoặc hủy bỏ bởi Ban tổ chức, hệ thống sẽ tự động kích hoạt quy trình hoàn trả 100% giá trị vé về phương thức thanh toán ban đầu của khách hàng.	GENERAL	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/news/010/cover.webp	\N	1	Ban Biên Tập TicketFlow	790	f	[{"id": "nb_10_1", "type": "paragraph", "title": "Chủ động gửi yêu cầu hoàn vé trực tiếp trên hệ thống", "content": "Đối với những sự kiện có áp dụng chính sách cho phép hoàn hủy trước ngày diễn, bạn không cần nhắn tin chờ đợi thủ công. Chỉ cần vào mục Vé của tôi, chọn đơn hàng hợp lệ, bấm nút Hủy vé và xác nhận lý do. Hệ thống sẽ đối chiếu điều kiện thời gian của sự kiện và cập nhật trạng thái xử lý minh bạch ngay trên giao diện."}, {"id": "nb_10_2", "type": "paragraph", "title": "Báo cáo sự cố & Hỗ trợ kịp thời", "content": "Nếu gặp bất kỳ vấn đề nào liên quan đến thông tin sự kiện, vé điện tử hoặc giao dịch thanh toán, bạn có thể sử dụng tính năng Báo cáo ngay trên thanh điều hướng hoặc trên từng thẻ đơn hàng để đội ngũ Quản trị viên tiếp nhận và kiểm tra."}]	[]	2026-12-10 10:12:57.637163+07	2026-12-13 16:12:57.637163+07	ADMIN
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notifications (id, user_id, event_id, type, title, message, is_read, created_at) FROM stdin;
1	3	1	RESTOCK	🔔 Vé có sẵn trở lại: Vietnam Tech Summit 2026	Hạng vé VIP vừa có người hủy đặt chỗ. Hãy nhanh tay đặt ngay trước khi hết!	f	2026-12-13 14:12:57.637163+07
2	3	2	SCHEDULE_CHANGE	Thông báo đổi lịch: Indie Music Fest 2026	Ban tổ chức vừa cập nhật thời gian biểu diễn mới. Vui lòng kiểm tra chi tiết vé.	t	2026-12-12 16:12:57.637163+07
3	2	1	SYSTEM	Cập nhật hệ thống	Dữ liệu bán vé sự kiện đã được đồng bộ chính xác.	f	2026-12-12 16:12:57.637163+07
4	3	1	REFUND	Xác nhận hoàn tiền đơn hàng	Đơn hàng của bạn đã được hoàn lại thành công theo chính sách sự kiện.	f	2026-12-13 11:12:57.637163+07
\.


--
-- Data for Name: order_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.order_items (id, order_id, ticket_tier_id, item_name, quantity, price, total_before_additions, total_tax, total_service_fee, total_gross, created_at, updated_at, deleted_at) FROM stdin;
1	1	3	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
2	2	5	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
3	3	7	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
4	4	9	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
5	5	11	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
6	6	13	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
7	7	15	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
8	8	102	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
9	9	201	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
10	10	201	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
11	11	201	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
12	12	201	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
13	13	201	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
14	14	201	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
15	15	201	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
16	16	201	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
17	17	201	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
18	18	201	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
19	19	201	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
20	20	201	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
21	21	201	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
22	22	201	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
23	23	201	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
24	24	201	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
25	25	201	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
26	26	201	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
27	27	201	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
28	28	201	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
29	29	201	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
30	30	201	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
31	31	201	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
32	32	201	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
33	33	201	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
34	34	201	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
35	35	201	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
36	36	201	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
37	37	201	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
38	38	201	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
39	39	201	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
40	40	201	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
41	41	201	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
42	42	201	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
43	43	201	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
44	44	201	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
45	45	201	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
46	46	201	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
47	47	201	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
48	48	201	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
49	49	201	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
50	50	1	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
51	51	3	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
52	52	5	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
53	53	7	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
54	54	9	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
55	55	11	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
56	56	13	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
57	57	15	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
58	58	102	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
59	59	201	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
60	60	201	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
61	61	201	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
62	62	201	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
63	63	201	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
64	64	201	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
65	65	201	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
66	66	201	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
67	67	201	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
68	68	201	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
69	69	201	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
70	70	201	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
71	71	201	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
72	72	201	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
73	73	201	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
74	74	201	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
75	75	201	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
76	76	201	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
77	77	201	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
78	78	201	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
79	79	201	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
80	80	201	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
81	81	201	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
82	82	201	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
83	83	201	Standard Admission	3	300000.00	900000.00	0.00	0.00	900000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
84	84	201	Standard Admission	1	300000.00	300000.00	0.00	0.00	250000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
85	85	201	Standard Admission	2	300000.00	600000.00	0.00	0.00	600000.00	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
\.


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.orders (id, short_id, public_id, event_id, user_id, first_name, last_name, email, status, payment_status, payment_gateway, currency, subtotal, total_before_additions, discount_amount, total_tax, total_fee, total_gross, total_refunded, promo_code, address, reserved_until, created_at, updated_at, deleted_at, payment_transaction_id, session_secret_hash, refund_status, refund_idempotency_key, refund_gateway_ref, provider_txn_ref, vnp_pay_date, vnp_bank_code, inventory_released_at, provider_ref_verified, verification_source, mail_sent_at, mail_error) FROM stdin;
1	ord_1001	ord_pub_1797153177927_1_ph60	2	4	Bình	Trần	buyer1@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VIETQR	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-13 15:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
2	ord_1002	ord_pub_1797153177939_2_0cub	3	5	Chi	Lê	buyer2@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-13 14:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
3	ord_1003	ord_pub_1797153177940_3_39vw	4	6	Dũng	Phạm	buyer3@ticketflow.local	REFUNDED	REFUNDED	VIETQR	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	250000.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-13 13:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
4	ord_1004	ord_pub_1797153177942_4_e0gs	5	7	Em	Hoàng	buyer4@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-13 12:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
5	ord_1005	ord_pub_1797153177943_5_ot0d	6	8	Giang	Phan	buyer5@ticketflow.local	RESERVED	UNPAID	VIETQR	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-13 11:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
6	ord_1006	ord_pub_1797153177945_6_kuo9	7	9	Huy	Vũ	buyer6@ticketflow.local	CANCELLED	UNPAID	VNPAY	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-13 10:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
7	ord_1007	ord_pub_1797153177946_7_twdd	8	10	Khoa	Đặng	buyer7@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VIETQR	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-13 09:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
8	ord_1008	ord_pub_1797153177947_8_z76q	9	11	Lan	Bùi	buyer8@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-13 08:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
9	ord_1009	ord_pub_1797153177948_9_rvb8	10	12	Mai	Đỗ	buyer9@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VIETQR	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-13 07:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
10	ord_1010	ord_pub_1797153177948_10_lm91	11	13	Nam	Hồ	buyer10@ticketflow.local	REFUNDED	REFUNDED	VNPAY	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	600000.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-13 06:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
11	ord_1011	ord_pub_1797153177949_11_enxh	12	14	Oanh	Ngô	buyer11@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VIETQR	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-13 05:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
12	ord_1012	ord_pub_1797153177951_12_7l06	13	15	Phúc	Dương	buyer12@ticketflow.local	RESERVED	UNPAID	VNPAY	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-13 04:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
13	ord_1013	ord_pub_1797153177952_13_x29c	14	16	Quang	Lý	buyer13@ticketflow.local	CANCELLED	UNPAID	VIETQR	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-13 03:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
14	ord_1014	ord_pub_1797153177953_14_6onp	15	17	Sơn	Nguyễn	buyer14@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-13 02:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
15	ord_1015	ord_pub_1797153177954_15_wlrk	16	18	Thảo	Trần	buyer15@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VIETQR	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-13 01:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
16	ord_1016	ord_pub_1797153177954_16_jm4n	17	19	Uyên	Lê	buyer16@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-13 00:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
17	ord_1017	ord_pub_1797153177956_17_yyhv	18	20	Việt	Phạm	buyer17@ticketflow.local	REFUNDED	REFUNDED	VIETQR	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	900000.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-12 23:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
18	ord_1018	ord_pub_1797153177957_18_9kfo	19	21	Xuân	Hoàng	buyer18@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-12 22:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
19	ord_1019	ord_pub_1797153177957_19_o8lz	20	22	Yến	Phan	buyer19@ticketflow.local	RESERVED	UNPAID	VIETQR	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-12 21:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
20	ord_1020	ord_pub_1797153177958_20_vq3w	21	23	An	Vũ	buyer20@ticketflow.local	CANCELLED	UNPAID	VNPAY	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-12 20:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
21	ord_1021	ord_pub_1797153177959_21_tpwi	22	24	Bình	Đặng	buyer21@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VIETQR	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-12 19:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
22	ord_1022	ord_pub_1797153177960_22_tyuf	23	25	Chi	Bùi	buyer22@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-12 18:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
23	ord_1023	ord_pub_1797153177961_23_bx3z	24	26	Dũng	Đỗ	buyer23@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VIETQR	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-12 17:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
24	ord_1024	ord_pub_1797153177962_24_jwub	25	27	Em	Hồ	buyer24@ticketflow.local	REFUNDED	REFUNDED	VNPAY	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	250000.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-12 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
25	ord_1025	ord_pub_1797153177963_25_7rli	26	28	Giang	Ngô	buyer25@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VIETQR	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-12 15:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
26	ord_1026	ord_pub_1797153177963_26_fynv	27	29	Huy	Dương	buyer26@ticketflow.local	RESERVED	UNPAID	VNPAY	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-12 14:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
27	ord_1027	ord_pub_1797153177965_27_7dr8	28	30	Khoa	Lý	buyer27@ticketflow.local	CANCELLED	UNPAID	VIETQR	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-12 13:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
28	ord_1028	ord_pub_1797153177965_28_fjcz	29	31	Lan	Nguyễn	buyer28@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-12 12:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
29	ord_1029	ord_pub_1797153177966_29_5i1x	30	32	Mai	Trần	buyer29@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VIETQR	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-12 11:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
30	ord_1030	ord_pub_1797153177967_30_z3p1	31	33	Nam	Lê	buyer30@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-12 10:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
31	ord_1031	ord_pub_1797153177968_31_bwro	32	34	Oanh	Phạm	buyer31@ticketflow.local	REFUNDED	REFUNDED	VIETQR	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	600000.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-12 09:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
32	ord_1032	ord_pub_1797153177969_32_kp0p	33	35	Phúc	Hoàng	buyer32@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-12 08:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
33	ord_1033	ord_pub_1797153177970_33_l6li	34	36	Quang	Phan	buyer33@ticketflow.local	RESERVED	UNPAID	VIETQR	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-12 07:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
34	ord_1034	ord_pub_1797153177971_34_aqd1	35	37	Sơn	Vũ	buyer34@ticketflow.local	CANCELLED	UNPAID	VNPAY	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-12 06:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
35	ord_1035	ord_pub_1797153177972_35_4xbv	36	38	Thảo	Đặng	buyer35@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VIETQR	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-12 05:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
36	ord_1036	ord_pub_1797153177974_36_arvl	37	39	Uyên	Bùi	buyer36@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-12 04:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
37	ord_1037	ord_pub_1797153177975_37_m39l	38	40	Việt	Đỗ	buyer37@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VIETQR	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-12 03:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
38	ord_1038	ord_pub_1797153177977_38_cssy	39	41	Xuân	Hồ	buyer38@ticketflow.local	REFUNDED	REFUNDED	VNPAY	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	900000.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-12 02:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
39	ord_1039	ord_pub_1797153177978_39_izxy	40	42	Yến	Ngô	buyer39@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VIETQR	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-12 01:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
40	ord_1040	ord_pub_1797153177979_40_50f9	41	43	An	Dương	buyer40@ticketflow.local	RESERVED	UNPAID	VNPAY	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-12 00:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
41	ord_1041	ord_pub_1797153177980_41_out5	42	44	Bình	Lý	buyer41@ticketflow.local	CANCELLED	UNPAID	VIETQR	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-11 23:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
42	ord_1042	ord_pub_1797153177982_42_khyp	43	45	Chi	Nguyễn	buyer42@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-11 22:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
43	ord_1043	ord_pub_1797153177982_43_1ckz	44	46	Dũng	Trần	buyer43@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VIETQR	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-11 21:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
44	ord_1044	ord_pub_1797153177983_44_tjne	45	47	Em	Lê	buyer44@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-11 20:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
45	ord_1045	ord_pub_1797153177984_45_v7xc	46	3	Giang	Phạm	buyer45@ticketflow.local	REFUNDED	REFUNDED	VIETQR	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	250000.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-11 19:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
46	ord_1046	ord_pub_1797153177985_46_dnk8	47	4	Huy	Hoàng	buyer46@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-11 18:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
47	ord_1047	ord_pub_1797153177986_47_11nx	48	5	Khoa	Phan	buyer47@ticketflow.local	RESERVED	UNPAID	VIETQR	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-11 17:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
48	ord_1048	ord_pub_1797153177987_48_5knk	49	6	Lan	Vũ	buyer48@ticketflow.local	CANCELLED	UNPAID	VNPAY	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-11 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
49	ord_1049	ord_pub_1797153177988_49_azdd	50	7	Mai	Đặng	buyer49@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VIETQR	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-11 15:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
50	ord_1050	ord_pub_1797153177989_50_pqwl	1	8	Nam	Bùi	buyer50@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-11 14:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
51	ord_1051	ord_pub_1797153177990_51_zg5z	2	9	Oanh	Đỗ	buyer51@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VIETQR	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-11 13:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
52	ord_1052	ord_pub_1797153177991_52_r5fk	3	10	Phúc	Hồ	buyer52@ticketflow.local	REFUNDED	REFUNDED	VNPAY	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	600000.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-11 12:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
53	ord_1053	ord_pub_1797153177992_53_049g	4	11	Quang	Ngô	buyer53@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VIETQR	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-11 11:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
54	ord_1054	ord_pub_1797153177993_54_re76	5	12	Sơn	Dương	buyer54@ticketflow.local	RESERVED	UNPAID	VNPAY	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-11 10:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
55	ord_1055	ord_pub_1797153177994_55_pha2	6	13	Thảo	Lý	buyer55@ticketflow.local	CANCELLED	UNPAID	VIETQR	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-11 09:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
56	ord_1056	ord_pub_1797153177995_56_l8o6	7	14	Uyên	Nguyễn	buyer56@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-11 08:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
57	ord_1057	ord_pub_1797153177996_57_g6bq	8	15	Việt	Trần	buyer57@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VIETQR	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-11 07:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
58	ord_1058	ord_pub_1797153177997_58_t3qs	9	16	Xuân	Lê	buyer58@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-11 06:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
59	ord_1059	ord_pub_1797153177997_59_lbzh	10	17	Yến	Phạm	buyer59@ticketflow.local	REFUNDED	REFUNDED	VIETQR	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	900000.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-11 05:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
60	ord_1060	ord_pub_1797153177998_60_6clo	11	18	An	Hoàng	buyer60@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-11 04:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
61	ord_1061	ord_pub_1797153177999_61_mw7l	12	19	Bình	Phan	buyer61@ticketflow.local	RESERVED	UNPAID	VIETQR	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-11 03:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
62	ord_1062	ord_pub_1797153178000_62_pxk8	13	20	Chi	Vũ	buyer62@ticketflow.local	CANCELLED	UNPAID	VNPAY	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-11 02:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
63	ord_1063	ord_pub_1797153178001_63_0l6f	14	21	Dũng	Đặng	buyer63@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VIETQR	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-11 01:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
64	ord_1064	ord_pub_1797153178001_64_0t2n	15	22	Em	Bùi	buyer64@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-11 00:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
65	ord_1065	ord_pub_1797153178002_65_prwo	16	23	Giang	Đỗ	buyer65@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VIETQR	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-10 23:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
66	ord_1066	ord_pub_1797153178004_66_mpyu	17	24	Huy	Hồ	buyer66@ticketflow.local	REFUNDED	REFUNDED	VNPAY	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	250000.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-10 22:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
67	ord_1067	ord_pub_1797153178005_67_o2p3	18	25	Khoa	Ngô	buyer67@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VIETQR	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-10 21:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
68	ord_1068	ord_pub_1797153178006_68_qys6	19	26	Lan	Dương	buyer68@ticketflow.local	RESERVED	UNPAID	VNPAY	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-10 20:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
69	ord_1069	ord_pub_1797153178007_69_pnky	20	27	Mai	Lý	buyer69@ticketflow.local	CANCELLED	UNPAID	VIETQR	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-10 19:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
70	ord_1070	ord_pub_1797153178008_70_62dj	21	28	Nam	Nguyễn	buyer70@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-10 18:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
71	ord_1071	ord_pub_1797153178009_71_wb0t	22	29	Oanh	Trần	buyer71@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VIETQR	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-10 17:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
72	ord_1072	ord_pub_1797153178010_72_cuam	23	30	Phúc	Lê	buyer72@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-10 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
73	ord_1073	ord_pub_1797153178010_73_gt70	24	31	Quang	Phạm	buyer73@ticketflow.local	REFUNDED	REFUNDED	VIETQR	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	600000.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-10 15:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
74	ord_1074	ord_pub_1797153178011_74_8wy9	25	32	Sơn	Hoàng	buyer74@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-10 14:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
75	ord_1075	ord_pub_1797153178012_75_dvgx	26	33	Thảo	Phan	buyer75@ticketflow.local	RESERVED	UNPAID	VIETQR	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-10 13:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
76	ord_1076	ord_pub_1797153178013_76_4iru	27	34	Uyên	Vũ	buyer76@ticketflow.local	CANCELLED	UNPAID	VNPAY	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-10 12:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
77	ord_1077	ord_pub_1797153178013_77_g3x8	28	35	Việt	Đặng	buyer77@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VIETQR	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-10 11:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
78	ord_1078	ord_pub_1797153178015_78_yga8	29	36	Xuân	Bùi	buyer78@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-10 10:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
79	ord_1079	ord_pub_1797153178015_79_cb1g	30	37	Yến	Đỗ	buyer79@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VIETQR	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-10 09:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
80	ord_1080	ord_pub_1797153178016_80_cobs	31	38	An	Hồ	buyer80@ticketflow.local	REFUNDED	REFUNDED	VNPAY	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	900000.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-10 08:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
81	ord_1081	ord_pub_1797153178017_81_4xp9	32	39	Bình	Ngô	buyer81@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VIETQR	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-10 07:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
82	ord_1082	ord_pub_1797153178018_82_66eq	33	40	Chi	Dương	buyer82@ticketflow.local	RESERVED	UNPAID	VNPAY	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-10 06:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
83	ord_1083	ord_pub_1797153178019_83_if9a	34	41	Dũng	Lý	buyer83@ticketflow.local	CANCELLED	UNPAID	VIETQR	VND	900000.00	900000.00	0.00	0.00	0.00	900000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-10 05:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
84	ord_1084	ord_pub_1797153178020_84_94d3	35	42	Em	Nguyễn	buyer84@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VNPAY	VND	300000.00	300000.00	50000.00	0.00	0.00	250000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-10 04:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
85	ord_1085	ord_pub_1797153178020_85_exzc	36	43	Giang	Trần	buyer85@ticketflow.local	COMPLETED	PAYMENT_RECEIVED	VIETQR	VND	600000.00	600000.00	0.00	0.00	0.00	600000.00	0.00	\N	\N	2026-12-13 16:27:57.637163+07	2026-12-10 03:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	\N	NONE	\N	\N	\N	\N	\N	\N	f	UNVERIFIED_LEGACY	\N	\N
\.


--
-- Data for Name: organizers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.organizers (id, account_id, name, email, phone, website, description, currency, timezone, status, created_at, updated_at, deleted_at, avatar_url) FROM stdin;
1	1	Ticketflow Platform Org	admin@ticketflow.local	0901000001	https://ticketflow.local	Platform master management organizer profile.	VND	Asia/Ho_Chi_Minh	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N
2	2	Global Events Producer	organizer@ticketflow.local	0908222099	https://ticketflow.local	Primary organizer profile for public events and meetups.	VND	Asia/Ho_Chi_Minh	ACTIVE	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N
\.


--
-- Data for Name: payment_transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.payment_transactions (id, order_id, transaction_reference, provider, provider_txn_ref, amount, currency, status, gateway_pay_date, bank_code, signature_verified, verification_source, created_at) FROM stdin;
\.


--
-- Data for Name: promo_codes; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.promo_codes (id, event_id, code, discount_type, discount, discount_applies_to, applicable_ticket_ids, max_allowed_usages, order_usage_count, expiry_date, created_at, updated_at, deleted_at) FROM stdin;
101	9	bootstrap10	PERCENTAGE	10.00	ORDER	\N	100	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
102	9	SAVE5	FIXED	5.00	ORDER	\N	100	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
1	1	SAVE20	PERCENTAGE	20.00	ORDER	\N	50	0	2027-12-14 06:00:00+07	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
2	2	JAZZ15	PERCENTAGE	15.00	ORDER	\N	40	0	2027-12-14 06:00:00+07	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
3	3	RUN10	PERCENTAGE	10.00	ORDER	\N	40	0	2027-12-14 06:00:00+07	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
4	4	REEL15	PERCENTAGE	15.00	ORDER	\N	40	0	2027-12-14 06:00:00+07	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
5	5	HELLO5	PERCENTAGE	5.00	ORDER	\N	100	0	2027-12-14 06:00:00+07	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
6	6	FLASH30	PERCENTAGE	30.00	ORDER	\N	20	0	2027-12-14 06:00:00+07	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
7	7	PITCH20	PERCENTAGE	20.00	ORDER	\N	40	0	2027-12-14 06:00:00+07	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
8	8	UX15	PERCENTAGE	15.00	ORDER	\N	40	0	2027-12-14 06:00:00+07	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
201	10	PROMO10	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
202	11	PROMO11	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
203	12	PROMO12	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
204	13	PROMO13	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
205	14	PROMO14	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
206	15	PROMO15	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
207	16	PROMO16	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
208	17	PROMO17	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
209	18	PROMO18	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
210	19	PROMO19	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
211	20	PROMO20	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
212	21	PROMO21	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
213	22	PROMO22	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
214	23	PROMO23	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
215	24	PROMO24	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
216	25	PROMO25	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
217	26	PROMO26	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
218	27	PROMO27	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
219	28	PROMO28	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
220	29	PROMO29	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
221	30	PROMO30	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
222	31	PROMO31	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
223	32	PROMO32	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
224	33	PROMO33	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
225	34	PROMO34	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
226	35	PROMO35	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
227	36	PROMO36	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
228	37	PROMO37	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
229	38	PROMO38	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
230	39	PROMO39	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
231	40	PROMO40	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
232	41	PROMO41	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
233	42	PROMO42	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
234	43	PROMO43	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
235	44	PROMO44	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
236	45	PROMO45	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
237	46	PROMO46	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
238	47	PROMO47	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
239	48	PROMO48	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
240	49	PROMO49	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
241	50	PROMO50	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
242	51	PROMO51	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
243	52	PROMO52	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
244	53	PROMO53	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
245	54	PROMO54	PERCENTAGE	15.00	ORDER	\N	50	0	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
\.


--
-- Data for Name: refund_requests; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.refund_requests (id, order_id, idempotency_key, provider, amount, status, provider_request_id, provider_response_id, provider_response_code, reason, created_at, updated_at, worker_lease_id, lease_expires_at, verified_by_querydr, transaction_type) FROM stdin;
\.


--
-- Data for Name: reports; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.reports (id, reporter_id, reporter_name, reporter_email, reporter_role, target_type, target_id, target_title, reason, description, status, admin_notes, resolved_by, resolved_at, created_at, updated_at) FROM stdin;
1	3	John Attendee	attendee@ticketflow.local	ATTENDEE	EVENT	2	Saigon Jazz Night	MISLEADING	Kiểm tra lại thông tin giờ mở cửa chính thức trên banner sự kiện.	PENDING	\N	\N	\N	2026-12-13 10:12:57.637163+07	2026-12-13 16:12:57.637163+07
2	6	Dev Attendee	attendee@ticketflow.test	ATTENDEE	SYSTEM	\N	Cổng thanh toán VNPay	TECHNICAL	Xác nhận trạng thái giao dịch khi người dùng quay lại từ ngân hàng.	RESOLVED	\N	\N	\N	2026-12-11 16:12:57.637163+07	2026-12-13 16:12:57.637163+07
\.


--
-- Data for Name: star_follows; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.star_follows (id, star_id, follower_key, user_id, created_at) FROM stdin;
1	1	user_3	3	2026-12-13 16:12:57.637163+07
2	2	user_3	3	2026-12-13 16:12:57.637163+07
3	7	user_3	3	2026-12-13 16:12:57.637163+07
4	1	user_6	6	2026-12-13 16:12:57.637163+07
\.


--
-- Data for Name: stars; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.stars (id, slug, name, role, role_type, verified, avatar, cover, genre, bio, location, quote, followers_count, highlights, gallery, top_tracks, stats, org_capacity, services, partners, contact_info, social_links, events, organizer_id, created_at, updated_at) FROM stdin;
1	son-tung-mtp-001	Sơn Tùng M-TP	Nghệ sĩ / Headliner	ARTIST	t	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/avatars/avatar_001.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_001.webp	Pop / R&B	Nghệ sĩ hàng đầu V-Pop với các sân khấu Sky Tour và lễ hội âm nhạc quy mô lớn.	TP. Hồ Chí Minh	Âm nhạc là cầu nối không giới hạn.	425000	["TicketFlow Featured 2026", "Pop / R&B"]	[{"url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_001.webp", "caption": "Sơn Tùng M-TP"}]	[]	{"shows_count": 15, "years_active": 6}	\N	["Live Concert", "Festival Headliner"]	["TicketFlow Official", "VNPay Partner"]	\N	{"website": "https://ticketflow.local"}	[{"id": 1, "date": "2026-12-27T09:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/001/cover.webp", "title": "Global Tech Summit 2026", "status": "LIVE", "location": "TP. Hồ Chí Minh", "starting_price": 4900}, {"id": 2, "date": "2027-01-03T12:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/002/cover.webp", "title": "Saigon Jazz Night", "status": "LIVE", "location": "Riverside Hall, Ho Chi Minh City", "starting_price": 3500}, {"id": 3, "date": "2027-01-10T06:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/003/cover.webp", "title": "Dalat Highland Marathon", "status": "LIVE", "location": "Xuan Huong Lake, Dalat", "starting_price": 3500}]	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07
2	chillies-band-002	Chillies	Ban nhạc Indie	BAND	t	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/avatars/avatar_002.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_002.webp	Indie Rock / Pop	Ban nhạc Indie nổi tiếng với các đêm nhạc live acoustic và concert sân vận động.	TP. Hồ Chí Minh	Sống trọn từng giai điệu trên sân khấu.	185000	["TicketFlow Featured 2026", "Indie Rock / Pop"]	[{"url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_002.webp", "caption": "Chillies"}]	[]	{"shows_count": 18, "years_active": 7}	\N	["Live Concert", "Festival Headliner"]	["TicketFlow Official", "VNPay Partner"]	\N	{"website": "https://ticketflow.local"}	[{"id": 1, "date": "2026-12-27T09:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/001/cover.webp", "title": "Global Tech Summit 2026", "status": "LIVE", "location": "TP. Hồ Chí Minh", "starting_price": 4900}, {"id": 2, "date": "2027-01-03T12:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/002/cover.webp", "title": "Saigon Jazz Night", "status": "LIVE", "location": "Riverside Hall, Ho Chi Minh City", "starting_price": 3500}, {"id": 3, "date": "2027-01-10T06:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/003/cover.webp", "title": "Dalat Highland Marathon", "status": "LIVE", "location": "Xuan Huong Lake, Dalat", "starting_price": 3500}]	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07
3	hoang-thuy-linh-003	Hoàng Thùy Linh	Nghệ sĩ biểu diễn	ARTIST	t	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/avatars/avatar_003.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_003.webp	Folk Pop / Electropop	Kết hợp tinh hoa dân gian đương đại cùng trình diễn thị giác mãn nhãn.	Hà Nội	Dân gian hòa nhịp cùng hơi thở thời đại.	310000	["TicketFlow Featured 2026", "Folk Pop / Electropop"]	[{"url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_003.webp", "caption": "Hoàng Thùy Linh"}]	[]	{"shows_count": 21, "years_active": 8}	\N	["Live Concert", "Festival Headliner"]	["TicketFlow Official", "VNPay Partner"]	\N	{"website": "https://ticketflow.local"}	[{"id": 1, "date": "2026-12-27T09:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/001/cover.webp", "title": "Global Tech Summit 2026", "status": "LIVE", "location": "TP. Hồ Chí Minh", "starting_price": 4900}, {"id": 2, "date": "2027-01-03T12:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/002/cover.webp", "title": "Saigon Jazz Night", "status": "LIVE", "location": "Riverside Hall, Ho Chi Minh City", "starting_price": 3500}, {"id": 3, "date": "2027-01-10T06:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/003/cover.webp", "title": "Dalat Highland Marathon", "status": "LIVE", "location": "Xuan Huong Lake, Dalat", "starting_price": 3500}]	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07
4	ca-hoi-hoang-004	Cá Hồi Hoang	Ban nhạc Alternative	BAND	t	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/avatars/avatar_004.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_004.webp	Alternative Rock	Dấu ấn rock độc đáo qua nhiều mùa tour diễn cháy vé toàn quốc.	Đà Lạt / TP.HCM	Mỗi đêm diễn là một hành trình mới.	142000	["TicketFlow Featured 2026", "Alternative Rock"]	[{"url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_004.webp", "caption": "Cá Hồi Hoang"}]	[]	{"shows_count": 24, "years_active": 9}	\N	["Live Concert", "Festival Headliner"]	["TicketFlow Official", "VNPay Partner"]	\N	{"website": "https://ticketflow.local"}	[{"id": 1, "date": "2026-12-27T09:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/001/cover.webp", "title": "Global Tech Summit 2026", "status": "LIVE", "location": "TP. Hồ Chí Minh", "starting_price": 4900}, {"id": 2, "date": "2027-01-03T12:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/002/cover.webp", "title": "Saigon Jazz Night", "status": "LIVE", "location": "Riverside Hall, Ho Chi Minh City", "starting_price": 3500}, {"id": 3, "date": "2027-01-10T06:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/003/cover.webp", "title": "Dalat Highland Marathon", "status": "LIVE", "location": "Xuan Huong Lake, Dalat", "starting_price": 3500}]	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07
5	den-vau-005	Đen Vâu	Nghệ sĩ Rap / Hip-hop	ARTIST	t	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/avatars/avatar_005.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_005.webp	Rap / Hip-Hop	Chủ nhân loạt liveshow Show Của Đen ghi dấu với khán giả nhiều thế hệ.	Hà Nội	Mang âm nhạc đi khắp muôn nơi.	512000	["TicketFlow Featured 2026", "Rap / Hip-Hop"]	[{"url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_005.webp", "caption": "Đen Vâu"}]	[]	{"shows_count": 27, "years_active": 10}	\N	["Live Concert", "Festival Headliner"]	["TicketFlow Official", "VNPay Partner"]	\N	{"website": "https://ticketflow.local"}	[{"id": 1, "date": "2026-12-27T09:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/001/cover.webp", "title": "Global Tech Summit 2026", "status": "LIVE", "location": "TP. Hồ Chí Minh", "starting_price": 4900}, {"id": 2, "date": "2027-01-03T12:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/002/cover.webp", "title": "Saigon Jazz Night", "status": "LIVE", "location": "Riverside Hall, Ho Chi Minh City", "starting_price": 3500}, {"id": 3, "date": "2027-01-10T06:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/003/cover.webp", "title": "Dalat Highland Marathon", "status": "LIVE", "location": "Xuan Huong Lake, Dalat", "starting_price": 3500}]	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07
6	touliver-spacespeakers-006	Touliver & SpaceSpeakers	Producer / Collective	BAND	t	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/avatars/avatar_006.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_006.webp	EDM / Hip-Hop	Tổ đội sản xuất âm nhạc điện tử và đại nhạc hội hàng đầu Việt Nam.	TP. Hồ Chí Minh	Định hình chuẩn mực sân khấu điện tử mới.	268000	["TicketFlow Featured 2026", "EDM / Hip-Hop"]	[{"url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_006.webp", "caption": "Touliver & SpaceSpeakers"}]	[]	{"shows_count": 30, "years_active": 11}	\N	["Live Concert", "Festival Headliner"]	["TicketFlow Official", "VNPay Partner"]	\N	{"website": "https://ticketflow.local"}	[{"id": 1, "date": "2026-12-27T09:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/001/cover.webp", "title": "Global Tech Summit 2026", "status": "LIVE", "location": "TP. Hồ Chí Minh", "starting_price": 4900}, {"id": 2, "date": "2027-01-03T12:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/002/cover.webp", "title": "Saigon Jazz Night", "status": "LIVE", "location": "Riverside Hall, Ho Chi Minh City", "starting_price": 3500}, {"id": 3, "date": "2027-01-10T06:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/003/cover.webp", "title": "Dalat Highland Marathon", "status": "LIVE", "location": "Xuan Huong Lake, Dalat", "starting_price": 3500}]	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07
7	global-events-producer-007	Global Events Producer	Đơn vị tổ chức chính thức	ORGANIZER	t	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/avatars/avatar_007.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_007.webp	Concert / Tech Summit	Ban tổ chức chính thức các đại nhạc hội, hội nghị công nghệ và sự kiện thể thao trên TicketFlow.	TP. Hồ Chí Minh	Kiến tạo trải nghiệm sự kiện an toàn và đẳng cấp.	96400	["TicketFlow Featured 2026", "Concert / Tech Summit"]	[{"url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_007.webp", "caption": "Global Events Producer"}]	[]	{"shows_count": 33, "years_active": 12}	{"cities": 12, "max_capacity": "25,000+ khán giả"}	["Sản xuất sân khấu", "Quản lý ticketing"]	["TicketFlow Official", "VNPay Partner"]	{"email": "organizer@ticketflow.local", "hotline": "0908222099"}	{"website": "https://ticketflow.local"}	[{"id": 1, "date": "2026-12-27T09:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/001/cover.webp", "title": "Global Tech Summit 2026", "status": "LIVE", "location": "TP. Hồ Chí Minh", "starting_price": 4900}, {"id": 2, "date": "2027-01-03T12:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/002/cover.webp", "title": "Saigon Jazz Night", "status": "LIVE", "location": "Riverside Hall, Ho Chi Minh City", "starting_price": 3500}, {"id": 3, "date": "2027-01-10T06:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/003/cover.webp", "title": "Dalat Highland Marathon", "status": "LIVE", "location": "Xuan Huong Lake, Dalat", "starting_price": 3500}]	2	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07
8	ticketflow-platform-org-008	Ticketflow Platform Org	Đối tác tổ chức sàn	ORGANIZER	t	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/avatars/avatar_008.webp	https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_008.webp	Festival & Community	Đơn vị vận hành và bảo trợ các sự kiện cộng đồng chính thức của nền tảng TicketFlow.	Hà Nội & TP.HCM	Minh bạch, an toàn và kết nối triệu khán giả.	64200	["TicketFlow Featured 2026", "Festival & Community"]	[{"url": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_008.webp", "caption": "Ticketflow Platform Org"}]	[]	{"shows_count": 36, "years_active": 13}	{"cities": 12, "max_capacity": "25,000+ khán giả"}	["Sản xuất sân khấu", "Quản lý ticketing"]	["TicketFlow Official", "VNPay Partner"]	{"email": "organizer@ticketflow.local", "hotline": "0908222099"}	{"website": "https://ticketflow.local"}	[{"id": 1, "date": "2026-12-27T09:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/001/cover.webp", "title": "Global Tech Summit 2026", "status": "LIVE", "location": "TP. Hồ Chí Minh", "starting_price": 4900}, {"id": 2, "date": "2027-01-03T12:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/002/cover.webp", "title": "Saigon Jazz Night", "status": "LIVE", "location": "Riverside Hall, Ho Chi Minh City", "starting_price": 3500}, {"id": 3, "date": "2027-01-10T06:00:00.000Z", "cover": "https://kmciluchcfajlawrwbgs.supabase.co/storage/v1/object/public/event-images/catalog/events/003/cover.webp", "title": "Dalat Highland Marathon", "status": "LIVE", "location": "Xuan Huong Lake, Dalat", "starting_price": 3500}]	1	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07
\.


--
-- Data for Name: ticket_tiers; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.ticket_tiers (id, event_id, title, description, price, type, initial_quantity, remaining_quantity, min_per_order, max_per_order, is_hidden, sort_order, sale_start_date, created_at, updated_at, deleted_at) FROM stdin;
101	9	Free Ticket	Free Ticket Pass	0.00	FREE	50	50	1	2	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
102	9	General Admission	General Admission Tier	25.00	PAID	300	300	1	10	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
103	9	VIP Pass	VIP Full Access Pass	99.00	PAID	150	150	1	5	f	3	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
1	1	General Admission	Official ticket for general admission	4900.00	PAID	10000	10000	1	5	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
2	1	Free Community Pass	Official ticket for free community pass	0.00	FREE	5000	5000	1	2	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
3	2	Floor Seat	Official ticket for floor seat	3500.00	PAID	80	80	1	6	f	3	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
4	2	Balcony	Official ticket for balcony	7500.00	PAID	40	40	1	4	f	4	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
5	3	10K Bib	Official ticket for 10k bib	2000.00	PAID	200	200	1	4	f	5	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
6	3	Half Marathon	Official ticket for half marathon	4500.00	PAID	120	120	1	2	f	6	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
7	4	Single Screening	Official ticket for single screening	1200.00	PAID	90	90	1	4	f	7	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
8	4	Weekend Pass	Official ticket for weekend pass	2800.00	PAID	60	60	1	4	f	8	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
9	5	Community Seat	Official ticket for community seat	0.00	FREE	80	80	1	2	f	9	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
10	5	Coffee Supporter	Official ticket for coffee supporter	1000.00	DONATION	40	40	1	3	f	10	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
11	6	Dance Floor	Official ticket for dance floor	5500.00	PAID	30	8	1	4	f	11	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
12	6	Mezzanine	Official ticket for mezzanine	12000.00	PAID	16	16	1	2	f	12	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
13	7	Audience	Official ticket for audience	0.00	FREE	100	100	1	2	f	13	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
14	7	Founder Badge	Official ticket for founder badge	2500.00	PAID	24	24	1	2	f	14	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
15	8	Studio Seat	Official ticket for studio seat	8900.00	PAID	28	28	1	2	f	15	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
16	8	Student Seat	Official ticket for student seat	4500.00	PAID	12	12	1	1	f	16	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
201	10	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	250000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
202	10	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	600000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
203	10	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	3	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
204	11	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	300000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
205	11	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	700000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
206	12	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	350000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
207	12	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	800000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
208	12	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	3	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
209	13	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	400000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
210	13	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	900000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
211	14	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	450000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
212	14	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	1000000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
213	14	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	3	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
214	15	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	250000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
215	15	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	600000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
216	16	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	300000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
217	16	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	700000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
218	16	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	3	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
219	17	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	350000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
220	17	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	800000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
221	18	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	400000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
222	18	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	900000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
223	18	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	3	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
224	19	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	450000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
225	19	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	1000000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
226	20	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	250000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
227	20	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	600000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
228	20	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	3	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
229	21	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	300000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
230	21	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	700000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
231	22	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	350000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
232	22	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	800000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
233	22	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	3	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
234	23	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	400000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
235	23	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	900000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
236	24	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	450000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
237	24	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	1000000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
238	24	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	3	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
239	25	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	250000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
240	25	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	600000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
241	26	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	300000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
242	26	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	700000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
243	26	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	3	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
244	27	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	350000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
245	27	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	800000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
246	28	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	400000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
247	28	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	900000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
248	28	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	3	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
249	29	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	450000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
250	29	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	1000000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
251	30	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	250000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
252	30	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	600000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
253	30	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	3	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
254	31	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	300000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
255	31	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	700000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
256	32	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	350000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
257	32	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	800000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
258	32	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	3	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
259	33	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	400000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
260	33	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	900000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
261	34	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	450000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
262	34	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	1000000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
263	34	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	3	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
264	35	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	250000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
265	35	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	600000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
266	36	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	300000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
267	36	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	700000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
268	36	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	3	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
269	37	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	350000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
270	37	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	800000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
271	38	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	400000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
272	38	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	900000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
273	38	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	3	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
274	39	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	450000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
275	39	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	1000000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
276	40	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	250000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
277	40	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	600000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
278	40	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	3	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
279	41	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	300000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
280	41	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	700000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
281	42	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	350000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
282	42	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	800000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
283	42	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	3	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
284	43	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	400000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
285	43	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	900000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
286	44	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	450000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
287	44	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	1000000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
288	44	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	3	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
289	45	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	250000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
290	45	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	600000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
291	46	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	300000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
292	46	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	700000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
293	46	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	3	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
294	47	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	350000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
295	47	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	800000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
296	48	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	400000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
297	48	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	900000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
298	48	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	3	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
299	49	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	450000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
300	49	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	1000000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
301	50	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	250000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
302	50	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	600000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
303	50	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	3	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
304	51	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	300000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
305	51	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	700000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
306	52	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	350000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
307	52	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	800000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
308	52	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	3	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
309	53	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	400000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
310	53	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	900000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
311	54	Vé Tiêu Chuẩn (General)	Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.	450000.00	PAID	100	100	1	6	f	1	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
312	54	Vé VIP Khán Đài (VIP Pass)	Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.	1000000.00	PAID	50	50	1	4	f	2	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
313	54	Vé Sinh Viên / Đăng Ký Sớm (Early Bird)	Số lượng giới hạn dành cho người đăng ký sớm.	0.00	FREE	30	30	1	2	f	3	\N	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.users (id, email, password, first_name, last_name, role, account_id, timezone, created_at, updated_at, deleted_at, phone, is_suspended, avatar_url, description) FROM stdin;
1	admin@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Super	Admin	ADMIN	1	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
2	organizer@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Demo	Organizer	ORGANIZER	2	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
3	attendee@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	John	Attendee	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
4	admin@ticketflow.test	$2a$10$XBZOGDUy.6e2Bvl0nnuYQuDXLqZbI10GWEWOtv0mGYC4j4Azrplra	Dev	Admin	ADMIN	1	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
5	organizer@ticketflow.test	$2a$10$XBZOGDUy.6e2Bvl0nnuYQuDXLqZbI10GWEWOtv0mGYC4j4Azrplra	Dev	Organizer	ORGANIZER	2	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
6	attendee@ticketflow.test	$2a$10$XBZOGDUy.6e2Bvl0nnuYQuDXLqZbI10GWEWOtv0mGYC4j4Azrplra	Dev	Attendee	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
7	scanner@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Gate	Staff	ATTENDEE	2	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
8	user8@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Lan	Bùi	ORGANIZER	2	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
9	user9@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Mai	Đỗ	ORGANIZER	2	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
10	user10@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Nam	Hồ	ORGANIZER	2	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
11	user11@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Oanh	Ngô	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
12	user12@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Phúc	Dương	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
13	user13@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Quang	Lý	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
14	user14@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Sơn	Nguyễn	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
15	user15@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Thảo	Trần	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
16	user16@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Uyên	Lê	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
17	user17@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Việt	Phạm	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
18	user18@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Xuân	Hoàng	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
19	user19@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Yến	Phan	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
20	user20@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	An	Vũ	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
21	user21@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Bình	Đặng	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
22	user22@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Chi	Bùi	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
23	user23@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Dũng	Đỗ	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
24	user24@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Em	Hồ	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
25	user25@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Giang	Ngô	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
26	user26@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Huy	Dương	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
27	user27@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Khoa	Lý	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
28	user28@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Lan	Nguyễn	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
29	user29@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Mai	Trần	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
30	user30@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Nam	Lê	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
31	user31@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Oanh	Phạm	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
32	user32@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Phúc	Hoàng	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
33	user33@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Quang	Phan	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
34	user34@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Sơn	Vũ	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
35	user35@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Thảo	Đặng	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
36	user36@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Uyên	Bùi	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
37	user37@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Việt	Đỗ	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
38	user38@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Xuân	Hồ	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
39	user39@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Yến	Ngô	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
40	user40@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	An	Dương	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
41	user41@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Bình	Lý	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
42	user42@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Chi	Nguyễn	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
43	user43@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Dũng	Trần	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
44	user44@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Em	Lê	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
45	user45@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Giang	Phạm	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
46	user46@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Huy	Hoàng	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
47	user47@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Khoa	Phan	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
48	user48@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Lan	Vũ	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
49	user49@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Mai	Đặng	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
50	user50@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Nam	Bùi	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
51	user51@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Oanh	Đỗ	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
52	user52@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Phúc	Hồ	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
53	user53@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Quang	Ngô	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
54	user54@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Sơn	Dương	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
55	user55@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Thảo	Lý	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
56	user56@ticketflow.local	$2a$10$RGr.PTxkqZfJfpSnlG2Yo.40P3Ylr4ZcbOou52VXcBDmFM/dNUjXy	Uyên	Nguyễn	ATTENDEE	3	UTC	2026-12-13 16:12:57.637163+07	2026-12-13 16:12:57.637163+07	\N	\N	f	\N	\N
\.


--
-- Name: account_users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.account_users_id_seq', 56, true);


--
-- Name: accounts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.accounts_id_seq', 3, true);


--
-- Name: announcements_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.announcements_id_seq', 2, true);


--
-- Name: attendees_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.attendees_id_seq', 170, true);


--
-- Name: audit_logs_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.audit_logs_id_seq', 1, true);


--
-- Name: escrow_deficit_ledger_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.escrow_deficit_ledger_id_seq', 1, false);


--
-- Name: event_media_assets_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.event_media_assets_id_seq', 5, true);


--
-- Name: event_settings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.event_settings_id_seq', 54, true);


--
-- Name: events_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.events_id_seq', 58, true);


--
-- Name: migrations_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.migrations_id_seq', 36, true);


--
-- Name: news_posts_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.news_posts_id_seq', 10, true);


--
-- Name: notifications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.notifications_id_seq', 4, true);


--
-- Name: order_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.order_items_id_seq', 85, true);


--
-- Name: orders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.orders_id_seq', 85, true);


--
-- Name: organizers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.organizers_id_seq', 2, true);


--
-- Name: payment_transactions_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.payment_transactions_id_seq', 1, true);


--
-- Name: promo_codes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.promo_codes_id_seq', 245, true);


--
-- Name: refund_requests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.refund_requests_id_seq', 1, true);


--
-- Name: reports_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.reports_id_seq', 2, true);


--
-- Name: star_follows_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.star_follows_id_seq', 4, true);


--
-- Name: stars_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.stars_id_seq', 8, true);


--
-- Name: ticket_tiers_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.ticket_tiers_id_seq', 317, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.users_id_seq', 56, true);


--
-- Name: account_users account_users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.account_users
    ADD CONSTRAINT account_users_pkey PRIMARY KEY (id);


--
-- Name: accounts accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.accounts
    ADD CONSTRAINT accounts_pkey PRIMARY KEY (id);


--
-- Name: accounts accounts_short_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.accounts
    ADD CONSTRAINT accounts_short_id_key UNIQUE (short_id);


--
-- Name: announcements announcements_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.announcements
    ADD CONSTRAINT announcements_pkey PRIMARY KEY (id);


--
-- Name: attendees attendees_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendees
    ADD CONSTRAINT attendees_pkey PRIMARY KEY (id);


--
-- Name: attendees attendees_public_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendees
    ADD CONSTRAINT attendees_public_id_key UNIQUE (public_id);


--
-- Name: attendees attendees_short_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendees
    ADD CONSTRAINT attendees_short_id_key UNIQUE (short_id);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: escrow_accounts escrow_accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.escrow_accounts
    ADD CONSTRAINT escrow_accounts_pkey PRIMARY KEY (event_id);


--
-- Name: escrow_deficit_ledger escrow_deficit_ledger_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.escrow_deficit_ledger
    ADD CONSTRAINT escrow_deficit_ledger_pkey PRIMARY KEY (id);


--
-- Name: event_media_assets event_media_assets_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_media_assets
    ADD CONSTRAINT event_media_assets_pkey PRIMARY KEY (id);


--
-- Name: event_media_assets event_media_assets_storage_path_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_media_assets
    ADD CONSTRAINT event_media_assets_storage_path_key UNIQUE (storage_path);


--
-- Name: event_settings event_settings_event_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_settings
    ADD CONSTRAINT event_settings_event_id_key UNIQUE (event_id);


--
-- Name: event_settings event_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_settings
    ADD CONSTRAINT event_settings_pkey PRIMARY KEY (id);


--
-- Name: events events_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_pkey PRIMARY KEY (id);


--
-- Name: events events_short_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_short_id_key UNIQUE (short_id);


--
-- Name: migrations migrations_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.migrations
    ADD CONSTRAINT migrations_name_key UNIQUE (name);


--
-- Name: migrations migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.migrations
    ADD CONSTRAINT migrations_pkey PRIMARY KEY (id);


--
-- Name: news_posts news_posts_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.news_posts
    ADD CONSTRAINT news_posts_pkey PRIMARY KEY (id);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: order_items order_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_pkey PRIMARY KEY (id);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: orders orders_public_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_public_id_key UNIQUE (public_id);


--
-- Name: orders orders_short_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_short_id_key UNIQUE (short_id);


--
-- Name: organizers organizers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.organizers
    ADD CONSTRAINT organizers_pkey PRIMARY KEY (id);


--
-- Name: payment_transactions payment_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_transactions
    ADD CONSTRAINT payment_transactions_pkey PRIMARY KEY (id);


--
-- Name: payment_transactions payment_transactions_transaction_reference_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_transactions
    ADD CONSTRAINT payment_transactions_transaction_reference_key UNIQUE (transaction_reference);


--
-- Name: promo_codes promo_codes_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.promo_codes
    ADD CONSTRAINT promo_codes_pkey PRIMARY KEY (id);


--
-- Name: refund_requests refund_requests_idempotency_key_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refund_requests
    ADD CONSTRAINT refund_requests_idempotency_key_key UNIQUE (idempotency_key);


--
-- Name: refund_requests refund_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refund_requests
    ADD CONSTRAINT refund_requests_pkey PRIMARY KEY (id);


--
-- Name: reports reports_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reports
    ADD CONSTRAINT reports_pkey PRIMARY KEY (id);


--
-- Name: star_follows star_follows_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.star_follows
    ADD CONSTRAINT star_follows_pkey PRIMARY KEY (id);


--
-- Name: stars stars_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stars
    ADD CONSTRAINT stars_pkey PRIMARY KEY (id);


--
-- Name: stars stars_slug_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stars
    ADD CONSTRAINT stars_slug_key UNIQUE (slug);


--
-- Name: ticket_tiers ticket_tiers_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ticket_tiers
    ADD CONSTRAINT ticket_tiers_pkey PRIMARY KEY (id);


--
-- Name: account_users uq_account_users_account_user_role; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.account_users
    ADD CONSTRAINT uq_account_users_account_user_role UNIQUE (account_id, user_id, role);


--
-- Name: promo_codes uq_promo_codes_event_id_code; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.promo_codes
    ADD CONSTRAINT uq_promo_codes_event_id_code UNIQUE (event_id, code);


--
-- Name: star_follows uq_star_follows_star_follower; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.star_follows
    ADD CONSTRAINT uq_star_follows_star_follower UNIQUE (star_id, follower_key);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: idx_account_users_role; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_account_users_role ON public.account_users USING btree (role);


--
-- Name: idx_account_users_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_account_users_user_id ON public.account_users USING btree (user_id);


--
-- Name: idx_accounts_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_accounts_email ON public.accounts USING btree (email);


--
-- Name: idx_accounts_is_suspended; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_accounts_is_suspended ON public.accounts USING btree (is_suspended);


--
-- Name: idx_announcements_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_announcements_created_at ON public.announcements USING btree (created_at DESC);


--
-- Name: idx_announcements_created_by; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_announcements_created_by ON public.announcements USING btree (created_by);


--
-- Name: idx_announcements_target_role; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_announcements_target_role ON public.announcements USING btree (target_role);


--
-- Name: idx_announcements_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_announcements_type ON public.announcements USING btree (type);


--
-- Name: idx_attendees_barcode; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_attendees_barcode ON public.attendees USING btree (barcode) WHERE (barcode IS NOT NULL);


--
-- Name: idx_attendees_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_attendees_email ON public.attendees USING btree (email);


--
-- Name: idx_attendees_event_active; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_attendees_event_active ON public.attendees USING btree (event_id, status) WHERE ((status)::text = 'ACTIVE'::text);


--
-- Name: idx_attendees_order_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_attendees_order_id ON public.attendees USING btree (order_id);


--
-- Name: idx_attendees_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_attendees_status ON public.attendees USING btree (status);


--
-- Name: idx_attendees_status_event; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_attendees_status_event ON public.attendees USING btree (event_id, status);


--
-- Name: idx_attendees_ticket_tier_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_attendees_ticket_tier_id ON public.attendees USING btree (ticket_tier_id);


--
-- Name: idx_audit_logs_actor; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_audit_logs_actor ON public.audit_logs USING btree (actor_id, created_at DESC);


--
-- Name: idx_audit_logs_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_audit_logs_created_at ON public.audit_logs USING btree (created_at DESC);


--
-- Name: idx_audit_logs_target; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_audit_logs_target ON public.audit_logs USING btree (target_type, target_id);


--
-- Name: idx_escrow_accounts_payout_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_escrow_accounts_payout_status ON public.escrow_accounts USING btree (payout_status);


--
-- Name: idx_escrow_deficit_ledger_event_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_escrow_deficit_ledger_event_id ON public.escrow_deficit_ledger USING btree (event_id);


--
-- Name: idx_escrow_deficit_ledger_order_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_escrow_deficit_ledger_order_id ON public.escrow_deficit_ledger USING btree (order_id);


--
-- Name: idx_escrow_holding; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_escrow_holding ON public.escrow_accounts USING btree (current_balance) WHERE ((payout_status)::text = 'HOLDING'::text);


--
-- Name: idx_event_media_assets_account_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_event_media_assets_account_id ON public.event_media_assets USING btree (account_id);


--
-- Name: idx_event_media_assets_event_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_event_media_assets_event_id ON public.event_media_assets USING btree (event_id);


--
-- Name: idx_events_account_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_events_account_id ON public.events USING btree (account_id);


--
-- Name: idx_events_account_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_events_account_status ON public.events USING btree (account_id, status) WHERE (deleted_at IS NULL);


--
-- Name: idx_events_organizer_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_events_organizer_id ON public.events USING btree (organizer_id);


--
-- Name: idx_events_paused; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_events_paused ON public.events USING btree (status) WHERE ((status)::text = 'PAUSED'::text);


--
-- Name: idx_events_province_code; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_events_province_code ON public.events USING btree (province_code);


--
-- Name: idx_events_slug; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_events_slug ON public.events USING btree (slug);


--
-- Name: idx_events_start_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_events_start_date ON public.events USING btree (start_date);


--
-- Name: idx_events_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_events_status ON public.events USING btree (status);


--
-- Name: idx_events_status_start; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_events_status_start ON public.events USING btree (status, start_date);


--
-- Name: idx_events_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_events_user_id ON public.events USING btree (user_id);


--
-- Name: idx_news_posts_author_pinned; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_news_posts_author_pinned ON public.news_posts USING btree (author_id, is_pinned DESC, created_at DESC);


--
-- Name: idx_news_posts_category; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_news_posts_category ON public.news_posts USING btree (category);


--
-- Name: idx_news_posts_created_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_news_posts_created_at ON public.news_posts USING btree (created_at DESC);


--
-- Name: idx_news_posts_event_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_news_posts_event_id ON public.news_posts USING btree (event_id);


--
-- Name: idx_news_posts_is_pinned; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_news_posts_is_pinned ON public.news_posts USING btree (is_pinned);


--
-- Name: idx_notifications_event_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_notifications_event_id ON public.notifications USING btree (event_id);


--
-- Name: idx_notifications_is_read; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_notifications_is_read ON public.notifications USING btree (is_read);


--
-- Name: idx_notifications_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_notifications_user_id ON public.notifications USING btree (user_id);


--
-- Name: idx_order_items_order_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_order_items_order_id ON public.order_items USING btree (order_id);


--
-- Name: idx_order_items_ticket_tier_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_order_items_ticket_tier_id ON public.order_items USING btree (ticket_tier_id);


--
-- Name: idx_orders_email; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_email ON public.orders USING btree (email);


--
-- Name: idx_orders_event_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_event_id ON public.orders USING btree (event_id);


--
-- Name: idx_orders_expiry; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_expiry ON public.orders USING btree (reserved_until) WHERE ((status)::text = ANY ((ARRAY['RESERVED'::character varying, 'PENDING_PAYMENT'::character varying])::text[]));


--
-- Name: idx_orders_inventory_released_at; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_inventory_released_at ON public.orders USING btree (inventory_released_at);


--
-- Name: idx_orders_payment_transaction_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_payment_transaction_id ON public.orders USING btree (payment_transaction_id);


--
-- Name: idx_orders_provider_ref_verified; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_provider_ref_verified ON public.orders USING btree (provider_ref_verified);


--
-- Name: idx_orders_provider_txn_ref; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_provider_txn_ref ON public.orders USING btree (provider_txn_ref);


--
-- Name: idx_orders_reserved_until; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_reserved_until ON public.orders USING btree (reserved_until);


--
-- Name: idx_orders_session_secret_hash; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_session_secret_hash ON public.orders USING btree (session_secret_hash);


--
-- Name: idx_orders_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_status ON public.orders USING btree (status);


--
-- Name: idx_orders_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_user_id ON public.orders USING btree (user_id);


--
-- Name: idx_orders_user_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_user_status ON public.orders USING btree (user_id, status) WHERE (deleted_at IS NULL);


--
-- Name: idx_orders_verification_source; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_orders_verification_source ON public.orders USING btree (verification_source);


--
-- Name: idx_organizers_account_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_organizers_account_id ON public.organizers USING btree (account_id);


--
-- Name: idx_payment_transactions_order_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_payment_transactions_order_id ON public.payment_transactions USING btree (order_id);


--
-- Name: idx_payment_transactions_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_payment_transactions_status ON public.payment_transactions USING btree (status);


--
-- Name: idx_promo_codes_code; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_promo_codes_code ON public.promo_codes USING btree (code);


--
-- Name: idx_refund_requests_lease; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_refund_requests_lease ON public.refund_requests USING btree (status, lease_expires_at);


--
-- Name: idx_refund_requests_order_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_refund_requests_order_id ON public.refund_requests USING btree (order_id);


--
-- Name: idx_refund_requests_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_refund_requests_status ON public.refund_requests USING btree (status);


--
-- Name: idx_refund_requests_verified_querydr; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_refund_requests_verified_querydr ON public.refund_requests USING btree (verified_by_querydr);


--
-- Name: idx_reports_pending; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_reports_pending ON public.reports USING btree (created_at DESC) WHERE ((status)::text = 'PENDING'::text);


--
-- Name: idx_reports_reporter; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_reports_reporter ON public.reports USING btree (reporter_id);


--
-- Name: idx_reports_resolved_by; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_reports_resolved_by ON public.reports USING btree (resolved_by);


--
-- Name: idx_reports_status; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_reports_status ON public.reports USING btree (status);


--
-- Name: idx_reports_target; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_reports_target ON public.reports USING btree (target_type, target_id);


--
-- Name: idx_star_follows_user_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_star_follows_user_id ON public.star_follows USING btree (user_id);


--
-- Name: idx_stars_followers_desc; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_stars_followers_desc ON public.stars USING btree (followers_count DESC);


--
-- Name: idx_stars_organizer_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_stars_organizer_id ON public.stars USING btree (organizer_id);


--
-- Name: idx_stars_role_type; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_stars_role_type ON public.stars USING btree (role_type);


--
-- Name: idx_ticket_tiers_event_active; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_ticket_tiers_event_active ON public.ticket_tiers USING btree (event_id) WHERE (deleted_at IS NULL);


--
-- Name: idx_ticket_tiers_event_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_ticket_tiers_event_id ON public.ticket_tiers USING btree (event_id);


--
-- Name: idx_ticket_tiers_is_hidden; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_ticket_tiers_is_hidden ON public.ticket_tiers USING btree (is_hidden);


--
-- Name: idx_ticket_tiers_sort_order; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_ticket_tiers_sort_order ON public.ticket_tiers USING btree (sort_order);


--
-- Name: idx_users_account_id; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_account_id ON public.users USING btree (account_id);


--
-- Name: idx_users_is_suspended; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_is_suspended ON public.users USING btree (is_suspended);


--
-- Name: idx_users_phone; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_phone ON public.users USING btree (phone);


--
-- Name: idx_users_role; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_users_role ON public.users USING btree (role);


--
-- Name: uq_orders_refund_idempotency_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX uq_orders_refund_idempotency_key ON public.orders USING btree (refund_idempotency_key) WHERE (refund_idempotency_key IS NOT NULL);


--
-- Name: account_users account_users_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.account_users
    ADD CONSTRAINT account_users_account_id_fkey FOREIGN KEY (account_id) REFERENCES public.accounts(id) ON DELETE CASCADE;


--
-- Name: account_users account_users_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.account_users
    ADD CONSTRAINT account_users_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: announcements announcements_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.announcements
    ADD CONSTRAINT announcements_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: attendees attendees_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendees
    ADD CONSTRAINT attendees_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id) ON DELETE CASCADE;


--
-- Name: attendees attendees_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendees
    ADD CONSTRAINT attendees_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: attendees attendees_ticket_tier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.attendees
    ADD CONSTRAINT attendees_ticket_tier_id_fkey FOREIGN KEY (ticket_tier_id) REFERENCES public.ticket_tiers(id) ON DELETE RESTRICT;


--
-- Name: audit_logs audit_logs_actor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_actor_id_fkey FOREIGN KEY (actor_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: escrow_accounts escrow_accounts_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.escrow_accounts
    ADD CONSTRAINT escrow_accounts_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id) ON DELETE CASCADE;


--
-- Name: event_media_assets event_media_assets_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_media_assets
    ADD CONSTRAINT event_media_assets_account_id_fkey FOREIGN KEY (account_id) REFERENCES public.accounts(id) ON DELETE CASCADE;


--
-- Name: event_media_assets event_media_assets_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_media_assets
    ADD CONSTRAINT event_media_assets_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id) ON DELETE SET NULL;


--
-- Name: event_settings event_settings_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.event_settings
    ADD CONSTRAINT event_settings_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id) ON DELETE CASCADE;


--
-- Name: events events_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_account_id_fkey FOREIGN KEY (account_id) REFERENCES public.accounts(id) ON DELETE CASCADE;


--
-- Name: events events_organizer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_organizer_id_fkey FOREIGN KEY (organizer_id) REFERENCES public.organizers(id) ON DELETE SET NULL;


--
-- Name: events events_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.events
    ADD CONSTRAINT events_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: news_posts news_posts_author_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.news_posts
    ADD CONSTRAINT news_posts_author_id_fkey FOREIGN KEY (author_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: news_posts news_posts_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.news_posts
    ADD CONSTRAINT news_posts_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id) ON DELETE SET NULL;


--
-- Name: notifications notifications_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id) ON DELETE CASCADE;


--
-- Name: notifications notifications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: order_items order_items_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: order_items order_items_ticket_tier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.order_items
    ADD CONSTRAINT order_items_ticket_tier_id_fkey FOREIGN KEY (ticket_tier_id) REFERENCES public.ticket_tiers(id) ON DELETE RESTRICT;


--
-- Name: orders orders_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id) ON DELETE CASCADE;


--
-- Name: orders orders_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: organizers organizers_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.organizers
    ADD CONSTRAINT organizers_account_id_fkey FOREIGN KEY (account_id) REFERENCES public.accounts(id) ON DELETE CASCADE;


--
-- Name: payment_transactions payment_transactions_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.payment_transactions
    ADD CONSTRAINT payment_transactions_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;


--
-- Name: promo_codes promo_codes_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.promo_codes
    ADD CONSTRAINT promo_codes_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id) ON DELETE CASCADE;


--
-- Name: refund_requests refund_requests_order_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.refund_requests
    ADD CONSTRAINT refund_requests_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id);


--
-- Name: reports reports_reporter_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reports
    ADD CONSTRAINT reports_reporter_id_fkey FOREIGN KEY (reporter_id) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: reports reports_resolved_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.reports
    ADD CONSTRAINT reports_resolved_by_fkey FOREIGN KEY (resolved_by) REFERENCES public.users(id) ON DELETE SET NULL;


--
-- Name: star_follows star_follows_star_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.star_follows
    ADD CONSTRAINT star_follows_star_id_fkey FOREIGN KEY (star_id) REFERENCES public.stars(id) ON DELETE CASCADE;


--
-- Name: star_follows star_follows_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.star_follows
    ADD CONSTRAINT star_follows_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;


--
-- Name: stars stars_organizer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stars
    ADD CONSTRAINT stars_organizer_id_fkey FOREIGN KEY (organizer_id) REFERENCES public.organizers(id) ON DELETE SET NULL;


--
-- Name: ticket_tiers ticket_tiers_event_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.ticket_tiers
    ADD CONSTRAINT ticket_tiers_event_id_fkey FOREIGN KEY (event_id) REFERENCES public.events(id) ON DELETE CASCADE;


--
-- Name: users users_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_account_id_fkey FOREIGN KEY (account_id) REFERENCES public.accounts(id) ON DELETE SET NULL;


--
-- Name: account_users; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.account_users ENABLE ROW LEVEL SECURITY;

--
-- Name: accounts; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;

--
-- Name: announcements; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

--
-- Name: attendees; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.attendees ENABLE ROW LEVEL SECURITY;

--
-- Name: audit_logs; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

--
-- Name: escrow_accounts; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.escrow_accounts ENABLE ROW LEVEL SECURITY;

--
-- Name: escrow_deficit_ledger; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.escrow_deficit_ledger ENABLE ROW LEVEL SECURITY;

--
-- Name: event_media_assets; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.event_media_assets ENABLE ROW LEVEL SECURITY;

--
-- Name: event_settings; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.event_settings ENABLE ROW LEVEL SECURITY;

--
-- Name: events; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

--
-- Name: migrations; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.migrations ENABLE ROW LEVEL SECURITY;

--
-- Name: news_posts; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.news_posts ENABLE ROW LEVEL SECURITY;

--
-- Name: notifications; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

--
-- Name: order_items; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

--
-- Name: orders; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

--
-- Name: organizers; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.organizers ENABLE ROW LEVEL SECURITY;

--
-- Name: payment_transactions; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.payment_transactions ENABLE ROW LEVEL SECURITY;

--
-- Name: promo_codes; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.promo_codes ENABLE ROW LEVEL SECURITY;

--
-- Name: refund_requests; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.refund_requests ENABLE ROW LEVEL SECURITY;

--
-- Name: reports; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

--
-- Name: star_follows; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.star_follows ENABLE ROW LEVEL SECURITY;

--
-- Name: stars; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.stars ENABLE ROW LEVEL SECURITY;

--
-- Name: ticket_tiers; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.ticket_tiers ENABLE ROW LEVEL SECURITY;

--
-- Name: users; Type: ROW SECURITY; Schema: public; Owner: postgres
--

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

--
-- PostgreSQL database dump complete
--

\unrestrict hnJ131w9pA8obk2iHKV0EwNk38Eu7nVk0mHr0pwdBWM2F1NfMHm4xD2zvK1muzf

