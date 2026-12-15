import { GoogleGenAI } from '@google/genai';
import { query } from '../config/db.js';
import eventsService from './events.service.js';
import locationService, { VIETNAM_PROVINCES } from './location.service.js';

const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const GEMINI_REQUEST_TIMEOUT_MS = Number(process.env.GEMINI_TIMEOUT_MS) || 25000;
const VN_WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

function withTimeout(promise, ms, label = 'Gemini request') {
  let timerId;
  const timeoutPromise = new Promise((_, reject) => {
    timerId = setTimeout(() => {
      reject(new Error(`${label} exceeded ${ms}ms`));
    }, ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timerId));
}

const CHAT_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    reply: {
      type: 'string',
      description:
        'Câu trả lời tiếng Việt trình bày thoáng, tách đoạn bằng \\n\\n, dùng gạch đầu dòng (- ) cho hạng vé/địa điểm/thời gian/mã giảm giá/lưu ý, in đậm **tên sự kiện/giá vé/mã promo** và KHÔNG viết kèm mã ID số trong nội dung.',
    },
    recommended_event_ids: {
      type: 'array',
      items: { type: 'integer' },
      maxItems: 4,
      description: 'Danh sách ID sự kiện phù hợp nhất (tối đa 4 ID có thật trong dữ liệu được cung cấp).',
    },
    suggested_prompts: {
      type: 'array',
      items: { type: 'string' },
      maxItems: 3,
      description: '2-3 gợi ý câu hỏi tiếp theo ngắn gọn cho người dùng.',
    },
    comparison: {
      type: 'object',
      description:
        'CHỈ điền khi người dùng yêu cầu so sánh giữa 2-3 sự kiện. Bỏ qua trường này nếu không phải câu hỏi so sánh.',
      properties: {
        title: { type: 'string', description: 'Tiêu đề ngắn gọn cho bảng so sánh (vd: So sánh sự kiện cuối tuần).' },
        items: {
          type: 'array',
          maxItems: 3,
          items: {
            type: 'object',
            properties: {
              event_id: { type: 'integer' },
              title: { type: 'string' },
              date_label: { type: 'string' },
              venue_label: { type: 'string' },
              price_label: { type: 'string' },
              refund_label: { type: 'string' },
              promo_label: { type: 'string' },
              highlight: { type: 'string' },
            },
            required: ['event_id', 'title', 'date_label', 'venue_label', 'price_label', 'refund_label'],
          },
        },
      },
      required: ['title', 'items'],
    },
    booking_draft: {
      type: 'object',
      description:
        'CHỈ điền khi người dùng ĐÃ NÊU RÕ ý định đặt/giữ vé VÀ xác nhận cụ thể tên sự kiện (hoặc đang xem sự kiện đó) + tên hạng vé + số lượng vé. TUYỆT ĐỐI KHÔNG điền cho câu hỏi tham khảo/hỏi giá.',
      properties: {
        event_id: { type: 'integer' },
        tier_name: { type: 'string', description: 'Tên chính xác hạng vé trong dữ liệu (vd: General Admission, Vé Tiêu Chuẩn).' },
        quantity: { type: 'integer', description: 'Số lượng vé người dùng yêu cầu (từ 1 đến 10).' },
        promo_code: { type: 'string', description: 'Mã giảm giá hợp lệ nếu người dùng nhắc tới hoặc áp dụng.' },
      },
      required: ['event_id', 'tier_name', 'quantity'],
    },
  },
  required: ['reply', 'recommended_event_ids', 'suggested_prompts'],
};

function stripHtmlAndTrim(raw, maxLen = 220) {
  const clean = String(raw || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!clean) return '';
  return clean.length > maxLen ? `${clean.slice(0, maxLen).trim()}...` : clean;
}

function extractNewsBlocksText(blocks, maxLen = 260) {
  if (!Array.isArray(blocks) || blocks.length === 0) return '';
  const chunks = [];
  for (const b of blocks) {
    if (!b || typeof b !== 'object') continue;
    if (b.heading) chunks.push(String(b.heading));
    if (b.text) chunks.push(String(b.text));
    if (b.content) chunks.push(String(b.content));
    if (Array.isArray(b.items)) {
      for (const it of b.items) {
        if (typeof it === 'string') chunks.push(it);
        else if (it?.text || it?.title) chunks.push(it.text || it.title);
      }
    }
  }
  return stripHtmlAndTrim(chunks.join(' · '), maxLen);
}

function normalizeVn(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .trim();
}

const CHAT_PROVINCE_MATCHERS = (() => {
  const entries = [];
  for (const prov of VIETNAM_PROVINCES) {
    const terms = new Set([
      normalizeVn(prov.name.replace(/\([^)]*\)/g, ' ')),
      ...prov.aliases.map((a) => normalizeVn(a)),
    ]);
    for (const rawTerm of terms) {
      const term = rawTerm.replace(/[^a-z0-9]+/g, ' ').trim();
      if (!term) continue;
      entries.push({ term, prov });
    }
  }
  entries.sort((a, b) => b.term.length - a.term.length);
  return entries;
})();

function matchProvinceInChatQuery(text) {
  const clean = normalizeVn(text).replace(/[^a-z0-9]+/g, ' ').trim();
  if (!clean) return null;
  const padded = ` ${clean} `;
  for (const { term, prov } of CHAT_PROVINCE_MATCHERS) {
    if (padded.includes(` ${term} `)) {
      return prov;
    }
  }
  return null;
}

function isPercentageDiscountType(discountType) {
  const upper = String(discountType || '').toUpperCase();
  return upper === 'PERCENT' || upper === 'PERCENTAGE';
}

function parseApplicableTicketIds(raw) {
  if (raw == null) return null;
  try {
    const parsed = Array.isArray(raw) ? raw : JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map(Number).filter((id) => Number.isFinite(id));
  } catch {
    return [];
  }
}

function formatVnd(n) {
  const num = Number(n || 0);
  return num === 0 ? 'Miễn phí' : `${num.toLocaleString('vi-VN')}₫`;
}

function toVnShiftedDate(input = new Date()) {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return null;
  return new Date(d.getTime() + 7 * 60 * 60 * 1000);
}

function vnDateKey(vnShifted) {
  return vnShifted.toISOString().slice(0, 10);
}

function formatDateTimeVn(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  const vn = toVnShiftedDate(d);
  const weekday = VN_WEEKDAYS[vn.getUTCDay()];
  const pad = (x) => String(x).padStart(2, '0');
  return `${pad(vn.getUTCHours())}:${pad(vn.getUTCMinutes())} ${weekday}, ${pad(vn.getUTCDate())}/${pad(vn.getUTCMonth() + 1)}/${vn.getUTCFullYear()}`;
}

function getVietnamCalendarContext() {
  const now = new Date();
  const vnNow = toVnShiftedDate(now);
  const todayKey = vnDateKey(vnNow);
  const dow = vnNow.getUTCDay(); // 0=Sun..6=Sat

  const tomorrowKey = vnDateKey(new Date(vnNow.getTime() + 86400000));

  // Compute Sat & Sun of current week (or today..Sun if already weekend)
  const daysToSat = dow === 0 ? -1 : 6 - dow;
  const satVn = new Date(vnNow.getTime() + daysToSat * 86400000);
  const sunVn = new Date(satVn.getTime() + 86400000);
  const weekendKeys = new Set([vnDateKey(satVn), vnDateKey(sunVn)]);

  const nextWeekEndKey = vnDateKey(new Date(sunVn.getTime() + 7 * 86400000));
  const nextMonthEndKey = vnDateKey(new Date(vnNow.getTime() + 30 * 86400000));

  return {
    now_ms: now.getTime(),
    now_label: formatDateTimeVn(now.toISOString()),
    today_date: todayKey,
    tomorrow_date: tomorrowKey,
    this_weekend_dates: [vnDateKey(satVn), vnDateKey(sunVn)],
    next_week_end: nextWeekEndKey,
    next_30_days_end: nextMonthEndKey,
    classifyDate(iso) {
      const vn = toVnShiftedDate(iso);
      if (!vn) return 'Sắp tới';
      const key = vnDateKey(vn);
      if (key === todayKey) return 'Hôm nay';
      if (key === tomorrowKey) return 'Ngày mai';
      if (weekendKeys.has(key)) return 'Cuối tuần này';
      if (key <= vnDateKey(sunVn)) return 'Trong tuần này';
      if (key <= nextWeekEndKey) return 'Tuần tới';
      if (key <= nextMonthEndKey) return 'Trong 30 ngày tới';
      return 'Sắp tới';
    },
  };
}

function parseJsonObjectSafe(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  const unfenced = trimmed
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  try {
    return JSON.parse(unfenced);
  } catch {
    const start = unfenced.indexOf('{');
    const end = unfenced.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(unfenced.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

function extractMaxPriceVnd(message) {
  const qNorm = normalizeVn(message);
  if (/\bmien phi\b|\bfree\b|\b0d\b|\b0 d\b/.test(qNorm)) return 0;
  const maxPriceMatch = qNorm.match(/(?:duoi|<=|<|toi da|tam|khoang)\s*(\d+(?:[.,]\d+)?)\s*(k|nghin|ngan|trieu|tr)?/);
  if (!maxPriceMatch) return null;
  const num = Number(String(maxPriceMatch[1]).replace(',', '.'));
  if (!Number.isFinite(num)) return null;
  const unit = maxPriceMatch[2] || '';
  if (unit.startsWith('tr')) return Math.round(num * 1_000_000);
  if (unit === 'k' || unit.startsWith('ngh') || unit.startsWith('nga')) return Math.round(num * 1000);
  return num < 1000 ? Math.round(num * 1000) : Math.round(num);
}

function inferRequestedCategory(qNorm) {
  if (/\bam nhac\b|\bnhac\b|\bconcert\b|\bjazz\b|\bedm\b|\brock\b|\bca nhac\b|\bshow\b/.test(qNorm)) return 'MUSIC';
  if (/\bthe thao\b|\bmarathon\b|\bchay bo\b|\bbong chuyen\b|\bdu thuyen\b/.test(qNorm)) return 'SPORTS';
  if (/\bcong nghe\b|\btech\b|\bai\b|\bcloud\b|\blap trinh\b|\bsoftware\b/.test(qNorm)) return 'TECH';
  if (/\bam thuc\b|\bfood\b|\bbia\b|\bca phe\b|\ban uong\b/.test(qNorm)) return 'FOOD';
  if (/\bphim\b|\bdien anh\b|\bfilm\b/.test(qNorm)) return 'FILM';
  if (/\bthiet ke\b|\bux\b|\bdesign\b|\bcosplay\b|\bnghe thuat\b/.test(qNorm)) return 'DESIGN';
  if (/\bstartup\b|\bkinh doanh\b|\bbusiness\b|\bhội thảo\b|\bhoi thao\b/.test(qNorm)) return 'BUSINESS';
  return null;
}

function hasExplicitBookingIntent(message) {
  const qNorm = normalizeVn(message);
  const actionVerb = /\b(dat|mua|giu cho|giu ve|chot|lay)\b/.test(qNorm);
  if (!actionVerb) return false;
  // Block purely informational questions even if they contain "đặt vé"
  const isHowToQuestion = /\b(the nao|ra sao|lam sao|cach nao|huong dan|co duoc khong|bao nhieu|con ve khong|cho hoi)\b/.test(qNorm) && !/\b\d+\s*(ve|chiec|cho)\b/.test(qNorm);
  if (isHowToQuestion) return false;
  // Must express concrete ticket quantity with unit or explicit booking confirmation
  const hasCountOrConfirm = /\b\d+\s*(ve|chiec|suat|cho|cai|nguoi)\b/.test(qNorm) || /\b(chot don|giu cho ngay|dat luon|mua luon|giu ve ngay)\b/.test(qNorm);
  return hasCountOrConfirm;
}

class AiService {
  constructor() {
    this._client = null;
    this._lastApiKey = null;
  }

  isConfigured() {
    return Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim());
  }

  _getClient() {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) return null;
    if (!this._client || this._lastApiKey !== apiKey) {
      this._client = new GoogleGenAI({ apiKey });
      this._lastApiKey = apiKey;
    }
    return this._client;
  }

  async _retrieveCatalogContext({ currentEventId = null, userProvince = null } = {}) {
    const cal = getVietnamCalendarContext();
    const allEvents = await eventsService.listEvents();

    const liveEvents = allEvents.filter((ev) => {
      const st = String(ev.status || '').toUpperCase();
      if (st && st !== 'LIVE' && st !== 'PUBLISHED' && st !== 'UPCOMING') return false;
      const endMs = ev.end_date || ev.ends_at ? new Date(ev.end_date || ev.ends_at).getTime() : NaN;
      if (!isNaN(endMs) && endMs > 0 && endMs < cal.now_ms) return false;
      return true;
    });

    // Fetch active promo_codes across events
    const promosByEvent = new Map();
    try {
      const promoRes = await query(
        `SELECT id, event_id, code, discount_type, discount, discount_applies_to, applicable_ticket_ids,
                max_allowed_usages, order_usage_count, expiry_date
         FROM promo_codes
         WHERE deleted_at IS NULL
           AND (expiry_date IS NULL OR expiry_date > NOW())
           AND (max_allowed_usages IS NULL OR COALESCE(order_usage_count, 0) < max_allowed_usages)
         ORDER BY discount DESC`
      );
      for (const p of promoRes.rows || []) {
        const eid = Number(p.event_id);
        if (!promosByEvent.has(eid)) promosByEvent.set(eid, []);
        const val = Number(p.discount || 0);
        const applicableTicketIds = parseApplicableTicketIds(p.applicable_ticket_ids);
        if (Array.isArray(applicableTicketIds) && applicableTicketIds.length === 0) continue;
        const label = isPercentageDiscountType(p.discount_type)
          ? `${p.code} (giảm ${val}%)`
          : `${p.code} (giảm ${formatVnd(val)})`;
        promosByEvent.get(eid).push({
          id: Number(p.id),
          code: p.code,
          discount_type: p.discount_type,
          discount_applies_to: p.discount_applies_to || 'ORDER',
          applicable_ticket_ids: applicableTicketIds,
          discount: val,
          label,
        });
      }
    } catch (err) {
      console.warn('[AiService] Failed loading promo_codes:', err.message);
    }

    // Fetch news_posts accurately (no deleted_at/status columns in schema)
    let newsPosts = [];
    const newsByEvent = new Map();
    try {
      const newsRes = await query(
        `SELECT id, event_id, title, category, summary, content, blocks, is_pinned, created_at
         FROM news_posts
         ORDER BY COALESCE(is_pinned, FALSE) DESC, created_at DESC
         LIMIT 25`
      );
      newsPosts = (newsRes.rows || []).map((n) => {
        const bodyText = stripHtmlAndTrim(n.content, 240) || extractNewsBlocksText(n.blocks, 240);
        const item = {
          id: Number(n.id),
          event_id: n.event_id ? Number(n.event_id) : null,
          category: n.category,
          title: n.title,
          summary: stripHtmlAndTrim(n.summary, 160),
          excerpt: bodyText,
        };
        if (item.event_id) {
          if (!newsByEvent.has(item.event_id)) newsByEvent.set(item.event_id, []);
          newsByEvent.get(item.event_id).push(item);
        }
        return item;
      });
    } catch (err) {
      console.warn('[AiService] Failed loading news_posts:', err.message);
    }

    const eventMap = new Map();
    const catalogSummaries = liveEvents.map((ev) => {
      const eid = Number(ev.id);
      eventMap.set(eid, ev);
      const tiers = Array.isArray(ev.ticket_tiers) ? ev.ticket_tiers : [];
      const prices = tiers.map((t) => Number(t.price || 0));
      const minPrice = prices.length ? Math.min(...prices) : null;
      const totalRemaining = tiers.reduce((sum, t) => sum + Math.max(0, Number(t.remaining_quantity || 0)), 0);
      const refundPolicy = ev.refund_policy || {};
      const refundAllow = refundPolicy.allow_refund !== false;
      const startIso = ev.start_date || ev.starts_at || null;
      const endIso = ev.end_date || ev.ends_at || null;
      const evPromos = promosByEvent.get(eid) || [];
      const evNews = newsByEvent.get(eid) || [];

      return {
        id: eid,
        title: ev.title,
        category: ev.category,
        province: ev.province || locationService.getProvinceByCode(ev.province_code)?.name || 'Toàn quốc',
        province_code: ev.province_code || null,
        venue_name: ev.venue_name || ev.location_name || null,
        address: ev.location || null,
        checkin_note: ev.checkin_note || null,
        start_date: startIso,
        end_date: endIso,
        start_label: formatDateTimeVn(startIso),
        time_bucket: cal.classifyDate(startIso),
        min_price_vnd: minPrice,
        total_remaining_tickets: totalRemaining,
        tiers: tiers.map((t) => ({
          id: Number(t.id),
          name: t.name || t.title,
          price_vnd: Number(t.price || 0),
          remaining: Number(t.remaining_quantity || 0),
          min_per_order: Number(t.min_per_order || 1),
          max_per_order: Number(t.max_per_order || 10),
        })),
        promos: evPromos,
        news_highlights: evNews.slice(0, 2).map((n) => `${n.title}: ${n.summary || n.excerpt}`),
        refund_allowed: refundAllow,
        refund_summary: refundAllow
          ? `Hoàn ${refundPolicy.refund_percentage ?? 100}% nếu yêu cầu trước sự kiện tối thiểu ${refundPolicy.min_days_before_event ?? 3} ngày`
          : 'Không hỗ trợ hoàn tiền sau khi mua',
        summary: stripHtmlAndTrim(ev.description, 160),
      };
    });

    let currentEventDetail = null;
    if (currentEventId) {
      const numCurId = Number(currentEventId);
      const target = eventMap.get(numCurId) || (await eventsService.getEventById(currentEventId).catch(() => null));
      if (target) {
        eventMap.set(Number(target.id), target);
        const agendaBlocks = Array.isArray(target.blocks)
          ? target.blocks.filter((b) => b && (b.type === 'schedule' || b.type === 'timeline')).flatMap((b) => b.items || [])
          : [];
        const matchedSummary = catalogSummaries.find((s) => s.id === Number(target.id));
        currentEventDetail = {
          id: Number(target.id),
          title: target.title,
          category: target.category,
          province: target.province,
          venue_name: target.venue_name || target.location_name,
          full_address: target.location,
          start_label: formatDateTimeVn(target.start_date || target.starts_at),
          time_bucket: cal.classifyDate(target.start_date || target.starts_at),
          checkin_note: target.checkin_note || null,
          description: stripHtmlAndTrim(target.description, 400),
          tiers: matchedSummary?.tiers || [],
          promos: promosByEvent.get(Number(target.id)) || [],
          refund_summary: matchedSummary?.refund_summary || null,
          agenda: agendaBlocks.slice(0, 8),
          linked_news: (newsByEvent.get(Number(target.id)) || []).map((n) => ({
            title: n.title,
            category: n.category,
            detail: n.excerpt || n.summary,
          })),
        };
      }
    }

    return {
      cal,
      eventMap,
      promosByEvent,
      catalogSummaries,
      newsPosts,
      currentEventDetail,
      userProvince: userProvince && userProvince !== 'ALL' ? userProvince : null,
    };
  }

  _selectRelevantEvents(message, ctx, limit = 28) {
    const qNorm = normalizeVn(message);
    const matchedProv =
      matchProvinceInChatQuery(message) ||
      (ctx.userProvince ? (locationService.getProvinceByCode(ctx.userProvince) || locationService.findProvince(ctx.userProvince)) : null);
    const maxPrice = extractMaxPriceVnd(message);
    const reqCategory = inferRequestedCategory(qNorm);
    const wantsToday = /\bhom nay\b/.test(qNorm);
    const wantsTomorrow = /\bngay mai\b/.test(qNorm);
    const wantsWeekend = /\bcuoi tuan\b|\bthu 7\b|\bthu bay\b|\bchu nhat\b/.test(qNorm);
    const wantsThisWeek = /\btuan nay\b/.test(qNorm);
    const wantsNextWeek = /\btuan sau\b|\btuan toi\b/.test(qNorm);
    const wantsPromo = /\bma giam\b|\bkhuyen mai\b|\buu dai\b|\bpromo\b|\bvoucher\b|\bcode\b/.test(qNorm);

    const stopWords = new Set(['tim', 'su', 'kien', 'o', 'tai', 'cho', 'toi', 'minh', 'co', 'nao', 'khong', 'gia', 'duoi', 've', 'cuoi', 'tuan', 'nay', 'sap', 'dat', 'mua', 'so', 'sanh', 'voi', 'va']);
    const keywords = qNorm.split(/\s+/).filter((w) => w.length >= 2 && !stopWords.has(w) && !/^\d+k?$/.test(w));

    const scored = ctx.catalogSummaries.map((ev, idx) => {
      let score = 0;
      if (ctx.currentEventDetail && ev.id === ctx.currentEventDetail.id) score += 100;
      if (matchedProv) {
        const evProv = locationService.getProvinceByCode(ev.province_code) || locationService.findProvince(ev.province);
        if (evProv && evProv.code === matchedProv.code) score += 30;
      }
      if (reqCategory && String(ev.category || '').toUpperCase() === reqCategory) score += 25;
      if (maxPrice !== null && ev.min_price_vnd !== null && ev.min_price_vnd <= maxPrice) score += 20;
      if (wantsToday && ev.time_bucket === 'Hôm nay') score += 35;
      if (wantsTomorrow && ev.time_bucket === 'Ngày mai') score += 35;
      if (wantsWeekend && ev.time_bucket === 'Cuối tuần này') score += 35;
      if (wantsThisWeek && ['Hôm nay', 'Ngày mai', 'Cuối tuần này', 'Trong tuần này'].includes(ev.time_bucket)) score += 25;
      if (wantsNextWeek && ev.time_bucket === 'Tuần tới') score += 30;
      if (wantsPromo && ev.promos.length > 0) score += 22;

      const hay = normalizeVn(`${ev.title} ${ev.category} ${ev.province} ${ev.venue_name || ''} ${ev.summary} ${ev.promos.map((p) => p.code).join(' ')}`);
      for (const kw of keywords) {
        if (hay.includes(kw)) score += 12;
      }
      // Slight recency boost for closer events
      score += Math.max(0, 5 - Math.floor(idx / 12));
      return { ev, score };
    });

    return scored.sort((a, b) => b.score - a.score).slice(0, limit).map((x) => x.ev);
  }

  _validateComparison(rawComparison, ctx) {
    if (!rawComparison || !Array.isArray(rawComparison.items) || rawComparison.items.length < 2) {
      return null;
    }
    const items = [];
    const seen = new Set();
    for (const item of rawComparison.items) {
      const eid = Number(item?.event_id);
      if (!Number.isFinite(eid) || seen.has(eid)) continue;
      const summary = ctx.catalogSummaries.find((e) => e.id === eid);
      if (!summary) continue;
      seen.add(eid);
      items.push({
        event_id: eid,
        title: summary.title,
        date_label: summary.start_label || item.date_label || 'Đang cập nhật',
        venue_label: summary.venue_name || summary.province,
        price_label:
          summary.tiers.length > 0
            ? `${formatVnd(summary.min_price_vnd)}${summary.tiers.length > 1 ? ` (${summary.tiers.length} hạng)` : ''}`
            : 'Đang cập nhật',
        refund_label: summary.refund_summary,
        promo_label: summary.promos.length > 0 ? summary.promos[0].label : 'Không có',
        highlight: stripHtmlAndTrim(item.highlight || summary.checkin_note || summary.summary, 90),
      });
      if (items.length >= 3) break;
    }
    if (items.length < 2) return null;
    return {
      title: String(rawComparison.title || 'So sánh nhanh các sự kiện').slice(0, 80),
      items,
    };
  }

  _validateBookingDraft(rawDraft, message, ctx) {
    if (!rawDraft || !hasExplicitBookingIntent(message)) return null;

    const targetEventId = Number(rawDraft.event_id || ctx.currentEventDetail?.id);
    if (!Number.isFinite(targetEventId)) return null;

    const evSummary = ctx.catalogSummaries.find((e) => e.id === targetEventId);
    if (!evSummary || !Array.isArray(evSummary.tiers) || evSummary.tiers.length === 0) return null;

    const availableTiers = evSummary.tiers.filter((t) => t.remaining > 0);
    if (availableTiers.length === 0) return null;

    const requestedNameNorm = normalizeVn(rawDraft.tier_name || '');
    const matchedTier =
      availableTiers.find((t) => normalizeVn(t.name) === requestedNameNorm) ||
      availableTiers.find((t) => normalizeVn(t.name).includes(requestedNameNorm) || requestedNameNorm.includes(normalizeVn(t.name))) ||
      (availableTiers.length === 1 ? availableTiers[0] : null);

    if (!matchedTier) return null;

    const rawQty = Number(rawDraft.quantity || 1);
    const minQty = Math.max(1, matchedTier.min_per_order || 1);
    const maxQty = Math.min(matchedTier.max_per_order || 10, matchedTier.remaining, 10);
    if (maxQty < minQty) return null;
    const quantity = Math.max(minQty, Math.min(Math.round(rawQty), maxQty));

    const unitPrice = Number(matchedTier.price_vnd || 0);
    const subtotal = unitPrice * quantity;

    let appliedPromo = null;
    let discountAmount = 0;
    const rawCode = String(rawDraft.promo_code || '').trim().toUpperCase();
    if (rawCode) {
      const foundPromo = evSummary.promos.find((p) => String(p.code).toUpperCase() === rawCode);
      const tierAllowed = !foundPromo?.applicable_ticket_ids?.length || foundPromo.applicable_ticket_ids.includes(matchedTier.id);
      if (foundPromo && tierAllowed) {
        appliedPromo = foundPromo.code;
        if (isPercentageDiscountType(foundPromo.discount_type)) {
          discountAmount = Math.min(subtotal, Math.round((subtotal * foundPromo.discount) / 100));
        } else if (String(foundPromo.discount_applies_to || 'ORDER').toUpperCase() === 'EACH_PRODUCT') {
          discountAmount = Math.min(subtotal, Math.round(foundPromo.discount * quantity));
        } else {
          discountAmount = Math.min(subtotal, Math.round(foundPromo.discount));
        }
      }
    }

    return {
      event_id: evSummary.id,
      event_title: evSummary.title,
      start_label: evSummary.start_label,
      venue_label: evSummary.venue_name || evSummary.address || evSummary.province,
      tier_id: matchedTier.id,
      tier_name: matchedTier.name,
      unit_price: unitPrice,
      quantity,
      promo_code: appliedPromo,
      discount_amount: discountAmount,
      estimated_total: Math.max(0, subtotal - discountAmount),
      remaining_after_check: matchedTier.remaining,
    };
  }

  _hydrateEvents(ids = [], eventMap) {
    const unique = [];
    const seen = new Set();
    for (const rawId of Array.isArray(ids) ? ids : []) {
      const id = Number(rawId);
      if (!Number.isFinite(id) || seen.has(id)) continue;
      const ev = eventMap.get(id);
      if (!ev) continue;
      seen.add(id);
      const tiers = Array.isArray(ev.ticket_tiers) ? ev.ticket_tiers : [];
      const prices = tiers.map((t) => Number(t.price || 0));
      unique.push({
        id: Number(ev.id),
        title: ev.title,
        category: ev.category,
        province: ev.province || 'Toàn quốc',
        venue_name: ev.venue_name || ev.location_name || null,
        start_date: ev.start_date || ev.starts_at || null,
        min_price: prices.length ? Math.min(...prices) : null,
        cover: ev.cover || ev.image_url || null,
      });
      if (unique.length >= 4) break;
    }
    return unique;
  }

  _localRagFallback({ message, catalogSummaries, newsPosts, currentEventDetail, userProvince }) {
    const qNorm = normalizeVn(message);
    const wantsFree = /\bmien phi\b|\bfree\b|\b0d\b|\b0 d\b/.test(qNorm);
    const wantsParkingOrGate = /\bgui xe\b|\bdo xe\b|\bcong vao\b|\bcheckin\b|\bcheck-in\b|\bdia diem\b|\bo dau\b/.test(qNorm);
    const wantsRefund = /\bhoan tien\b|\bhoan ve\b|\bhuy ve\b|\brefund\b/.test(qNorm);
    const wantsPromo = /\bma giam\b|\bkhuyen mai\b|\buu dai\b|\bpromo\b|\bcode\b/.test(qNorm);
    const wantsPayment = /\bthanh toan\b|\bvietqr\b|\bvnpay\b|\bchuyen khoan\b|\bchuyen nhuong\b|\bban lai\b/.test(qNorm);

    if (wantsPayment && !currentEventDetail) {
      return {
        reply:
          'TicketFlow hỗ trợ thanh toán trực tuyến qua chuyển khoản **VietQR 24/7** và **Cổng VNPay**.\n\n- Sau khi hoàn tất, mỗi vé được cấp **mã QR check-in độc lập** trong mục **Vé của tôi** (và gửi kèm qua email).\n- Bạn có thể chia sẻ hoặc chuyển nhượng lại vé cho người khác bằng mã QR.',
        recommended_event_ids: catalogSummaries.slice(0, 2).map((e) => e.id),
        suggested_prompts: ['Sự kiện cuối tuần này', 'Sự kiện có mã giảm giá', 'Chính sách hoàn vé thế nào?'],
      };
    }

    if (currentEventDetail && (wantsParkingOrGate || wantsRefund || wantsPromo || qNorm.includes('su kien nay') || qNorm.includes('gia ve'))) {
      const fullEv = catalogSummaries.find((e) => e.id === currentEventDetail.id);
      const parts = [`Thông tin chi tiết về **${currentEventDetail.title}**:`];
      parts.push(`- **Thời gian**: ${currentEventDetail.start_label} (${currentEventDetail.time_bucket})`);
      parts.push(`- **Địa điểm**: ${currentEventDetail.full_address || currentEventDetail.province}`);
      parts.push(
        currentEventDetail.checkin_note
          ? `- **Gửi xe & Cổng vào**: ${currentEventDetail.checkin_note}`
          : '- **Gửi xe & Cổng vào**: Hiện Ban tổ chức chưa cập nhật hướng dẫn gửi xe / cổng vào chi tiết cho sự kiện này.'
      );
      if (fullEv?.tiers?.length) {
        parts.push(`- **Hạng vé**: ${fullEv.tiers.slice(0, 3).map((t) => `${t.name}: ${formatVnd(t.price_vnd)} (còn ${t.remaining})`).join(', ')}`);
      }
      if (fullEv?.promos?.length) {
        parts.push(`- **Mã giảm giá**: ${fullEv.promos.map((p) => `\`${p.code}\` (${p.label.replace(p.code, '').trim()})`).join(', ')}`);
      }
      if (wantsRefund && fullEv) {
        parts.push(`- **Chính sách hoàn vé**: ${fullEv.refund_summary}`);
      }
      return {
        reply: parts.join('\n'),
        recommended_event_ids: [currentEventDetail.id],
        suggested_prompts: ['Hướng dẫn cổng vào & gửi xe', 'Sự kiện này có mã giảm giá nào?', 'Chính sách hoàn vé thế nào?'],
      };
    }

    const candidatePool = wantsFree
      ? catalogSummaries.filter((e) => e.min_price_vnd === 0)
      : catalogSummaries;
    const effectivePool = candidatePool.length > 0 ? candidatePool : catalogSummaries;
    const picks = this._selectRelevantEvents(message, { catalogSummaries: effectivePool, currentEventDetail, userProvince }, 3);
    const matchedProv =
      matchProvinceInChatQuery(message) ||
      (userProvince ? (locationService.getProvinceByCode(userProvince) || locationService.findProvince(userProvince)) : null);

    const intro = `Mình tìm thấy ${picks.length} sự kiện phù hợp${matchedProv ? ` tại **${matchedProv.name}**` : ''}:`;
    const bullets = picks.map(
      (e) => `- **${e.title}** (${e.time_bucket} · ${e.start_label}): Từ **${e.min_price_vnd === null ? 'Đang cập nhật' : formatVnd(e.min_price_vnd)}**${e.promos.length ? ` · Mã \`${e.promos[0].code}\`` : ''}`
    );

    const newsHint = newsPosts.length > 0 && (wantsPromo || qNorm.includes('tin'))
      ? `\n\nTin nổi bật từ BTC: **${newsPosts[0].title}**.`
      : '';

    return {
      reply: `${intro}\n\n${bullets.join('\n')}${newsHint}\n\nBạn muốn mình so sánh các sự kiện này hay tư vấn giữ chỗ vé nào?`,
      recommended_event_ids: picks.map((e) => e.id),
      suggested_prompts: ['So sánh các sự kiện này', 'Sự kiện nào có mã giảm giá?', 'Sự kiện cuối tuần này'],
    };
  }

  async chat({ message, previousInteractionId = null, currentEventId = null, userProvince = null } = {}) {
    const cleanMsg = String(message || '').trim();
    if (!cleanMsg) {
      throw new Error('Nội dung tin nhắn không được để trống.');
    }

    const ctx = await this._retrieveCatalogContext({ currentEventId, userProvince });
    const client = this._getClient();

    if (!client) {
      const localRes = this._localRagFallback({ message: cleanMsg, ...ctx });
      return {
        reply: localRes.reply,
        interaction_id: previousInteractionId || `local-${Date.now()}`,
        mode: 'local_fallback',
        events: this._hydrateEvents(localRes.recommended_event_ids, ctx.eventMap),
        suggested_prompts: localRes.suggested_prompts,
        comparison: null,
        booking_draft: null,
      };
    }

    const relevantEvents = this._selectRelevantEvents(cleanMsg, ctx, 28);
    const systemInstruction = [
      'Bạn là Trợ lý AI Concierge chính thức của nền tảng đặt vé sự kiện TicketFlow.',
      'Nhiệm vụ: Tư vấn chọn sự kiện theo thời gian thực, giá vé, địa điểm, hướng dẫn gửi xe/check-in, chính sách hoàn tiền, mã giảm giá và tin tức từ Ban tổ chức.',
      'NGUYÊN TẮC BẮT BUỘC (CHỐNG BỊA THÔNG TIN):',
      '1. CHỈ sử dụng thông tin có thật trong dữ liệu JSON được cung cấp (sự kiện, hạng vé, mã giảm giá `promos`, tin tức `news`, `checkin_note`, `refund`). Không tự bịa địa chỉ, giá, bãi gửi xe hay mã giảm giá.',
      '2. Nếu `checkin_note` trống hoặc chưa có hướng dẫn gửi xe cụ thể, phải nói rõ "Hiện Ban tổ chức chưa cập nhật hướng dẫn gửi xe / cổng vào chi tiết cho sự kiện này".',
      '3. Dựa vào `current_datetime` (`today_date`, `this_weekend_dates`, `time_bucket`) để hiểu chính xác "hôm nay", "ngày mai", "cuối tuần này", "tuần tới".',
      '4. Định dạng giá vé rõ ràng (vd: 400.000₫ hoặc Miễn phí) và dùng `start_label` tiếng Việt thay vì chuỗi ISO.',
      '5. Chỉ đưa tối đa 4 ID sự kiện có thật vào `recommended_event_ids`.',
      'QUY TẮC TRÌNH BÀY:',
      '- Không viết dồn 1 khối dài. Mở đầu 1 câu ngắn, xuống dòng (`\\n\\n`), trình bày gạch đầu dòng (`- **Tiêu đề**: ...`), kết thúc bằng 1 câu hỏi gợi ý.',
      '- KHÔNG viết `(ID: ...)` trong câu trả lời.',
      '- CHỈ điền trường `comparison` (2-3 sự kiện) khi người dùng yêu cầu so sánh/lựa chọn giữa nhiều sự kiện.',
      'QUY TẮC AN TOÀN KHI ĐẶT VÉ (`booking_draft`):',
      '- CHỈ điền `booking_draft` khi người dùng ĐÃ NÊU RÕ ý định đặt/mua/giữ vé VÀ xác định rõ sự kiện + tên hạng vé + số lượng cụ thể (vd: "Đặt 2 vé Tiêu Chuẩn").',
      '- TUYỆT ĐỐI KHÔNG điền `booking_draft` khi người dùng chỉ mới hỏi cách đặt, hỏi giá, còn vé hay tư vấn chung; lúc đó hãy giải thích hạng vé và hỏi họ muốn đặt mấy vé, hạng nào.',
    ].join('\n');

    const catalogForPrompt = relevantEvents.map((ev) => ({
      id: ev.id,
      title: ev.title,
      cat: ev.category,
      prov: ev.province,
      venue: ev.venue_name,
      addr: ev.address,
      start: ev.start_label,
      time_bucket: ev.time_bucket,
      checkin_note: ev.checkin_note,
      min_price: ev.min_price_vnd === null ? null : formatVnd(ev.min_price_vnd),
      rem: ev.total_remaining_tickets,
      tiers: ev.tiers.map((t) => `${t.name}: ${formatVnd(t.price_vnd)} (còn ${t.remaining})`),
      promos: ev.promos.map((p) => p.label),
      news: ev.news_highlights,
      refund: ev.refund_summary,
    }));

    const contextPayload = {
      current_datetime: {
        now: ctx.cal.now_label,
        today_date: ctx.cal.today_date,
        tomorrow_date: ctx.cal.tomorrow_date,
        this_weekend_dates: ctx.cal.this_weekend_dates,
      },
      user_province: ctx.userProvince || 'Toàn quốc',
      viewing_event: ctx.currentEventDetail,
      events: catalogForPrompt,
      news: ctx.newsPosts.slice(0, 12).map((n) => ({
        event_id: n.event_id,
        category: n.category,
        title: n.title,
        detail: n.summary || n.excerpt,
      })),
    };

    const formattedInput = previousInteractionId
      ? `NGỮ CẢNH CẬP NHẬT (${ctx.cal.now_label} · ${ctx.currentEventDetail ? `đang xem sự kiện #${ctx.currentEventDetail.id}: ${ctx.currentEventDetail.title}` : `tỉnh: ${ctx.userProvince || 'Toàn quốc'}`}):\nSỰ KIỆN LIÊN QUAN CÂU HỎI HIỆN TẠI:\n${JSON.stringify({ viewing_event: ctx.currentEventDetail, events: catalogForPrompt.slice(0, 14) })}\n\nCÂU HỎI TIẾP THEO:\n${cleanMsg}`
      : `DỮ LIỆU THỰC TẾ HIỆN TẠI TỪ HỆ THỐNG TICKETFLOW:\n${JSON.stringify(contextPayload)}\n\nCÂU HỎI CỦA NGƯỜI DÙNG:\n${cleanMsg}`;

    const requestParams = {
      model: DEFAULT_MODEL,
      system_instruction: systemInstruction,
      input: formattedInput,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: CHAT_RESPONSE_SCHEMA,
      },
      generation_config: {
        temperature: 0.25,
        max_output_tokens: 1800,
      },
      ...(previousInteractionId && !String(previousInteractionId).startsWith('local-')
        ? { previous_interaction_id: String(previousInteractionId) }
        : {}),
    };

    try {
      let interaction;
      try {
        interaction = await withTimeout(
          client.interactions.create(requestParams),
          GEMINI_REQUEST_TIMEOUT_MS,
          `Gemini(${DEFAULT_MODEL})`
        );
      } catch (retryErr) {
        const isTimeoutErr = /exceeded \d+ms/i.test(retryErr?.message || '');
        if (requestParams.previous_interaction_id && !isTimeoutErr) {
          const { previous_interaction_id: _drop, ...freshBase } = requestParams;
          interaction = await withTimeout(
            client.interactions.create({
              ...freshBase,
              input: `DỮ LIỆU THỰC TẾ HIỆN TẠI TỪ HỆ THỐNG TICKETFLOW:\n${JSON.stringify(contextPayload)}\n\nCÂU HỎI CỦA NGƯỜI DÙNG:\n${cleanMsg}`,
            }),
            GEMINI_REQUEST_TIMEOUT_MS,
            `Gemini(${DEFAULT_MODEL} retry)`
          );
        } else {
          throw retryErr;
        }
      }

      let rawText = interaction?.output_text || '';
      if (!rawText && Array.isArray(interaction?.steps)) {
        const lastOut = [...interaction.steps].reverse().find((s) => s.type === 'model_output');
        rawText = (lastOut?.content || []).map((c) => c.text || '').join('\n');
      }

      if (!rawText || !rawText.trim()) {
        throw new Error('Empty model_output from Gemini interaction');
      }

      const parsed = parseJsonObjectSafe(rawText);
      if (!parsed && rawText.trim().startsWith('{')) {
        throw new Error('Malformed JSON output from Gemini interaction');
      }
      const replyText = parsed?.reply || rawText;
      const recIds = Array.isArray(parsed?.recommended_event_ids) ? parsed.recommended_event_ids : [];
      const prompts = Array.isArray(parsed?.suggested_prompts) && parsed.suggested_prompts.length > 0
        ? parsed.suggested_prompts.slice(0, 3)
        : ['Sự kiện cuối tuần này', 'Sự kiện nào có mã giảm giá?', 'So sánh sự kiện nổi bật'];

      const comparison = this._validateComparison(parsed?.comparison, ctx);
      const bookingDraft = this._validateBookingDraft(parsed?.booking_draft, cleanMsg, ctx);

      return {
        reply: replyText,
        interaction_id: interaction?.id || null,
        mode: 'gemini',
        events: this._hydrateEvents(recIds, ctx.eventMap),
        suggested_prompts: prompts,
        comparison,
        booking_draft: bookingDraft,
      };
    } catch (apiErr) {
      console.warn('[AiService] Gemini API failed, falling back to local SQL RAG:', apiErr.message);
      const localRes = this._localRagFallback({ message: cleanMsg, ...ctx });
      return {
        reply: localRes.reply,
        interaction_id: `local-${Date.now()}`,
        mode: 'local_fallback',
        events: this._hydrateEvents(localRes.recommended_event_ids, ctx.eventMap),
        suggested_prompts: localRes.suggested_prompts,
        comparison: null,
        booking_draft: null,
      };
    }
  }
}

export default new AiService();
