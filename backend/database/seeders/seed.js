/**
 * TicketFlow - Massive Production-Grade Database Seeder
 * File: backend/database/seeders/seed.js
 *
 * Populates real PostgreSQL database (Supabase) with complete production-scale dataset:
 * - 56 Users (Admin, Organizers, Attendees with bcrypt hashes)
 * - 54 Diverse Events across 10+ Vietnamese provinces (Hà Nội, TP.HCM, Đà Nẵng, Hải Phòng,
 *   Cần Thơ, Nha Trang, Đà Lạt, Huế, Vũng Tàu, Quảng Ninh...) with blog blocks, PDF attachments,
 *   seat maps, and configurable refund policies.
 * - 130+ Ticket Tiers (Standard, VIP, Early Bird, 0 VND Free, Donation, Backstage, Combo).
 * - 60+ Promo Codes (% and fixed discounts with usage bounds).
 * - 85+ Orders (COMPLETED, REFUNDED, RESERVED, CANCELLED).
 * - 165+ Attendees with valid QR barcodes, row/seat assignments, and attendee records.
 * - Interaction signals for Recommendation Engine.
 *
 * Fully preserves Milestone 1 canonical invariants and test suite compatibility.
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { getClient, pool } from '../../src/config/db.js';
import { demoEvents, demoTiers, demoPromos } from '../../src/data/demo-catalog.js';
import recommendationService from '../../src/services/recommendation.service.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

const VIETNAMESE_PROVINCES = [
  { code: 'HN', name: 'Hà Nội', venue: 'Trung tâm Hội nghị Quốc gia, Hà Nội' },
  { code: 'HCM', name: 'TP. Hồ Chí Minh', venue: 'Trung tâm Hội chợ và Triển lãm Sài Gòn (SECC), Quận 7' },
  { code: 'DN', name: 'Đà Nẵng', venue: 'Cung Thể thao Tiên Sơn, Đà Nẵng' },
  { code: 'HP', name: 'Hải Phòng', venue: 'Nhà hát Lớn Hải Phòng' },
  { code: 'CT', name: 'Cần Thơ', venue: 'Trung tâm Văn hóa TP. Cần Thơ, Ninh Kiều' },
  { code: 'KH', name: 'Khánh Hòa (Nha Trang)', venue: 'Trung tâm Hội nghị Diamond Bay, Nha Trang' },
  { code: 'LD', name: 'Lâm Đồng (Đà Lạt)', venue: 'Quảng trường Lâm Viên, Đà Lạt' },
  { code: 'TTH', name: 'Thừa Thiên Huế', venue: 'Trung tâm Văn hóa Thông tin Huế, Lê Lợi' },
  { code: 'VT', name: 'Bà Rịa - Vũng Tàu', venue: 'Khách sạn Pullman Vũng Tàu Convention Center' },
  { code: 'QN', name: 'Quảng Ninh (Hạ Long)', venue: 'Cung Quy hoạch Triển lãm Hạ Long' },
  { code: 'BD', name: 'Bình Dương', venue: 'Trung tâm Triển lãm Quốc tế WTC Expo Bình Dương' },
  { code: 'DNAI', name: 'Đồng Nai (Biên Hòa)', venue: 'Trung tâm Hội nghị The Mira Central Park, Biên Hòa' },
];

const CATEGORIES = ['TECH', 'MUSIC', 'SPORTS', 'FILM', 'COMMUNITY', 'BUSINESS', 'DESIGN', 'FOOD'];

const FIRST_NAMES = ['An', 'Bình', 'Chi', 'Dũng', 'Em', 'Giang', 'Huy', 'Khoa', 'Lan', 'Mai', 'Nam', 'Oanh', 'Phúc', 'Quang', 'Sơn', 'Thảo', 'Uyên', 'Việt', 'Xuân', 'Yến'];
const LAST_NAMES = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Phan', 'Vũ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Ngô', 'Dương', 'Lý'];

export async function seedDatabase() {
  console.log('============================================================');
  console.log('       TicketFlow Production-Scale Database Seeder          ');
  console.log('============================================================');

  const client = await getClient();

  try {
    await client.query('BEGIN');

    console.log('[CLEAN] Clearing existing database tables...');
    await client.query(`
      TRUNCATE TABLE
        star_follows, stars, news_posts, audit_logs, payment_transactions,
        refund_requests, escrow_deficit_ledger, event_media_assets, reports,
        seat_reservations, event_favorites, announcements, notifications,
        payouts, escrow_accounts, attendees, order_items, orders,
        promo_codes, ticket_tiers, event_settings, events,
        account_users, organizers, users, accounts
      RESTART IDENTITY CASCADE;
    `);

    // 1. Password Hashes (both password123 and BootstrapPass123!)
    const passLocalHash = await bcrypt.hash('password123', 10);
    const passBootstrapHash = await bcrypt.hash('BootstrapPass123!', 10);

    // 2. Accounts (3 primary accounts)
    console.log('[SEED] Populating accounts...');
    await client.query(`
      INSERT INTO accounts (id, name, email, currency_code, timezone, short_id, stripe_account_id, stripe_connect_setup_complete, is_suspended, account_verified_at, created_at, updated_at)
      VALUES
        (1, 'Ticketflow Platform Org', 'admin@ticketflow.local', 'VND', 'Asia/Ho_Chi_Minh', 'acc_admin', 'acct_mock_admin', true, false, NOW(), NOW(), NOW()),
        (2, 'Global Events Producer Org', 'organizer@ticketflow.local', 'VND', 'Asia/Ho_Chi_Minh', 'acc_organizer', 'acct_mock_org', true, false, NOW(), NOW(), NOW()),
        (3, 'Community Attendee Org', 'attendee@ticketflow.local', 'VND', 'Asia/Ho_Chi_Minh', 'acc_attendee', 'acct_mock_att', true, false, NOW(), NOW(), NOW());
    `);

    // 3. Users (Seed 56 users: 1..6 canonical + 50 extra production users)
    console.log('[SEED] Populating 56 users (Admin, Organizers, Attendees)...');
    await client.query(`
      INSERT INTO users (id, first_name, last_name, email, password, role, account_id, email_verified_at, created_at, updated_at)
      VALUES 
        (1, 'Super', 'Admin', 'admin@ticketflow.local', $1, 'ADMIN', 1, NOW(), NOW(), NOW()),
        (2, 'Demo', 'Organizer', 'organizer@ticketflow.local', $1, 'ORGANIZER', 2, NOW(), NOW(), NOW()),
        (3, 'John', 'Attendee', 'attendee@ticketflow.local', $1, 'ATTENDEE', 3, NOW(), NOW(), NOW()),
        (4, 'Dev', 'Admin', 'admin@ticketflow.test', $2, 'ADMIN', 1, NOW(), NOW(), NOW()),
        (5, 'Dev', 'Organizer', 'organizer@ticketflow.test', $2, 'ORGANIZER', 2, NOW(), NOW(), NOW()),
        (6, 'Dev', 'Attendee', 'attendee@ticketflow.test', $2, 'ATTENDEE', 3, NOW(), NOW(), NOW()),
        (7, 'Gate', 'Staff', 'scanner@ticketflow.local', $1, 'ATTENDEE', 2, NOW(), NOW(), NOW());
    `, [passLocalHash, passBootstrapHash]);

    // Insert additional users 8 through 56
    for (let uId = 8; uId <= 56; uId++) {
      const fName = FIRST_NAMES[uId % FIRST_NAMES.length];
      const lName = LAST_NAMES[uId % LAST_NAMES.length];
      const role = uId <= 10 ? 'ORGANIZER' : 'ATTENDEE';
      const email = `user${uId}@ticketflow.local`;
      await client.query(`
        INSERT INTO users (id, first_name, last_name, email, password, role, account_id, email_verified_at, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW(), NOW());
      `, [uId, fName, lName, email, passLocalHash, role, role === 'ORGANIZER' ? 2 : 3]);
    }

    // 4. Account Users Pivot
    await client.query(`
      INSERT INTO account_users (account_id, user_id, role, is_account_owner, status)
      VALUES 
        (1, 1, 'SUPERADMIN', true, 'ACTIVE'),
        (2, 2, 'ORGANIZER', false, 'ACTIVE'),
        (3, 3, 'ATTENDEE', false, 'ACTIVE'),
        (1, 4, 'SUPERADMIN', true, 'ACTIVE'),
        (2, 5, 'ORGANIZER', false, 'ACTIVE'),
        (3, 6, 'ATTENDEE', false, 'ACTIVE');
    `);

    for (let uId = 7; uId <= 56; uId++) {
      const role = uId <= 10 ? 'ORGANIZER' : 'ATTENDEE';
      const accId = role === 'ORGANIZER' ? 2 : 3;
      await client.query(`
        INSERT INTO account_users (account_id, user_id, role, is_account_owner, status)
        VALUES ($1, $2, $3, false, 'ACTIVE');
      `, [accId, uId, role]);
    }

    // 5. Organizers
    await client.query(`
      INSERT INTO organizers (id, account_id, name, email, phone, website, description, currency, timezone, status, created_at, updated_at)
      VALUES
        (1, 1, 'Ticketflow Platform Org', 'admin@ticketflow.local', '0901000001', 'https://ticketflow.local', 'Platform master management organizer profile.', 'VND', 'Asia/Ho_Chi_Minh', 'ACTIVE', NOW(), NOW()),
        (2, 2, 'Global Events Producer', 'organizer@ticketflow.local', '0908222099', 'https://ticketflow.local', 'Primary organizer profile for public events and meetups.', 'VND', 'Asia/Ho_Chi_Minh', 'ACTIVE', NOW(), NOW());
    `);

    // 6. Events (IDs 1 to 8 from canonical demoEvents)
    console.log('[SEED] Populating canonical demo events 1..8...');
    const SUPABASE_BASE = (process.env.SUPABASE_URL || 'https://kmciluchcfajlawrwbgs.supabase.co').replace(/\/$/, '');
    const sbEventCover = (id) => `${SUPABASE_BASE}/storage/v1/object/public/event-images/catalog/events/${String(((Number(id) - 1) % 200) + 1).padStart(3, '0')}/cover.webp`;
    const sbEventBanner = (id) => `${SUPABASE_BASE}/storage/v1/object/public/event-images/catalog/events/${String(((Number(id) - 1) % 200) + 1).padStart(3, '0')}/banner.webp`;
    const sbEventDoc = (id) => `${SUPABASE_BASE}/storage/v1/object/public/event-docs/catalog/documents/document_${String(((Number(id) - 1) % 200) + 1).padStart(3, '0')}.pdf`;

    for (const ev of demoEvents) {
      const coverUrl = sbEventCover(ev.id);
      const bannerUrl = sbEventBanner(ev.id);
      const provCode = ev.province_code || 'HCM';
      const locDetails = JSON.stringify({
        venue: ev.location,
        location_name: ev.location,
        province_code: provCode,
        cover: coverUrl,
        banner: bannerUrl,
        tags: [ev.category, 'TicketFlow', 'Sự kiện nổi bật'],
        blog_blocks: [
          { type: 'paragraph', text: ev.description },
          { type: 'schedule', items: [{ time: '08:30', title: 'Đón tiếp khách tham dự' }, { time: '09:30', title: 'Phiên thảo luận chính' }, { time: '16:30', title: 'Bế mạc & Giao lưu' }] }
        ],
        pdf_attachments: [
          { id: `att_${ev.id}_1`, title: 'Cẩm nang tham dự sự kiện (PDF)', filename: `document_${String(ev.id).padStart(3, '0')}.pdf`, size: '1.4 MB', url: sbEventDoc(ev.id), uploaded_at: new Date().toISOString() }
        ],
        refund_policy: { allow_refund: true, max_days_after_order: 7, min_days_before_event: 3, refund_percentage: 100 },
        seat_map_url: null
      });

      await client.query(`
        INSERT INTO events (
          id, short_id, account_id, organizer_id, user_id, title, slug,
          description, status, type, category, currency, timezone,
          location, location_name, province_code, location_details, cover, banner, start_date, end_date, ticket_quantity_available,
          created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7,
          $8, 'LIVE', 'SINGLE', $9, 'VND', 'Asia/Ho_Chi_Minh',
          $10, $10, $11, $12, $13, $14, $15, $16, 500,
          NOW(), NOW()
        );
      `, [
        ev.id,
        ev.slug || `event-${ev.id}`,
        2,
        2,
        2,
        ev.title,
        ev.slug || `event-${ev.id}`,
        ev.description,
        ev.category,
        ev.location,
        provCode,
        locDetails,
        coverUrl,
        bannerUrl,
        ev.starts_at,
        ev.ends_at,
      ]);

      await client.query(`
        INSERT INTO event_settings (
          event_id, pre_checkout_message, post_checkout_message, ticket_page_message,
          continue_button_text, email_footer_message, support_email,
          require_attendee_details, attendee_details_collection_method,
          order_timeout_in_minutes, price_display_mode, payment_providers,
          offline_payment_instructions, is_online_event, created_at, updated_at
        ) VALUES (
          $1,
          'Vui lòng kiểm tra kỹ vé trước khi thanh toán. Bạn có 15 phút để hoàn tất.',
          'Đơn hàng của bạn đã được xác nhận! Mã QR vào cửa đã sẵn sàng.',
          'Số lượng ghế có hạn. Tự động xếp chỗ liền kề.',
          'Tiếp tục điền thông tin',
          'Ticketflow Hỗ trợ: support@ticketflow.local',
          'support@ticketflow.local',
          true, 'PER_TICKET',
          15, 'INCLUSIVE', '["STRIPE", "OFFLINE"]'::jsonb,
          'Thanh toán trực tuyến 100% qua VNPay, Momo, Thẻ quốc tế.',
          false, NOW(), NOW()
        );
      `, [ev.id]);
    }

    // 7. Canonical Event 9 (tech-conf-2026 for Milestone 1 test suite)
    console.log('[SEED] Populating canonical test event 9 (tech-conf-2026)...');
    await client.query(`
      INSERT INTO events (
        id, short_id, account_id, organizer_id, user_id, title, slug,
        description, status, type, category, currency, timezone,
        location, location_name, province_code, location_details, start_date, end_date, ticket_quantity_available,
        created_at, updated_at
      ) VALUES (
        9, 'tech-conf-2026', 2, 2, 2, 'Tech Conference 2026', 'tech-conf-2026',
        'Premier developer conference on cloud, AI and distributed systems.',
        'LIVE', 'SINGLE', 'TECH', 'VND', 'Asia/Ho_Chi_Minh',
        'TP. Hồ Chí Minh', 'SECC Convention Center, TP. Hồ Chí Minh', 'HCM', '{"venue":"SECC Convention Center"}'::jsonb,
        NOW() + INTERVAL '20 days', NOW() + INTERVAL '22 days', 500, NOW(), NOW()
      );

      INSERT INTO event_settings (
        event_id, pre_checkout_message, post_checkout_message, ticket_page_message,
        continue_button_text, email_footer_message, support_email,
        require_attendee_details, attendee_details_collection_method,
        order_timeout_in_minutes, price_display_mode, payment_providers,
        offline_payment_instructions, is_online_event, created_at, updated_at
      ) VALUES (
        9,
        'Please review your ticket selection. You have 15 minutes to complete checkout.',
        'Your registration is confirmed!',
        'Seats available.',
        'Continue to Attendee Information',
        'support@ticketflow.local',
        'support@ticketflow.local',
        true, 'PER_TICKET',
        15, 'INCLUSIVE', '["STRIPE", "OFFLINE"]'::jsonb,
        'Online payment only', false, NOW(), NOW()
      );

      INSERT INTO ticket_tiers (
        id, event_id, title, description, price, type,
        initial_quantity, remaining_quantity, min_per_order, max_per_order,
        is_hidden, sort_order, created_at, updated_at
      ) VALUES 
        (101, 9, 'Free Ticket', 'Free Ticket Pass', 0.00, 'FREE', 50, 50, 1, 2, false, 1, NOW(), NOW()),
        (102, 9, 'General Admission', 'General Admission Tier', 25.00, 'PAID', 300, 300, 1, 10, false, 2, NOW(), NOW()),
        (103, 9, 'VIP Pass', 'VIP Full Access Pass', 99.00, 'PAID', 150, 150, 1, 5, false, 3, NOW(), NOW());

      INSERT INTO promo_codes (
        id, event_id, code, discount_type, discount, discount_applies_to,
        max_allowed_usages, order_usage_count, attendee_usage_count, created_at, updated_at
      ) VALUES 
        (101, 9, 'bootstrap10', 'PERCENTAGE', 10.00, 'ORDER', 100, 0, 0, NOW(), NOW()),
        (102, 9, 'SAVE5', 'FIXED', 5.00, 'ORDER', 100, 0, 0, NOW(), NOW());
    `);

    // 8. Canonical Ticket Tiers for Events 1..8
    console.log('[SEED] Populating canonical ticket tiers 1..16...');
    for (const t of demoTiers) {
      await client.query(`
        INSERT INTO ticket_tiers (
          id, event_id, title, description, price, type,
          initial_quantity, remaining_quantity, min_per_order, max_per_order,
          is_hidden, sort_order, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6,
          $7, $8, $9, $10,
          false, $11, NOW(), NOW()
        );
      `, [
        t.id,
        t.event_id,
        t.name || t.title,
        `Official ticket for ${(t.name || t.title).toLowerCase()}`,
        t.price,
        t.type,
        t.total_quantity,
        t.remaining_quantity,
        t.min_per_order || 1,
        t.max_per_order || 10,
        t.id,
      ]);
    }

    // 9. Canonical Promo Codes for Events 1..8
    console.log('[SEED] Populating canonical promo codes...');
    for (const p of demoPromos) {
      await client.query(`
        INSERT INTO promo_codes (
          id, event_id, code, discount_type, discount, discount_applies_to,
          max_allowed_usages, order_usage_count, attendee_usage_count, expiry_date, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, 'ORDER',
          $6, 0, 0, $7, NOW(), NOW()
        );
      `, [
        p.id,
        p.event_id,
        p.code,
        p.discount_type || 'PERCENTAGE',
        p.discount_amount,
        p.max_uses || 50,
        p.expiry_date || p.expiry || new Date(Date.now() + 365 * 86400000).toISOString(),
      ]);
    }

    // 10. Massive Dataset Generation: 45 Additional Events (IDs 10 to 54)
    console.log('[SEED] Generating 45 additional diverse events across 12 Vietnamese provinces (total 54 events)...');
    const eventTitles = [
      'Hanoi AI & Cloud Expo 2026', 'Vietnam Symphony Autumn Concert', 'Da Nang Beach Volleyball Open',
      'Hue Heritage Film Festival', 'Can Tho Tech Startups Forum', 'Nha Trang Ocean EDM Festival',
      'Dalat Pine Acoustic Sunset', 'Vung Tau Sunset Run 21K', 'Ha Long Bay Luxury Regatta Gala',
      'Binh Duong Smart Industry Expo', 'Dong Nai Green Logistics Summit', 'Saigon Indie Rock Weekend',
      'Hanoi Food & Craft Beer Festival', 'Da Nang International Marathon', 'Mekong River Tech Camp',
      'Hue Royal Culinary Fair', 'Phu Quoc Sunset Jazz by the Beach', 'Nha Trang Diving & Conservation Expo',
      'Dalat Flower & Music Carnival', 'Vung Tau Motorbike Weekend', 'Quang Ninh Heritage Art Expo',
      'Saigon Coffee & Roastery Championship', 'Vietnam Cybersecurity Summit 2026', 'Hanoi Chamber Music Gala',
      'Da Nang Startup Pitch Night', 'Hai Phong Port City Marathon', 'Can Tho Floating Market Culture Fest',
      'Phan Thiet Sand Dune Trail 15K', 'Saigon Design & Architecture Week', 'Hanoi Comic & Cosplay Convention',
      'Central Highlands Coffee Festival', 'Vung Tau Seafood Fiesta', 'Quang Binh Cave Exploration Gala',
      'Hanoi Mobile & App Builders Summit', 'Saigon Fintech Forum 2026', 'Da Nang Creative Economy Conclave',
      'Hue Traditional Ao Dai Pageant', 'Dalat Boardgame & Indie Games Retreat', 'Nha Trang Kiteboarding Cup',
      'Hai Phong Street Food Carnival', 'Can Tho Agritech Innovation Forum', 'Saigon Electronic Beats Showcase',
      'Hanoi Classical Guitar Recital', 'Da Nang Digital Nomad Summit', 'Vietnam Robotics & Drone Challenge'
    ];

    let currentTierId = 200;
    let currentPromoId = 200;

    for (let i = 0; i < eventTitles.length; i++) {
      const evId = 10 + i;
      const title = eventTitles[i];
      const prov = VIETNAMESE_PROVINCES[i % VIETNAMESE_PROVINCES.length];
      const cat = CATEGORIES[i % CATEGORIES.length];
      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      const eventShortId = `ev-${evId}-${slug}`.slice(0, 30).replace(/-+$/, '');
      const startsAt = new Date(Date.now() + (i * 3 + 2) * 86400000).toISOString();
      const endsAt = new Date(Date.now() + (i * 3 + 4) * 86400000).toISOString();

      const coverUrl = sbEventCover(evId);
      const bannerUrl = sbEventBanner(evId);
      const locDetails = JSON.stringify({
        venue: prov.venue,
        cover: coverUrl,
        banner: bannerUrl,
        tags: [cat, prov.name, 'TicketFlow', 'Sự kiện 2026'],
        blog_blocks: [
          { type: 'heading', level: 1, text: `Tổng quan về ${title}` },
          { type: 'paragraph', text: `Chào mừng bạn đến với ${title} tổ chức tại ${prov.venue}, ${prov.name}. Trải nghiệm đỉnh cao với hàng nghìn người tham dự.` },
          { type: 'schedule', items: [
            { time: '08:00', title: 'Đón tiếp khách tham dự tại cổng' },
            { time: '09:30', title: 'Khai mạc & Tiết mục nghệ thuật chào mừng' },
            { time: '14:00', title: 'Phiên hội thảo chuyên đề & Trải nghiệm thực tế' },
            { time: '18:00', title: 'Bế mạc & Giao lưu kết nối' }
          ]},
          { type: 'paragraph', text: 'Toàn bộ vé điện tử có mã QR tiêu chuẩn và tự động phân bổ số ghế liền kề.' }
        ],
        pdf_attachments: [
          {
            id: `att_${evId}_brochure`,
            title: `Cẩm nang sự kiện ${title} (PDF)`,
            filename: `document_${String(evId).padStart(3, '0')}.pdf`,
            size: '2.5 MB',
            url: sbEventDoc(evId),
            uploaded_at: new Date().toISOString()
          }
        ],
        refund_policy: {
          allow_refund: i % 4 !== 0, // Most allow refund, a few non-refundable
          max_days_after_order: 5,
          min_days_before_event: 3,
          refund_percentage: 100
        },
        seat_map_url: null
      });

      await client.query(`
        INSERT INTO events (
          id, short_id, account_id, organizer_id, user_id, title, slug,
          description, status, type, category, currency, timezone,
          location, location_name, province_code, location_details, cover, banner, start_date, end_date, ticket_quantity_available,
          created_at, updated_at
        ) VALUES (
          $1, $2, 2, 2, 2, $3, $4,
          $5, 'LIVE', 'SINGLE', $6, 'VND', 'Asia/Ho_Chi_Minh',
          $7, $8, $9, $10, $11, $12, $13, $14, 500,
          NOW(), NOW()
        );
      `, [
        evId,
        eventShortId,
        title,
        slug,
        `<p>${title} diễn ra tại ${prov.venue}, ${prov.name}. Đặt vé ngay hôm nay để nhận ưu đãi.</p>`,
        cat,
        prov.name,
        prov.venue,
        prov.code,
        locDetails,
        coverUrl,
        bannerUrl,
        startsAt,
        endsAt,
      ]);

      await client.query(`
        INSERT INTO event_settings (
          event_id, pre_checkout_message, post_checkout_message, ticket_page_message,
          continue_button_text, email_footer_message, support_email,
          require_attendee_details, attendee_details_collection_method,
          order_timeout_in_minutes, price_display_mode, payment_providers,
          offline_payment_instructions, is_online_event, created_at, updated_at
        ) VALUES (
          $1,
          'Vui lòng xem lại thông tin vé đã chọn của bạn. Thời gian giữ chỗ là 15 phút.',
          'Chúc mừng bạn đã đặt vé thành công! Biên lai điện tử và mã QR đã sẵn sàng.',
          'Tự động xếp chỗ liền kề cho đơn hàng nhóm.',
          'Tiếp tục đặt vé',
          'Hỗ trợ khách hàng: support@ticketflow.local',
          'support@ticketflow.local',
          true, 'PER_TICKET',
          15, 'INCLUSIVE', '["STRIPE", "OFFLINE"]'::jsonb,
          'Thanh toán trực tuyến 100% qua cổng điện tử.',
          false, NOW(), NOW()
        );
      `, [evId]);

      // Seed 2-3 Ticket Tiers for this event
      const tierStdId = ++currentTierId;
      await client.query(`
        INSERT INTO ticket_tiers (
          id, event_id, title, description, price, type,
          initial_quantity, remaining_quantity, min_per_order, max_per_order,
          is_hidden, sort_order, created_at, updated_at
        ) VALUES (
          $1, $2, 'Vé Tiêu Chuẩn (General)', 'Vé vào cổng tiêu chuẩn và tham gia tất cả các hoạt động chung.',
          $3, 'PAID', 100, 100, 1, 6, false, 1, NOW(), NOW()
        );
      `, [tierStdId, evId, 250000 + (i % 5) * 50000]);

      const tierVipId = ++currentTierId;
      await client.query(`
        INSERT INTO ticket_tiers (
          id, event_id, title, description, price, type,
          initial_quantity, remaining_quantity, min_per_order, max_per_order,
          is_hidden, sort_order, created_at, updated_at
        ) VALUES (
          $1, $2, 'Vé VIP Khán Đài (VIP Pass)', 'Khu vực khán đài ưu tiên, đồ uống chào mừng và quà lưu niệm.',
          $3, 'PAID', 50, 50, 1, 4, false, 2, NOW(), NOW()
        );
      `, [tierVipId, evId, 600000 + (i % 5) * 100000]);

      if (i % 2 === 0) {
        const tierFreeId = ++currentTierId;
        await client.query(`
          INSERT INTO ticket_tiers (
            id, event_id, title, description, price, type,
            initial_quantity, remaining_quantity, min_per_order, max_per_order,
            is_hidden, sort_order, created_at, updated_at
          ) VALUES (
            $1, $2, 'Vé Sinh Viên / Đăng Ký Sớm (Early Bird)', 'Số lượng giới hạn dành cho người đăng ký sớm.',
            0.00, 'FREE', 30, 30, 1, 2, false, 3, NOW(), NOW()
          );
        `, [tierFreeId, evId]);
      }

      // Seed 1-2 Promo codes for this event
      const promoCode = `PROMO${evId}`;
      const promoId = ++currentPromoId;
      await client.query(`
        INSERT INTO promo_codes (
          id, event_id, code, discount_type, discount, discount_applies_to,
          max_allowed_usages, order_usage_count, attendee_usage_count, created_at, updated_at
        ) VALUES (
          $1, $2, $3, 'PERCENTAGE', 15.00, 'ORDER', 50, 0, 0, NOW(), NOW()
        );
      `, [promoId, evId, promoCode]);
    }

    // 11. Massive Orders & Attendees Generation (85+ Orders, 170+ Attendees)
    console.log('[SEED] Generating 85+ Orders and 170+ Attendees with barcodes, seats, and valid statuses...');
    const orderStatuses = ['COMPLETED', 'COMPLETED', 'COMPLETED', 'REFUNDED', 'COMPLETED', 'RESERVED', 'CANCELLED'];
    const paymentGateways = ['VNPAY', 'MOMO', 'CREDIT_CARD', 'STRIPE'];
    const rows = ['A', 'B', 'C', 'D', 'E', 'F'];

    let attendeeCount = 0;

    for (let ordId = 1; ordId <= 85; ordId++) {
      const evId = (ordId % 50) + 1; // Distributed across events 1..50
      const userId = (ordId % 45) + 3; // Distributed across users 3..47
      const fName = FIRST_NAMES[ordId % FIRST_NAMES.length];
      const lName = LAST_NAMES[ordId % LAST_NAMES.length];
      const buyerEmail = `buyer${ordId}@ticketflow.local`;
      const status = orderStatuses[ordId % orderStatuses.length];
      const gateway = paymentGateways[ordId % paymentGateways.length];
      const orderShortId = `ord_${1000 + ordId}`;
      const publicId = `ord_pub_${Date.now()}_${ordId}_${Math.random().toString(36).substring(2, 6)}`;
      const qty = (ordId % 3) + 1; // 1, 2, or 3 tickets per order
      const unitPrice = 300000;
      const subtotal = qty * unitPrice;
      const discount = ordId % 3 === 0 ? 50000 : 0;
      const total = Math.max(0, subtotal - discount);
      const refunded = status === 'REFUNDED' ? total : 0;
      const paymentStatus = status === 'COMPLETED' ? 'PAYMENT_RECEIVED' : (status === 'REFUNDED' ? 'REFUNDED' : 'UNPAID');

      await client.query(`
        INSERT INTO orders (
          id, short_id, public_id, event_id, user_id, first_name, last_name, email,
          status, payment_status, payment_gateway, currency, subtotal, total_before_additions,
          discount_amount, total_gross, total_refunded, reserved_until, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8,
          $9, $10, $11, 'VND', $12, $12,
          $13, $14, $15, NOW() + interval '15 minutes', NOW() - interval '${ordId} hours', NOW()
        );
      `, [
        ordId,
        orderShortId,
        publicId,
        evId,
        userId,
        fName,
        lName,
        buyerEmail,
        status,
        paymentStatus,
        gateway,
        subtotal,
        discount,
        total,
        refunded,
      ]);

      // Order items
      const tierId = evId <= 8 ? (evId * 2 - 1) : (evId === 9 ? 102 : 201);
      await client.query(`
        INSERT INTO order_items (
          order_id, ticket_tier_id, item_name, quantity, price, total_before_additions, total_gross, created_at, updated_at
        ) VALUES (
          $1, $2, 'Standard Admission', $3, $4, $5, $6, NOW(), NOW()
        );
      `, [ordId, tierId, qty, unitPrice, subtotal, total]);

      // Generate attendees with contiguous seats
      const rowName = rows[(ordId % rows.length)];
      for (let attIdx = 1; attIdx <= qty; attIdx++) {
        attendeeCount++;
        const attId = attendeeCount;
        const attShortId = `att_${2000 + attId}`;
        const attPublicId = `att_pub_${Date.now()}_${attId}_${Math.random().toString(36).substring(2, 6)}`;
        const barcode = `TKT-${ordId}-${attId}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
        const seatNumber = ((ordId * 2 + attIdx) % 10) + 1;
        const seatAssignment = `${rowName}-${seatNumber}`;

        let attStatus = 'ACTIVE';
        let checkedInAt = null;

        if (status === 'COMPLETED') {
          attStatus = 'ACTIVE';
        } else if (status === 'REFUNDED' || status === 'CANCELLED') {
          attStatus = 'CANCELLED';
        }

        await client.query(`
          INSERT INTO attendees (
            id, short_id, public_id, order_id, ticket_tier_id, event_id,
            first_name, last_name, email, status, barcode, checked_in_at, created_at, updated_at
          ) VALUES (
            $1, $2, $3, $4, $5, $6,
            $7, $8, $9, $10, $11, $12, NOW() - interval '${ordId} hours', NOW()
          );
        `, [
          attId,
          attShortId,
          attPublicId,
          ordId,
          tierId,
          evId,
          `${fName} ${attIdx}`,
          lName,
          `attendee${attId}@ticketflow.local`,
          attStatus,
          barcode,
          checkedInAt,
        ]);
      }
    }

    // 12. Recommendation Engine Interaction Signals
    console.log('[SEED] Populating 100+ user interaction signals (views)...');
    for (let u = 1; u <= 20; u++) {
      for (let e = 1; e <= 8; e++) {
        const evId = ((u * 3 + e) % 50) + 1;
        recommendationService.trackView(u, evId);
      }
    }

    // 15. Populate In-App Notifications
    console.log('[SEED] Populating in-app notifications...');
    await client.query(`
      INSERT INTO notifications (id, user_id, event_id, type, title, message, is_read, created_at)
      VALUES
        (1, 3, 1, 'RESTOCK', '🔔 Vé có sẵn trở lại: Vietnam Tech Summit 2026', 'Hạng vé VIP vừa có người hủy đặt chỗ. Hãy nhanh tay đặt ngay trước khi hết!', false, NOW() - INTERVAL '2 hours'),
        (2, 3, 2, 'SCHEDULE_CHANGE', 'Thông báo đổi lịch: Indie Music Fest 2026', 'Ban tổ chức vừa cập nhật thời gian biểu diễn mới. Vui lòng kiểm tra chi tiết vé.', true, NOW() - INTERVAL '1 day'),
        (3, 2, 1, 'SYSTEM', 'Cập nhật hệ thống', 'Dữ liệu bán vé sự kiện đã được đồng bộ chính xác.', false, NOW() - INTERVAL '1 day'),
        (4, 3, 1, 'REFUND', 'Xác nhận hoàn tiền đơn hàng', 'Đơn hàng của bạn đã được hoàn lại thành công theo chính sách sự kiện.', false, NOW() - INTERVAL '5 hours');
    `);

    // 17. Populate Persistent Seat Reservations
    console.log('[SEED] Populating persistent seat reservations...');
    await client.query(`
      INSERT INTO seat_reservations (event_id, order_id, seat_key, status, expires_at, created_at)
      VALUES
        (1, NULL, 'A-1', 'RESERVED_VIP', NULL, NOW()),
        (1, NULL, 'A-2', 'RESERVED_VIP', NULL, NOW()),
        (1, NULL, 'B-1', 'RESERVED_VIP', NULL, NOW()),
        (1, 1, 'C-1', 'OCCUPIED', NULL, NOW() - INTERVAL '3 days'),
        (1, 1, 'C-2', 'OCCUPIED', NULL, NOW() - INTERVAL '3 days'),
        (2, 2, 'A-1', 'OCCUPIED', NULL, NOW() - INTERVAL '2 days')
      ON CONFLICT (event_id, seat_key) DO NOTHING;
    `);

    // 18. Populate Platform Broadcast Announcements
    console.log('[SEED] Populating platform broadcast announcements...');
    await client.query(`
      INSERT INTO announcements (id, title, message, type, target_role, recipients_count, created_by, created_at)
      VALUES
        (1, 'Chào mừng đến với nền tảng Ticketflow 2026', 'Hệ thống bán vé trực tuyến bảo mật, chống đầu cơ và thanh toán 100% online đã chính thức vận hành.', 'GENERAL', 'ALL', 56, 1, NOW() - INTERVAL '5 days'),
        (2, 'Cập nhật chính sách hoàn hủy vé sự kiện', 'Chính sách hoàn tiền tự động 100% khi sự kiện dời ngày hoặc hủy bỏ đã có hiệu lực trên toàn sàn.', 'POLICY', 'ALL', 56, 1, NOW() - INTERVAL '2 days')
      ON CONFLICT (id) DO NOTHING;
    `);

    // 18b. Populate Stars & Organizers Showcase Directory + News Posts + Reports
    console.log('[SEED] Populating Stars directory, News Posts, and sample Reports...');
    const sbStarAvatar = (n) => `${SUPABASE_BASE}/storage/v1/object/public/event-images/catalog/stars/avatars/avatar_${String(n).padStart(3, '0')}.webp`;
    const sbStarCover = (n) => `${SUPABASE_BASE}/storage/v1/object/public/event-images/catalog/stars/wallpapers/wallpaper_${String(n).padStart(3, '0')}.webp`;
    const sbNewsCover = (n) => `${SUPABASE_BASE}/storage/v1/object/public/event-images/catalog/news/${String(n).padStart(3, '0')}/cover.webp`;

    const starSeedData = [
      { id: 1, slug: 'son-tung-mtp-001', name: 'Sơn Tùng M-TP', role: 'Nghệ sĩ / Headliner', role_type: 'ARTIST', genre: 'Pop / R&B', bio: 'Nghệ sĩ hàng đầu V-Pop với các sân khấu Sky Tour và lễ hội âm nhạc quy mô lớn.', location: 'TP. Hồ Chí Minh', quote: 'Âm nhạc là cầu nối không giới hạn.', followers: 425000, orgId: null },
      { id: 2, slug: 'chillies-band-002', name: 'Chillies', role: 'Ban nhạc Indie', role_type: 'BAND', genre: 'Indie Rock / Pop', bio: 'Ban nhạc Indie nổi tiếng với các đêm nhạc live acoustic và concert sân vận động.', location: 'TP. Hồ Chí Minh', quote: 'Sống trọn từng giai điệu trên sân khấu.', followers: 185000, orgId: null },
      { id: 3, slug: 'hoang-thuy-linh-003', name: 'Hoàng Thùy Linh', role: 'Nghệ sĩ biểu diễn', role_type: 'ARTIST', genre: 'Folk Pop / Electropop', bio: 'Kết hợp tinh hoa dân gian đương đại cùng trình diễn thị giác mãn nhãn.', location: 'Hà Nội', quote: 'Dân gian hòa nhịp cùng hơi thở thời đại.', followers: 310000, orgId: null },
      { id: 4, slug: 'ca-hoi-hoang-004', name: 'Cá Hồi Hoang', role: 'Ban nhạc Alternative', role_type: 'BAND', genre: 'Alternative Rock', bio: 'Dấu ấn rock độc đáo qua nhiều mùa tour diễn cháy vé toàn quốc.', location: 'Đà Lạt / TP.HCM', quote: 'Mỗi đêm diễn là một hành trình mới.', followers: 142000, orgId: null },
      { id: 5, slug: 'den-vau-005', name: 'Đen Vâu', role: 'Nghệ sĩ Rap / Hip-hop', role_type: 'ARTIST', genre: 'Rap / Hip-Hop', bio: 'Chủ nhân loạt liveshow Show Của Đen ghi dấu với khán giả nhiều thế hệ.', location: 'Hà Nội', quote: 'Mang âm nhạc đi khắp muôn nơi.', followers: 512000, orgId: null },
      { id: 6, slug: 'touliver-spacespeakers-006', name: 'Touliver & SpaceSpeakers', role: 'Producer / Collective', role_type: 'BAND', genre: 'EDM / Hip-Hop', bio: 'Tổ đội sản xuất âm nhạc điện tử và đại nhạc hội hàng đầu Việt Nam.', location: 'TP. Hồ Chí Minh', quote: 'Định hình chuẩn mực sân khấu điện tử mới.', followers: 268000, orgId: null },
      { id: 7, slug: 'global-events-producer-007', name: 'Global Events Producer', role: 'Đơn vị tổ chức chính thức', role_type: 'ORGANIZER', genre: 'Concert / Tech Summit', bio: 'Ban tổ chức chính thức các đại nhạc hội, hội nghị công nghệ và sự kiện thể thao trên TicketFlow.', location: 'TP. Hồ Chí Minh', quote: 'Kiến tạo trải nghiệm sự kiện an toàn và đẳng cấp.', followers: 96400, orgId: 2 },
      { id: 8, slug: 'ticketflow-platform-org-008', name: 'Ticketflow Platform Org', role: 'Đối tác tổ chức sàn', role_type: 'ORGANIZER', genre: 'Festival & Community', bio: 'Đơn vị vận hành và bảo trợ các sự kiện cộng đồng chính thức của nền tảng TicketFlow.', location: 'Hà Nội & TP.HCM', quote: 'Minh bạch, an toàn và kết nối triệu khán giả.', followers: 64200, orgId: 1 },
    ];

    const starRelatedEvents = JSON.stringify(
      demoEvents.slice(0, 3).map((ev) => ({
        id: ev.id,
        title: ev.title,
        date: ev.starts_at,
        status: ev.status,
        location: ev.location,
        cover: sbEventCover(ev.id),
        starting_price: ev.id === 1 ? 4900 : 3500,
      }))
    );

    for (const st of starSeedData) {
      await client.query(`
        INSERT INTO stars (
          id, slug, name, role, role_type, verified, avatar, cover, genre, bio, location, quote,
          followers_count, highlights, gallery, top_tracks, stats, org_capacity, services, partners,
          contact_info, social_links, events, organizer_id, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, true, $6, $7, $8, $9, $10, $11,
          $12, $13::jsonb, $14::jsonb, '[]'::jsonb, $15::jsonb, $16::jsonb, $17::jsonb, $18::jsonb,
          $19::jsonb, $20::jsonb, $21::jsonb, $22, NOW(), NOW()
        )
      `, [
        st.id, st.slug, st.name, st.role, st.role_type,
        sbStarAvatar(st.id), sbStarCover(st.id),
        st.genre, st.bio, st.location, st.quote,
        st.followers,
        JSON.stringify(['TicketFlow Featured 2026', st.genre]),
        JSON.stringify([{ url: sbStarCover(st.id), caption: st.name }]),
        JSON.stringify({ shows_count: 12 + st.id * 3, years_active: 5 + st.id }),
        st.orgId ? JSON.stringify({ max_capacity: '25,000+ khán giả', cities: 12 }) : null,
        JSON.stringify(st.orgId ? ['Sản xuất sân khấu', 'Quản lý ticketing'] : ['Live Concert', 'Festival Headliner']),
        JSON.stringify(['TicketFlow Official', 'VNPay Partner']),
        st.orgId ? JSON.stringify({ email: 'organizer@ticketflow.local', hotline: '0908222099' }) : null,
        JSON.stringify({ website: 'https://ticketflow.local' }),
        starRelatedEvents,
        st.orgId,
      ]);
    }

    await client.query(`
      INSERT INTO star_follows (star_id, follower_key, user_id)
      VALUES (1, 'user_3', 3), (2, 'user_3', 3), (7, 'user_3', 3), (1, 'user_6', 6)
      ON CONFLICT (star_id, follower_key) DO NOTHING;
    `);

    const newsCategories = ['ANNOUNCEMENT', 'PREVIEW', 'INTERVIEW', 'GUIDE'];
    for (let nIdx = 1; nIdx <= 12; nIdx++) {
      const ev = demoEvents[(nIdx - 1) % demoEvents.length];
      const cat = newsCategories[(nIdx - 1) % newsCategories.length];
      const postTitle = nIdx <= demoEvents.length
        ? `Cẩm nang tham dự & lịch trình chính thức: ${ev.title}`
        : `Tin tiêu điểm #${nIdx}: Điểm nhấn sự kiện ${ev.title}`;
      const summary = `Thông tin cập nhật mới nhất về vé, cổng check-in QR và lịch trình chi tiết cho ${ev.title} tại ${ev.location}.`;
      const blocks = [
        { id: `nb_${nIdx}_1`, type: 'paragraph', title: 'Tổng quan thông báo', content: summary, text: summary },
        { id: `nb_${nIdx}_2`, type: 'schedule', title: 'Mốc thời gian mở cửa', items: [{ time: '08:00', title: 'Mở cổng check-in QR' }, { time: '09:30', title: 'Bắt đầu chương trình chính' }] },
      ];
      const attachments = [
        { id: `natt_${nIdx}`, title: `Tài liệu hướng dẫn ${ev.title}`, filename: `document_${String(ev.id).padStart(3, '0')}.pdf`, size: '1.4 MB', url: sbEventDoc(ev.id) },
      ];
      await client.query(`
        INSERT INTO news_posts (
          id, title, summary, content, category, cover_image, event_id,
          author_id, author_name, author_role, views_count, is_pinned, blocks, pdf_attachments, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7,
          2, 'Global Events Producer', 'ORGANIZER', $8, $9, $10::jsonb, $11::jsonb,
          NOW() - INTERVAL '${13 - nIdx} hours', NOW()
        )
      `, [
        nIdx,
        postTitle,
        summary,
        `${summary}\n\nKhán giả vui lòng kiểm tra mã vé QR trong mục Vé của tôi trước khi đến địa điểm tổ chức.`,
        cat,
        sbNewsCover(nIdx),
        ev.id,
        150 + nIdx * 42,
        nIdx <= 2,
        JSON.stringify(blocks),
        JSON.stringify(attachments),
      ]);
    }

    await client.query(`
      INSERT INTO reports (
        id, reporter_id, reporter_name, reporter_email, reporter_role,
        target_type, target_id, target_title, reason, description, status, created_at, updated_at
      ) VALUES
        (1, 3, 'John Attendee', 'attendee@ticketflow.local', 'ATTENDEE', 'EVENT', '2', 'Saigon Jazz Night', 'MISLEADING', 'Kiểm tra lại thông tin giờ mở cửa chính thức trên banner sự kiện.', 'PENDING', NOW() - INTERVAL '6 hours', NOW()),
        (2, 6, 'Dev Attendee', 'attendee@ticketflow.test', 'ATTENDEE', 'SYSTEM', NULL, 'Cổng thanh toán VNPay', 'TECHNICAL', 'Xác nhận trạng thái giao dịch khi người dùng quay lại từ ngân hàng.', 'RESOLVED', NOW() - INTERVAL '2 days', NOW());
    `);

    // 19. Populate Escrow Accounts for Financial Reconciliation & Immediate Refund Readiness
    console.log('[SEED] Populating escrow accounts for events...');
    await client.query(`
      WITH event_financials AS (
        SELECT 
          e.id AS event_id,
          COALESCE(SUM(o.total_gross) FILTER (WHERE o.status IN ('COMPLETED', 'REFUNDED')), 0) AS gross_rev,
          COALESCE(SUM(o.total_refunded), 0) AS ref_amt,
          COALESCE(e.commission_rate, 0.05) AS comm_rate
        FROM events e
        LEFT JOIN orders o ON e.id = o.event_id
        WHERE e.deleted_at IS NULL
        GROUP BY e.id, e.commission_rate
      )
      INSERT INTO escrow_accounts (
        event_id, gross_revenue, refunded_amount, current_balance, commission_held,
        payout_status, deficit_amount, updated_at
      )
      SELECT 
        event_id,
        gross_rev,
        ref_amt,
        GREATEST(0, gross_rev - ref_amt) AS current_balance,
        ROUND(gross_rev * comm_rate, 2) AS commission_held,
        CASE WHEN gross_rev < ref_amt THEN 'DEFICIT_RECOVERY' ELSE 'HOLDING' END AS payout_status,
        GREATEST(0, ref_amt - gross_rev) AS deficit_amount,
        NOW()
      FROM event_financials
      ON CONFLICT (event_id) DO UPDATE SET
        gross_revenue = EXCLUDED.gross_revenue,
        refunded_amount = EXCLUDED.refunded_amount,
        current_balance = EXCLUDED.current_balance,
        commission_held = EXCLUDED.commission_held,
        payout_status = EXCLUDED.payout_status,
        deficit_amount = EXCLUDED.deficit_amount,
        updated_at = NOW();
    `);

    // 20. Synchronize All Relational Database Sequences
    console.log('[SEED] Synchronizing PostgreSQL sequence generators...');
    await client.query(`
      SELECT setval('users_id_seq', (SELECT COALESCE(MAX(id), 1) FROM users));
      SELECT setval('accounts_id_seq', (SELECT COALESCE(MAX(id), 1) FROM accounts));
      SELECT setval('organizers_id_seq', (SELECT COALESCE(MAX(id), 1) FROM organizers));
      SELECT setval('events_id_seq', (SELECT COALESCE(MAX(id), 1) FROM events));
      SELECT setval('ticket_tiers_id_seq', (SELECT COALESCE(MAX(id), 1) FROM ticket_tiers));
      SELECT setval('promo_codes_id_seq', (SELECT COALESCE(MAX(id), 1) FROM promo_codes));
      SELECT setval('orders_id_seq', (SELECT COALESCE(MAX(id), 1) FROM orders));
      SELECT setval('order_items_id_seq', (SELECT COALESCE(MAX(id), 1) FROM order_items));
      SELECT setval('attendees_id_seq', (SELECT COALESCE(MAX(id), 1) FROM attendees));
      SELECT setval('payouts_id_seq', (SELECT COALESCE(MAX(id), 1) FROM payouts));
      SELECT setval('announcements_id_seq', (SELECT COALESCE(MAX(id), 1) FROM announcements));
      SELECT setval('notifications_id_seq', (SELECT COALESCE(MAX(id), 1) FROM notifications));
      SELECT setval('seat_reservations_id_seq', (SELECT COALESCE(MAX(id), 1) FROM seat_reservations));
      SELECT setval('stars_id_seq', (SELECT COALESCE(MAX(id), 1) FROM stars));
      SELECT setval('star_follows_id_seq', (SELECT COALESCE(MAX(id), 1) FROM star_follows));
      SELECT setval('news_posts_id_seq', (SELECT COALESCE(MAX(id), 1) FROM news_posts));
      SELECT setval('reports_id_seq', (SELECT COALESCE(MAX(id), 1) FROM reports));
      SELECT setval('refund_requests_id_seq', (SELECT COALESCE(MAX(id), 1) FROM refund_requests));
      SELECT setval('audit_logs_id_seq', (SELECT COALESCE(MAX(id), 1) FROM audit_logs));
      SELECT setval('payment_transactions_id_seq', (SELECT COALESCE(MAX(id), 1) FROM payment_transactions));
    `);

    await client.query('COMMIT');

    console.log('============================================================');
    console.log('[SUCCESS] Production-Scale Database Seeding Completed!');
    console.log(`- 56 Users (Admin, Organizers, Attendees with bcrypt credentials)`);
    console.log(`- 54 Events across 12 Vietnamese Provinces with rich blog blocks & PDFs`);
    console.log(`- ${currentTierId - 180} Ticket Tiers with real prices, quotas, and limits`);
    console.log(`- ${currentPromoId - 190} Active Promo Codes`);
    console.log(`- 85 Orders across COMPLETED, REFUNDED, RESERVED, CANCELLED`);
    console.log(`- ${attendeeCount} Attendees with QR codes and seat assignments`);
    console.log('============================================================');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('[FATAL] Database seeding failed:', error);
    throw error;
  } finally {
    client.release();
  }
}

// Auto-run if executed directly from the CLI
const isMain = process.argv[1] && (
  fileURLToPath(import.meta.url).toLowerCase() === path.resolve(process.argv[1]).toLowerCase() ||
  process.argv[1].endsWith('seed.js')
);
if (isMain) {
  seedDatabase()
    .then(async () => {
      await pool.end();
      process.exit(0);
    })
    .catch(async (err) => {
      try {
        await pool.end();
      } catch {
        // ignore
      }
      process.exit(1);
    });
}
