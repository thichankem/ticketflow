/**
 * Idempotent Showcase & AI Readiness Enrichment Script
 * Enriches existing PostgreSQL events, promo_codes, refund_policy, and news_posts
 * without truncating user accounts, orders, or tickets.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { query, pool } from '../../src/config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function nextWeekdayAtHour(targetDow, hourLocal = 19, minWeeksOffset = 0) {
  // targetDow: 0=Sun..6=Sat in Asia/Ho_Chi_Minh (+07:00)
  const now = new Date();
  const vnNow = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  const currentDow = vnNow.getUTCDay();
  let diff = (targetDow - currentDow + 7) % 7;
  if (diff === 0 && vnNow.getUTCHours() >= hourLocal) diff = 7;
  diff += minWeeksOffset * 7;
  const targetVn = new Date(vnNow.getTime() + diff * 86400000);
  targetVn.setUTCHours(hourLocal, 0, 0, 0);
  return new Date(targetVn.getTime() - 7 * 60 * 60 * 1000);
}

function daysAheadAtHour(days, hourLocal = 19) {
  const now = new Date();
  const vnNow = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  const targetVn = new Date(vnNow.getTime() + days * 86400000);
  targetVn.setUTCHours(hourLocal, 0, 0, 0);
  return new Date(targetVn.getTime() - 7 * 60 * 60 * 1000);
}

function inferCategoryFromTitle(title, currentCat) {
  const t = String(title || '').toLowerCase();
  if (/music|jazz|symphony|edm|rock|concert|gala|acoustic|opera|hiphop|indie/.test(t) && !/film|tech/.test(t)) return 'MUSIC';
  if (/marathon|run|volleyball|sport|regatta|pickleball|kite|bike/.test(t)) return 'SPORTS';
  if (/food|beer|culinary|coffee|cà phê|ẩm thực/.test(t)) return 'FOOD';
  if (/film|cinema|phim/.test(t)) return 'FILM';
  if (/ux|design|art|photography|cosplay|ceramic|craft/.test(t)) return 'DESIGN';
  if (/tech|ai|cloud|devops|fintech|agri|startup|nomad/.test(t)) return 'TECH';
  if (/summit|business|forum|logistics|expo/.test(t)) return 'BUSINESS';
  return currentCat || 'COMMUNITY';
}

const REFUND_VARIANTS = [
  { allow_refund: true, refund_percentage: 100, min_days_before_event: 3, max_days_after_purchase: 7 },
  { allow_refund: true, refund_percentage: 80, min_days_before_event: 5, max_days_after_purchase: 5 },
  { allow_refund: true, refund_percentage: 50, min_days_before_event: 7, max_days_after_purchase: 3 },
  { allow_refund: false, refund_percentage: 0, min_days_before_event: 0, max_days_after_purchase: 0 },
];

async function enrichShowcaseData() {
  console.log('[enrich-showcase] Starting non-destructive enrichment...');

  // 1. Align categories & diversify refund_policy cleanly
  const { rows: events } = await query('SELECT id, title, category, location_details, refund_policy FROM events ORDER BY id');
  let catFixed = 0;

  for (const ev of events) {
    const id = Number(ev.id);
    const nextCat = id <= 8 ? ev.category : inferCategoryFromTitle(ev.title, ev.category);
    const refundPolicy = id === 1
      ? ev.refund_policy
      : REFUND_VARIANTS[id % REFUND_VARIANTS.length];

    await query(
      `UPDATE events
       SET category = $1,
           refund_policy = $2,
           updated_at = NOW()
       WHERE id = $3`,
      [nextCat, JSON.stringify(refundPolicy), id]
    );
    if (nextCat !== ev.category) catFixed++;
  }

  // 2. Schedule key events across Today, This Weekend, Next Week, Next Month so real-time date filtering works naturally
  const scheduleOverrides = [
    { id: 10, start: daysAheadAtHour(0, 9), hours: 8 },        // Hôm nay - HN Tech
    { id: 39, start: daysAheadAtHour(1, 14), hours: 6 },       // Ngày mai - HN Design/Cosplay
    { id: 22, start: nextWeekdayAtHour(6, 17, 0), hours: 5 },  // Thứ 7 tuần này - HN Food & Craft Beer
    { id: 33, start: nextWeekdayAtHour(0, 19, 0), hours: 3 },  // Chủ Nhật tuần này - HN Chamber Music Gala
    { id: 52, start: nextWeekdayAtHour(6, 19, 1), hours: 3 },  // Thứ 7 tuần sau - HN Music Academy
    { id: 2,  start: nextWeekdayAtHour(6, 19, 0), hours: 4 },  // Thứ 7 tuần này - HCM Saigon Jazz Night
    { id: 21, start: nextWeekdayAtHour(0, 18, 0), hours: 4 },  // Chủ Nhật tuần này - HCM Saigon Indie Rock Weekend
    { id: 11, start: daysAheadAtHour(2, 19), hours: 3 },       // Trong tuần này - HCM Symphony
    { id: 12, start: nextWeekdayAtHour(0, 7, 0), hours: 8 },   // Chủ Nhật tuần này - Đà Nẵng Beach Volleyball
    { id: 3,  start: nextWeekdayAtHour(6, 5, 1), hours: 7 },   // Thứ 7 tuần sau - Đà Lạt Marathon
    { id: 6,  start: nextWeekdayAtHour(6, 20, 1), hours: 5 },  // Thứ 7 tuần sau - HCM EDM
    { id: 8,  start: daysAheadAtHour(10, 9), hours: 8 },       // Tuần sau - HCM UX Studio Workshop
  ];

  for (const s of scheduleOverrides) {
    const end = new Date(s.start.getTime() + s.hours * 3600000);
    await query(
      `UPDATE events SET start_date = $1, end_date = $2, updated_at = NOW() WHERE id = $3`,
      [s.start.toISOString(), end.toISOString(), s.id]
    );
  }

  // 3. Ensure detailed parking/gate checkin_note for flagship weekend events
  const checkinUpdates = [
    {
      id: 33,
      note: 'Khán phòng Nhà hát Lớn Hà Nội đóng cửa trước giờ hòa nhạc 10 phút. Gửi xe máy tại vỉa hè phố Lê Thánh Tông (cạnh cổng phụ) hoặc gửi ô tô tại hầm Tràng Tiền Plaza cách 150m.',
    },
    {
      id: 22,
      note: 'Vào cổng chính phố đi bộ Trần Nhân Tông. Bãi gửi xe máy nằm đối diện rạp Xiếc Trung Ương và cổng Công viên Thống Nhất phía đường Lê Duẩn.',
    },
    {
      id: 2,
      note: 'Check-in từ 18:30 tại sảnh tầng 1 Riverside Palace. Hầm B1 giữ xe máy miễn phí 3 giờ đầu; ô tô gửi bãi sân trước sảnh.',
    },
    {
      id: 21,
      note: 'Mở cổng lúc 16:00 tại Saigon Outcast (188/1 Nguyễn Văn Hưởng). Có bãi gửi xe máy rộng bên trong sân; khách đi ô tô nên gửi ở bãi Thảo Điền Pearl gần đó.',
    },
  ];

  for (const item of checkinUpdates) {
    const { rows } = await query('SELECT location_details FROM events WHERE id = $1', [item.id]);
    if (!rows[0]) continue;
    let details = {};
    try {
      details = typeof rows[0].location_details === 'string'
        ? JSON.parse(rows[0].location_details)
        : (rows[0].location_details || {});
    } catch {}
    details.checkin_note = item.note;
    await query('UPDATE events SET location_details = $1, updated_at = NOW() WHERE id = $2', [JSON.stringify(details), item.id]);
  }

  // 4. Add/update realistic active promo codes with future expiry dates
  const promoUpserts = [
    { event_id: 33, code: 'HANOIGALA15', discount_type: 'PERCENTAGE', discount: 15, max_allowed_usages: 120 },
    { event_id: 21, code: 'ROCKWKND20', discount_type: 'PERCENTAGE', discount: 20, max_allowed_usages: 100 },
    { event_id: 22, code: 'HANOBEER10', discount_type: 'PERCENTAGE', discount: 10, max_allowed_usages: 150 },
    { event_id: 52, code: 'CLASSIC15', discount_type: 'PERCENTAGE', discount: 15, max_allowed_usages: 80 },
  ];
  const futureExp = daysAheadAtHour(90, 23).toISOString();

  for (const p of promoUpserts) {
    const existing = await query(
      'SELECT id FROM promo_codes WHERE event_id = $1 AND UPPER(code) = $2 AND deleted_at IS NULL LIMIT 1',
      [p.event_id, p.code]
    );
    if (existing.rows.length > 0) {
      await query(
        'UPDATE promo_codes SET discount_type = $1, discount = $2, max_allowed_usages = $3, expiry_date = $4, updated_at = NOW() WHERE id = $5',
        [p.discount_type, p.discount, p.max_allowed_usages, futureExp, existing.rows[0].id]
      );
    } else {
      await query(
        `INSERT INTO promo_codes (event_id, code, discount_type, discount, max_allowed_usages, order_usage_count, expiry_date, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, 0, $6, NOW(), NOW())`,
        [p.event_id, p.code, p.discount_type, p.discount, p.max_allowed_usages, futureExp]
      );
    }
  }

  // Align news_posts #6 (Event 8) copy so promo code matches UX15 (15%) accurately
  await query(
    `UPDATE news_posts
     SET title = 'Ưu đãi vé Sinh viên & Nhóm thiết kế tại UX Studio Workshop TP.HCM (Mã UX15 giảm 15%)',
         summary = 'Ban tổ chức mở mã ưu đãi UX15 giảm trực tiếp 15% giá vé cho sinh viên và nhóm thiết kế khi thanh toán trên TicketFlow.',
         updated_at = NOW()
     WHERE id = 6 AND event_id = 8`
  );

  // 5. Upsert rich news_posts tied to weekend & Hanoi/HCM events (with promo codes + parking/check-in notices)
  const extraNews = [
    {
      event_id: 33,
      category: 'PROMO',
      title: 'Hanoi Chamber Music Gala mở mã giảm giá HANOIGALA15 (-15%) & hướng dẫn gửi xe Nhà hát Lớn',
      summary: 'Nhập mã HANOIGALA15 để giảm 15% vé Tiêu Chuẩn và VIP Khán Đài. Khán giả gửi xe máy tại phố Lê Thánh Tông hoặc ô tô tại hầm Tràng Tiền Plaza.',
      content: 'Ban tổ chức Hanoi Chamber Music Gala chính thức phát hành 120 lượt mã ưu đãi HANOIGALA15 (giảm 15% tổng đơn) áp dụng cho cả Vé Tiêu Chuẩn (400.000₫) và Vé VIP Khán Đài (900.000₫). Khán phòng Nhà hát Lớn Hà Nội sẽ đóng cửa trước giờ diễn 10 phút, quý khán giả vui lòng check-in sớm và gửi xe máy tại phố Lê Thánh Tông hoặc ô tô tại Tràng Tiền Plaza.',
      is_pinned: true,
    },
    {
      event_id: 21,
      category: 'PROMO',
      title: 'Saigon Indie Rock Weekend công bố line-up cuối tuần & mã ROCKWKND20 giảm 20%',
      summary: 'Sự kiện âm nhạc ngoài trời tại Saigon Outcast Thảo Điền mở cổng lúc 16:00 Chủ Nhật tuần này kèm ưu đãi 20% với mã ROCKWKND20.',
      content: 'Đêm nhạc quy tụ 4 ban nhạc Indie từ Sài Gòn và Hà Nội tại Saigon Outcast (188/1 Nguyễn Văn Hưởng, Thủ Đức). Nhập mã ROCKWKND20 tại bước giữ vé để được giảm 20%. Sân có bãi gửi xe máy rộng; khuyến khích đi taxi hoặc gửi ô tô tại Thảo Điền Pearl.',
      is_pinned: false,
    },
    {
      event_id: 22,
      category: 'GUIDE',
      title: 'Hanoi Food & Craft Beer Festival: Bản đồ gian hàng & mã HANOBEER10',
      summary: 'Hướng dẫn gửi xe tại Công viên Thống Nhất (Lê Duẩn / Trần Nhân Tông) và nhận ưu đãi 10% vé vào cổng bằng mã HANOBEER10.',
      content: 'Lễ hội diễn ra cuối tuần này tại Công viên Thống Nhất (cổng phố đi bộ Trần Nhân Tông). Khán giả trên 18 tuổi mang theo CCCD hoặc VNeID khi đổi vòng tay khu vực đồ uống thủ công. Nhập mã HANOBEER10 để giảm ngay 10% giá vé.',
      is_pinned: false,
    },
  ];

  for (const post of extraNews) {
    const found = await query('SELECT id FROM news_posts WHERE title = $1 LIMIT 1', [post.title]);
    if (found.rows.length === 0) {
      await query(
        `INSERT INTO news_posts (title, summary, content, category, event_id, author_name, views_count, is_pinned, blocks, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, 'Ban Tổ Chức TicketFlow', 120, $6, '[]'::jsonb, NOW(), NOW())`,
        [post.title, post.summary, post.content, post.category, post.event_id, post.is_pinned]
      );
    } else {
      await query(
        `UPDATE news_posts SET summary = $1, content = $2, category = $3, event_id = $4, is_pinned = $5, updated_at = NOW() WHERE id = $6`,
        [post.summary, post.content, post.category, post.event_id, post.is_pinned, found.rows[0].id]
      );
    }
  }

  console.log(`[enrich-showcase] Done! Categories fixed: ${catFixed}, updated schedules, check-in notes, promos & news.`);
}

enrichShowcaseData()
  .then(() => pool.end())
  .catch((err) => {
    console.error('[enrich-showcase] Failed:', err);
    process.exit(1);
  });
