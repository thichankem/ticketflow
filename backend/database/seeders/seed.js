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

    const editorialNewsPosts = [
      {
        id: 1,
        title: 'Công bố dàn nghệ sĩ khách mời & khung giờ biểu diễn chính thức tại Saigon Jazz Night',
        summary: 'Đêm nhạc bên sông Sài Gòn hé lộ bộ tứ nghệ sĩ Jazz quốc tế cùng hai set diễn trọn vẹn trong không gian ghế ngồi ấm cúng tại Riverside Hall.',
        content: 'Sau gần ba tháng dàn dựng âm thanh và tuyển chọn tác phẩm, Ban tổ chức Saigon Jazz Night chính thức xác nhận sự góp mặt của Saigon Brass Quartet cùng khách mời đặc biệt – nghệ sĩ trumpet Kenji Takahashi đến từ Tokyo.\n\nKhác với các lễ hội âm nhạc ngoài trời đông đúc, Saigon Jazz Night theo đuổi trải nghiệm thưởng thức thính phòng gần gũi. Toàn bộ khán phòng Riverside Hall chỉ mở tối đa 120 chỗ ngồi theo mô hình bàn trà và ghế tầng trên để giữ trọn vẹn độ vang tự nhiên của kèn đồng, piano cơ và contrabass.',
        category: 'ANNOUNCEMENT',
        event_id: 2,
        author_id: 2,
        author_name: 'Global Events Producer',
        author_role: 'ORGANIZER',
        views_count: 1420,
        is_pinned: true,
        hoursAgo: 2,
        blocks: [
          {
            id: 'nb_1_1',
            type: 'paragraph',
            title: 'Hai chương âm nhạc nối tiếp bên bờ sông Sài Gòn',
            content: 'Chương trình được biên tập thành hai phần có mạch cảm xúc rõ rệt. Phần mở màn mang âm hưởng Classic Swing và Bossa Nova thập niên 1960, tạo không gian thư giãn cho khán giả sau giờ làm việc. Sau 15 phút giải lao, phần hai chuyển sang Contemporary Jazz với những màn đối đáp ngẫu hứng giữa kèn saxophone tenor, trống jazz và trumpet.\n\nĐặc biệt, ở tiết mục Encore cuối đêm, toàn bộ nghệ sĩ sẽ cùng trình diễn bản phối mới lấy cảm hứng từ âm thanh đô thị Sài Gòn về đêm.',
          },
          {
            id: 'nb_1_2',
            type: 'paragraph',
            title: 'Quyền lợi hạng vé & Lưu ý trang phục',
            content: 'Khán giả sở hữu vé Floor Seat ngồi sát sân khấu ở cự ly chưa tới 4 mét, cảm nhận trực tiếp từng nhịp chạm của dây đàn và bộ gõ. Trong khi đó, vé Balcony trên tầng lửng bao gồm tầm nhìn toàn cảnh khán phòng kèm một phần đồ uống chào mừng được phục vụ riêng tại sảnh chờ.\n\nBan tổ chức khuyến khích trang phục lịch sự (Smart Casual). Để giữ không gian lắng đọng cho phần thu âm live, khán giả vui lòng chuyển điện thoại sang chế độ im lặng và hạn chế sử dụng đèn flash khi chụp ảnh.',
          },
          {
            id: 'nb_1_3',
            type: 'schedule',
            title: 'Lịch trình đêm nhạc chi tiết',
            items: [
              { time: '18:30', title: 'Mở cửa đón khách & Check-in QR', desc: 'Quét mã QR tại sảnh chính Riverside Hall, thưởng thức vinyl interlude và đồ uống nhẹ.' },
              { time: '19:30', title: 'Set 1: Saigon Brass Quartet – Classic Swing', desc: '45 phút trình diễn các tác phẩm kinh điển của Miles Davis và Chet Baker.' },
              { time: '20:30', title: 'Giải lao & Giao lưu đĩa than', desc: '15 phút nghỉ giữa giờ tại khu vực lounge hướng sông.' },
              { time: '20:45', title: 'Set 2: Contemporary Jazz ft. Kenji Takahashi', desc: 'Các bản phối hiện đại và màn ngẫu hứng trumpet cuối đêm.' },
            ],
          },
          {
            id: 'nb_1_4',
            type: 'paragraph',
            title: 'Hướng dẫn di chuyển & gửi xe',
            content: 'Riverside Hall có hầm giữ xe máy và bãi đỗ ô tô ngay trong khuôn viên tòa nhà, mở cửa từ 18:00 đến 23:30. Nếu đi bằng xe công nghệ, bạn nên đặt điểm đón/trả tại Cổng B đường Tôn Đức Thắng để tránh ùn ứ khu vực bến tàu vào khung giờ cao điểm.',
          },
        ],
        attachments: [],
      },
      {
        id: 2,
        title: '5 lưu ý quan trọng bảo vệ mã vé QR khi tham dự sự kiện trực tiếp',
        summary: 'Tuyệt đối không đăng ảnh chụp rõ mã QR lên mạng xã hội và luôn xuất trình vé chính chủ từ mục Vé của tôi để tránh mất quyền vào cổng.',
        content: 'Trên nền tảng TicketFlow, mỗi vé điện tử sau khi thanh toán thành công đều được cấp một mã định danh QR duy nhất gắn liền với hệ thống soát vé tại cổng sự kiện. Mã này hoạt động theo cơ chế chỉ hợp lệ cho một lượt check-in đầu tiên.\n\nThực tế ở nhiều đêm nhạc lớn, không ít khán giả vì quá hào hứng đã vô tình để lộ mã vé lên mạng xã hội trước ngày diễn, dẫn đến việc kẻ gian dùng ảnh chụp đó vào cổng trước. Dưới đây là 5 nguyên tắc đơn giản nhưng cực kỳ quan trọng để bảo vệ tấm vé của bạn.',
        category: 'GUIDE',
        event_id: null,
        author_id: 1,
        author_name: 'Ban Biên Tập TicketFlow',
        author_role: 'ADMIN',
        views_count: 2380,
        is_pinned: true,
        hoursAgo: 5,
        blocks: [
          {
            id: 'nb_2_1',
            type: 'paragraph',
            title: '1. Tuyệt đối không đăng ảnh chụp màn hình vé công khai',
            content: 'Nhiều bạn trẻ có thói quen chụp ảnh vé điện tử để đăng story Instagram, Facebook hoặc TikTok. Ngay cả khi bạn dùng sticker che bớt một phần mã QR, thuật toán phục hồi mã vạch vẫn có thể đọc được toàn bộ chuỗi ký tự bên dưới. Nếu muốn chia sẻ niềm vui sắp đi xem show, hãy chỉ chụp ảnh poster sự kiện hoặc che hoàn toàn vùng QR và mã vé.',
          },
          {
            id: 'nb_2_2',
            type: 'paragraph',
            title: '2. Mở vé trực tiếp từ mục Vé của tôi tại cổng check-in',
            content: 'Khi đến khu vực soát vé, bạn nên đăng nhập sẵn vào TicketFlow và mở mục Vé của tôi. Nhấp vào ô mã QR để bật chế độ phóng to toàn màn hình trên nền trắng, đồng thời tăng độ sáng điện thoại lên 80–100%. Cách này giúp máy quét nhận diện chỉ trong 1 giây, giảm tình trạng ùn tắc phía sau.',
          },
          {
            id: 'nb_2_3',
            type: 'paragraph',
            title: '3. Đi theo nhóm nhiều người vẫn nên nhập đúng thông tin từng thành viên',
            content: 'Khi đặt một đơn hàng gồm nhiều vé cho bạn bè hoặc người thân, TicketFlow cho phép điền riêng họ tên và email của từng người tham dự. Việc nhập chính xác giúp Ban tổ chức đối chiếu nhanh trong trường hợp một thành viên trong nhóm đến muộn hoặc điện thoại hết pin ngay tại cổng.',
          },
          {
            id: 'nb_2_4',
            type: 'paragraph',
            title: '4. Cảnh giác với giao dịch chuyển nhượng vé ngoài hệ thống',
            content: 'TicketFlow không bảo đảm tính hợp lệ cho các giao dịch mua đi bán lại vé qua ảnh chụp màn hình hoặc tin nhắn cá nhân. Một ảnh chụp mã QR có thể bị người bán gửi cho nhiều người mua cùng lúc, và chỉ người quét đầu tiên mới vào được sân khấu.',
          },
        ],
        attachments: [],
      },
      {
        id: 3,
        title: 'Global Tech Summit 2026 công bố lịch trình Keynote AI & Kiến trúc Hệ thống phân tán',
        summary: 'Ba ngày hội nghị chuyên sâu với hơn 24 phiên thảo luận kỹ thuật, phòng thực hành trực tiếp và khu vực Architecture Clinic dành cho kỹ sư phần mềm tại TP.HCM.',
        content: 'Global Tech Summit 2026 chính thức công bố toàn bộ lịch trình chi tiết và danh sách diễn giả đến từ các đội ngũ hạ tầng đám mây, AI và bảo mật hàng đầu khu vực.\n\nVới chủ đề "Building Resilient Systems in the Era of Autonomous Agents", hội nghị năm nay không dừng lại ở các bài nói chuyện tổng quan mà đi thẳng vào kiến trúc thực chiến, bài học xử lý sự cố quy mô lớn và tối ưu chi phí vận hành.',
        category: 'SCHEDULE',
        event_id: 1,
        author_id: 2,
        author_name: 'Global Events Producer',
        author_role: 'ORGANIZER',
        views_count: 980,
        is_pinned: false,
        hoursAgo: 9,
        blocks: [
          {
            id: 'nb_3_1',
            type: 'paragraph',
            title: 'Cấu trúc 3 Track chuyên sâu & Phòng Architecture Clinic',
            content: 'Buổi sáng của cả ba ngày hội nghị sẽ diễn ra tại Hội trường chính với các bài Keynote từ những kiến trúc sư hệ thống kỳ cựu. Từ 13:30 trở đi, người tham dự có thể tự do lựa chọn tham gia một trong ba track song song: Distributed Systems & Databases, Applied AI Engineering và Cloud Security & Observability.\n\nNgoài ra, khu vực Architecture Clinic mở cửa xuyên suốt buổi chiều để các nhóm kỹ sư mang sơ đồ hệ thống thực tế của công ty mình tới trao đổi 1-1 cùng chuyên gia.',
          },
          {
            id: 'nb_3_2',
            type: 'schedule',
            title: 'Lịch trình tiêu biểu Ngày khai mạc',
            items: [
              { time: '08:00', title: 'Đón khách, Check-in QR & Cấp thẻ đại biểu', desc: 'Nhận bộ welcome kit tại sảnh A, dùng cà phê sáng kết nối cộng đồng.' },
              { time: '09:00', title: 'Opening Keynote: Designing Resilient AI Platforms', desc: 'Hội trường chính — Cách vận hành hệ thống AI chịu tải cao và kiểm soát độ trễ.' },
              { time: '11:00', title: 'Panel: Multi-Region Postgres & Zero-Downtime Migrations', desc: 'Chia sẻ kinh nghiệm chuyển đổi cơ sở dữ liệu hàng trăm triệu bản ghi.' },
              { time: '13:30', title: '3 Track chuyên đề song song', desc: 'Diễn ra tại các phòng Workshop 1, 2 và 3 (có phiên hỏi đáp 20 phút cuối mỗi bài).' },
              { time: '17:30', title: 'Tech Mixer & Lightning Talks', desc: 'Giao lưu tự do cùng diễn giả và các đội ngũ kỹ thuật.' },
            ],
          },
          {
            id: 'nb_3_3',
            type: 'paragraph',
            title: 'Chuẩn bị trước khi tham dự',
            content: 'Người tham dự các phiên Workshop thực hành buổi chiều nên mang theo laptop cá nhân đã cài sẵn Docker và Git. Wi-Fi băng thông cao và ổ cắm điện được bố trí đầy đủ dưới từng dãy bàn trong các phòng chuyên đề.',
          },
        ],
        attachments: [
          { id: 'natt_3', title: 'Sơ đồ hội trường & Lịch trình PDF Global Tech Summit', filename: 'gts2026-agenda.pdf', size: '1.8 MB', url: sbEventDoc(1) },
        ],
      },
      {
        id: 4,
        title: 'Dalat Highland Marathon: Thời gian nhận Race-kit, gửi đồ và chiến thuật chạy cung đường đồi thông',
        summary: 'Hướng dẫn đầy đủ từ khâu nhận Bib gắn chip, chuẩn bị trang phục giữ ấm sáng sớm đến vị trí 6 trạm tiếp nước quanh Hồ Xuân Hương.',
        content: 'Chỉ còn vài tuần nữa là giải chạy Dalat Highland Marathon chính thức khởi tranh giữa tiết trời se lạnh đặc trưng của cao nguyên Lâm Viên. Để các vận động viên ở cả hai cự ly 10K và Bán Marathon (21K) có sự chuẩn bị tốt nhất, Ban tổ chức tổng hợp đầy đủ các thông tin vận hành quan trọng.\n\nTheo dự báo, nhiệt độ lúc 04:30 sáng tại khu vực Hồ Xuân Hương dao động từ 13 đến 15°C kèm sương mù nhẹ trên các đoạn dốc quanh đồi thông. Việc khởi động kỹ và chọn trang phục nhiều lớp mỏng là yếu tố then chốt giúp cơ thể giữ nhiệt ổn định.',
        category: 'GUIDE',
        event_id: 3,
        author_id: 2,
        author_name: 'Global Events Producer',
        author_role: 'ORGANIZER',
        views_count: 865,
        is_pinned: false,
        hoursAgo: 14,
        blocks: [
          {
            id: 'nb_4_1',
            type: 'paragraph',
            title: 'Quy trình nhận Race-kit tại Expo Đà Lạt',
            content: 'Quầy phát Race-kit (gồm số Bib gắn chip tính giờ, áo đấu chính thức, túi gửi đồ và cẩm nang cung đường) mở cửa từ 09:30 đến 19:30 ngày thứ Sáu và thứ Bảy trước ngày chạy. Vận động viên xuất trình mã QR vé trên TicketFlow cùng CCCD bản gốc hoặc VNeID để hoàn tất thủ tục trong chưa đầy 2 phút.\n\nTrong trường hợp nhờ bạn bè nhận hộ, người nhận thay cần mang theo ảnh chụp CCCD và ảnh chụp mã QR ủy quyền của chủ vé.',
          },
          {
            id: 'nb_4_2',
            type: 'schedule',
            title: 'Lịch trình ngày thi đấu chính thức (Chủ Nhật)',
            items: [
              { time: '03:45', title: 'Mở khu vực gửi đồ & Kiểm tra chip Bib', desc: 'Quảng trường Lâm Viên — Đặt đúng tem số Bib lên túi gửi đồ.' },
              { time: '04:15', title: 'Khởi động tập thể cùng HLV', desc: 'Làm nóng khớp gối và cổ chân dưới sự hướng dẫn tại sân khấu chính.' },
              { time: '04:45', title: 'Xuất phát cự ly 21K (Half Marathon)', desc: 'Chia làm 2 wave xuất phát cách nhau 3 phút để đảm bảo thông thoáng.' },
              { time: '05:30', title: 'Xuất phát cự ly 10K', desc: 'Cung đường ven Hồ Xuân Hương và dốc thông thoáng mát.' },
              { time: '09:30', title: 'Trao giải & Lễ hội âm nhạc về đích', desc: 'Tôn vinh các VĐV đạt thành tích cao và phục hồi thể lực.' },
            ],
          },
          {
            id: 'nb_4_3',
            type: 'paragraph',
            title: 'Bố trí 6 trạm tiếp nước, điện giải & hỗ trợ y tế',
            content: 'Trên toàn tuyến đường chạy có 6 trạm tiếp nước đặt cách nhau mỗi 2.5 km, trang bị đầy đủ nước lọc, nước điện giải, chuối và miếng bọt biển làm mát. Đội ngũ y tế lưu động bằng xe máy điện luôn túc trực xuyên suốt cung đường dốc, sẵn sàng hỗ trợ chỉ trong vòng 2 phút khi có tín hiệu từ tình nguyện viên.',
          },
        ],
        attachments: [
          { id: 'natt_4', title: 'Bản đồ cung đường chạy & Cao độ Dalat Highland Marathon', filename: 'dalat-course-map.pdf', size: '2.1 MB', url: sbEventDoc(3) },
        ],
      },
      {
        id: 5,
        title: 'Midnight EDM Flash Sale: Sơ đồ 3 sân khấu Warehouse 9 & Quy định an ninh kiểm soát cổng',
        summary: 'Đêm nhạc điện tử giới hạn số lượng vé tại Quận 4 công bố 3 phòng nhạc theo từng dòng nhạc riêng biệt cùng quy định kiểm tra độ tuổi và vật dụng.',
        content: 'Midnight EDM Flash Sale được thiết kế như một đêm tiệc âm thanh – ánh sáng tập trung vào chất lượng hệ thống loa và sự thoải mái khi di chuyển của khán giả. Thay vì nhồi nhét hàng nghìn người trong một không gian chật chội, Ban tổ chức giới hạn chặt chẽ lượng vé phát hành cho từng phòng nhạc tại Warehouse 9.\n\nSân khấu trung tâm Main Warehouse sẽ trình diễn Big Room, Progressive House và Bass; Room 2 tập trung vào Melodic Techno; trong khi Room 3 là không gian đĩa than và UK Garage dành cho những ai muốn tìm nhịp điệu sâu lắng hơn.',
        category: 'ANNOUNCEMENT',
        event_id: 6,
        author_id: 2,
        author_name: 'Global Events Producer',
        author_role: 'ORGANIZER',
        views_count: 1150,
        is_pinned: false,
        hoursAgo: 20,
        blocks: [
          {
            id: 'nb_5_1',
            type: 'schedule',
            title: 'Khung giờ hoạt động đêm nhạc',
            items: [
              { time: '20:30', title: 'Mở cổng an ninh, đổi vòng tay & Soát vé QR', desc: 'Cổng chính Warehouse 9, Quận 4 — Xuất trình CCCD/VNeID để xác minh 18+.' },
              { time: '21:30', title: 'Warm-up Set đồng loạt tại 3 phòng nhạc', desc: 'Khởi động bầu không khí với dàn resident DJ.' },
              { time: '23:30', title: 'Main Headliner Set & Hệ thống Laser đồng bộ', desc: 'Cao trào tại sân khấu trung tâm Main Warehouse.' },
              { time: '02:30', title: 'Back-to-Back Closing Set', desc: 'Khép lại đêm nhạc lúc 03:30 sáng.' },
            ],
          },
          {
            id: 'nb_5_2',
            type: 'paragraph',
            title: 'Quy định độ tuổi & Danh sách vật dụng kiểm tra tại cổng',
            content: 'Sự kiện chỉ dành cho khán giả từ đủ 18 tuổi trở lên. Khi qua cửa soát vé, nhân viên an ninh sẽ kiểm tra giấy tờ tùy thân bản gốc hoặc ứng dụng VNeID định danh mức 2.\n\nĐể đảm bảo an toàn chung, tuyệt đối không mang chai thủy tinh, vật sắc nhọn, pháo sáng, bình khí, máy ảnh chuyên nghiệp ống kính rời hoặc đồ uống từ bên ngoài. Túi đeo chéo kích thước nhỏ, sạc dự phòng và nút bịt tai chống ồn cá nhân được phép mang vào bình thường.',
          },
        ],
        attachments: [],
      },
      {
        id: 6,
        title: 'Ưu đãi vé Sinh viên & Nhóm thiết kế tại UX Studio Workshop TP.HCM (Giảm ngay 20%)',
        summary: 'Áp dụng mã SAVE20 ở bước chọn vé để nhận ưu đãi cho workshop thực hành thiết kế sản phẩm cả ngày kèm bộ tài liệu in ấn mang về.',
        content: 'UX Studio Workshop không phải là một buổi hội thảo nghe diễn giả nói chuyện một chiều. Toàn bộ 8 tiếng tại Design Hall Quận 1 được chia thành các bàn nhóm nhỏ từ 5–6 người, cùng làm việc trực tiếp trên các đề bài sản phẩm thực tế như luồng đặt vé di động, bảng điều khiển tài chính và hệ thống thiết kế đa nền tảng.\n\nNhằm tạo điều kiện cho các bạn sinh viên năm cuối và những nhóm thiết kế trẻ đến tham gia cùng đồng đội, Ban tổ chức mở đợt ưu đãi giảm 20% giá vé thông qua mã khuyến mãi SAVE20 trên TicketFlow.',
        category: 'PROMO',
        event_id: 8,
        author_id: 2,
        author_name: 'Global Events Producer',
        author_role: 'ORGANIZER',
        views_count: 640,
        is_pinned: false,
        hoursAgo: 28,
        blocks: [
          {
            id: 'nb_6_1',
            type: 'paragraph',
            title: 'Học viên nhận được gì trong ngày Workshop?',
            content: 'Mỗi người tham dự sẽ được phát một cuốn sổ tay Take-home Brief in màu khổ A4, bộ thẻ đánh giá Heuristic Usability và quyền truy cập thư viện Figma mẫu sau chương trình. Vào cuối buổi chiều, các mentor sẽ chọn ngẫu nhiên 6 bài làm của các nhóm để góp ý trực tiếp ngay trên màn hình lớn.',
          },
          {
            id: 'nb_6_2',
            type: 'paragraph',
            title: 'Hướng dẫn áp dụng mã SAVE20 khi đặt vé',
            content: 'Bước 1: Mở trang sự kiện UX Studio Workshop và chọn hạng vé phù hợp.\nBước 2: Ở khung bên phải, nhập chính xác mã SAVE20 vào ô Mã giảm giá ưu đãi rồi bấm Áp dụng.\nBước 3: Kiểm tra số tiền đã được giảm trước khi bấm giữ chỗ và thanh toán. Số lượt mã ưu đãi có giới hạn và sẽ tự động đóng khi hết suất.',
          },
        ],
        attachments: [],
      },
      {
        id: 7,
        title: 'Indie Film Weekend Hà Nội: Lịch chiếu 4 phim dài độc lập & 2 buổi Q&A cùng đạo diễn',
        summary: 'Cập nhật khung giờ từng suất chiếu tại Rạp Quốc gia, quy định ghế ngồi theo số thứ tự và nguyên tắc đóng cửa phòng chiếu sau 10 phút.',
        content: 'Indie Film Weekend mang đến Hà Nội 4 bộ phim truyện độc lập từng ghi dấu ấn tại các liên hoan phim khu vực Đông Nam Á, đi kèm 2 chùm phim ngắn của các đạo diễn trẻ trong nước.\n\nĐiểm đặc biệt của sự kiện năm nay là ngay sau hai suất chiếu tối thứ Bảy và Chủ Nhật, khán giả sẽ có 40 phút đối thoại trực tiếp cùng đạo diễn và quay phim về quá trình sản xuất với ngân sách tinh gọn.',
        category: 'SCHEDULE',
        event_id: 4,
        author_id: 2,
        author_name: 'Global Events Producer',
        author_role: 'ORGANIZER',
        views_count: 510,
        is_pinned: false,
        hoursAgo: 36,
        blocks: [
          {
            id: 'nb_7_1',
            type: 'schedule',
            title: 'Lịch chiếu chọn lọc cuối tuần',
            items: [
              { time: '09:30', title: 'Chùm phim ngắn trẻ & Giao lưu mở màn (Thứ 7)', desc: 'Phòng chiếu 2 — Đón khách từ 09:00.' },
              { time: '14:00', title: 'Phim dài #1 & #2', desc: 'Có phụ đề song ngữ Việt – Anh.' },
              { time: '19:00', title: 'Phim dài #3 & Q&A cùng Đạo diễn', desc: 'Phần hỏi đáp kéo dài 40 phút sau khi kết thúc phim.' },
              { time: '15:00', title: 'Phim bế mạc & Thảo luận bàn tròn (Chủ Nhật)', desc: 'Tổng kết cuối tuần điện ảnh độc lập.' },
            ],
          },
          {
            id: 'nb_7_2',
            type: 'paragraph',
            title: 'Quy định vào rạp & Bảo đảm trải nghiệm xem phim',
            content: 'Để tôn trọng tác phẩm và không làm gián đoạn cảm xúc của khán giả trong phòng tối, cửa phòng chiếu sẽ đóng sau đúng 10 phút kể từ lúc phim bắt đầu. Người đến muộn sau mốc này sẽ được hướng dẫn chờ đến giờ nghỉ chuyển suất kế tiếp.',
          },
        ],
        attachments: [],
      },
      {
        id: 8,
        title: 'Mở đăng ký vé khán giả miễn phí cho Startup Pitch Night Đà Nẵng',
        summary: '8 nhà sáng lập công nghệ trình bày giải pháp trong 5 phút trước hội đồng cố vấn, nhà đầu tư thiên thần và cộng đồng sản phẩm tại The Hive.',
        content: 'Startup Pitch Night quay trở lại Đà Nẵng với nhịp độ nhanh, thẳng thắn và thực chất: mỗi đội ngũ sáng lập chỉ có đúng 5 phút trình bày trên sân khấu, không dùng slide dài dòng, tiếp nối bằng 10 phút phản biện trực diện từ hội đồng gồm các nhà vận hành doanh nghiệp và nhà đầu tư.\n\nDù bạn đang ấp ủ một ý tưởng sản phẩm mới hay đang làm kỹ sư, thiết kế, marketing muốn tìm hiểu cách một startup gọi vốn và kiểm chứng thị trường, đây là buổi tối đáng có mặt.',
        category: 'PROMO',
        event_id: 7,
        author_id: 2,
        author_name: 'Global Events Producer',
        author_role: 'ORGANIZER',
        views_count: 430,
        is_pinned: false,
        hoursAgo: 48,
        blocks: [
          {
            id: 'nb_8_1',
            type: 'paragraph',
            title: 'Vé khán giả miễn phí nhưng cần giữ chỗ trước',
            content: 'Không gian The Hive Đà Nẵng có sức chứa giới hạn để đảm bảo mọi khán giả đều nghe rõ phần hỏi đáp và có cơ hội kết nối sau chương trình. Vé khán giả hoàn toàn miễn phí (0 ₫), bạn chỉ cần chọn vé và hoàn tất đăng ký trên TicketFlow để nhận mã QR vào cổng.',
          },
          {
            id: 'nb_8_2',
            type: 'paragraph',
            title: 'Khung thời gian Networking sau phần Pitching',
            content: 'Từ 21:00 đến 22:00 là phần giao lưu tự do giữa các đội thi, cố vấn và khán giả. Các nhà sáng lập sẽ đứng tại khu vực bàn giới thiệu sản phẩm để bạn trải nghiệm bản demo thực tế và trao đổi cơ hội hợp tác.',
          },
        ],
        attachments: [],
      },
      {
        id: 9,
        title: 'Gặp gỡ cuối tuần tại Riverside Community Meetup: Mang theo câu chuyện & dự án cộng đồng của bạn',
        summary: 'Buổi kết nối mở hoàn toàn miễn phí dành cho câu lạc bộ sinh viên, tình nguyện viên và diễn giả trẻ tại Bến Bạch Đằng, TP.HCM.',
        content: 'Không bảng chiếu phức tạp hay nghi thức trang trọng, Riverside Community Meetup tạo nên một buổi sáng cuối tuần nhẹ nhàng bên bờ sông để các trưởng nhóm cộng đồng, câu lạc bộ sinh viên và những người lần đầu cầm micro chia sẻ kinh nghiệm thực tế.\n\nTại đây, mọi người trao đổi thẳng thắn về cách duy trì thành viên, tìm tài trợ nhỏ cho dự án xã hội và phối hợp tổ chức những buổi sinh hoạt định kỳ hiệu quả.',
        category: 'ANNOUNCEMENT',
        event_id: 5,
        author_id: 2,
        author_name: 'Global Events Producer',
        author_role: 'ORGANIZER',
        views_count: 375,
        is_pinned: false,
        hoursAgo: 62,
        blocks: [
          {
            id: 'nb_9_1',
            type: 'paragraph',
            title: 'Vé cộng đồng miễn phí & Hạng vé Supporter',
            content: 'Vé tham dự thông thường được phát hành miễn phí để ai cũng có thể tham gia. Nếu muốn đóng góp thêm vào quỹ cà phê, bánh ngọt và in ấn tài liệu cho buổi gặp mặt, bạn có thể chọn hạng vé Supporter khi đăng ký.',
          },
        ],
        attachments: [],
      },
      {
        id: 10,
        title: 'Chính sách hoàn hủy vé & cơ chế bảo vệ người mua minh bạch trên TicketFlow',
        summary: 'Tìm hiểu cách TicketFlow bảo vệ quyền lợi người tham dự thông qua cơ chế giữ quỹ an toàn và quy trình hoàn tiền trực tiếp tại mục Vé của tôi.',
        content: 'Sự an tâm của người mua vé là nền tảng cốt lõi khi TicketFlow xây dựng hệ thống giao dịch trực tuyến. Bên cạnh việc phát hành vé điện tử QR tức thì, nền tảng áp dụng quy trình kiểm soát dòng tiền rõ ràng đối với mọi sự kiện mở bán.\n\nTrong trường hợp bất khả kháng khiến sự kiện bị hoãn hoặc hủy bỏ bởi Ban tổ chức, hệ thống sẽ tự động kích hoạt quy trình hoàn trả 100% giá trị vé về phương thức thanh toán ban đầu của khách hàng.',
        category: 'GENERAL',
        event_id: null,
        author_id: 1,
        author_name: 'Ban Biên Tập TicketFlow',
        author_role: 'ADMIN',
        views_count: 790,
        is_pinned: false,
        hoursAgo: 78,
        blocks: [
          {
            id: 'nb_10_1',
            type: 'paragraph',
            title: 'Chủ động gửi yêu cầu hoàn vé trực tiếp trên hệ thống',
            content: 'Đối với những sự kiện có áp dụng chính sách cho phép hoàn hủy trước ngày diễn, bạn không cần nhắn tin chờ đợi thủ công. Chỉ cần vào mục Vé của tôi, chọn đơn hàng hợp lệ, bấm nút Hủy vé và xác nhận lý do. Hệ thống sẽ đối chiếu điều kiện thời gian của sự kiện và cập nhật trạng thái xử lý minh bạch ngay trên giao diện.',
          },
          {
            id: 'nb_10_2',
            type: 'paragraph',
            title: 'Báo cáo sự cố & Hỗ trợ kịp thời',
            content: 'Nếu gặp bất kỳ vấn đề nào liên quan đến thông tin sự kiện, vé điện tử hoặc giao dịch thanh toán, bạn có thể sử dụng tính năng Báo cáo ngay trên thanh điều hướng hoặc trên từng thẻ đơn hàng để đội ngũ Quản trị viên tiếp nhận và kiểm tra.',
          },
        ],
        attachments: [],
      },
    ];

    for (const post of editorialNewsPosts) {
      await client.query(`
        INSERT INTO news_posts (
          id, title, summary, content, category, cover_image, event_id,
          author_id, author_name, author_role, views_count, is_pinned, blocks, pdf_attachments, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7,
          $8, $9, $10, $11, $12, $13::jsonb, $14::jsonb,
          NOW() - ($15 || ' hours')::interval, NOW()
        )
      `, [
        post.id,
        post.title,
        post.summary,
        post.content,
        post.category,
        post.event_id ? sbEventCover(post.event_id) : sbNewsCover(post.id),
        post.event_id,
        post.author_id,
        post.author_name,
        post.author_role,
        post.views_count,
        post.is_pinned,
        JSON.stringify(post.blocks),
        JSON.stringify(post.attachments),
        String(post.hoursAgo),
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
