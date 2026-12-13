export function eventStart(event) {
  return event?.starts_at || event?.start_date || null;
}

function eventEnd(event) {
  return event?.ends_at || event?.end_date || null;
}

export function formatDate(value) {
  if (!value) return 'Chưa có ngày';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Chưa có ngày';
  return date.toLocaleDateString('vi-VN', { month: 'numeric', day: 'numeric', year: 'numeric' });
}

export function formatDateTime(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleString('vi-VN', { dateStyle: 'medium', timeStyle: 'short' });
}

export function formatRange(event) {
  const start = formatDateTime(eventStart(event));
  const end = formatDateTime(eventEnd(event));
  if (start && end) return `${start} – ${end}`;
  return start || end || 'Chưa có lịch';
}

export function money(amount, currency = null) {
  const num = Number(amount);
  if (num === 0) return 'MIỄN PHÍ';
  if (amount == null || Number.isNaN(num)) return 'Liên hệ';

  const curr = String(currency || '').toUpperCase();
  if (curr === 'USD') {
    const dollars = num >= 100 && Number.isInteger(num) ? num / 100 : num;
    return `$${dollars.toFixed(2)}`;
  }
  if (curr === 'VND') {
    return new Intl.NumberFormat('vi-VN').format(num) + ' ₫';
  }

  // Smart fallback when currency is omitted
  if (num >= 1000) {
    return new Intl.NumberFormat('vi-VN').format(num) + ' ₫';
  }
  const dollars = num >= 100 && Number.isInteger(num) ? num / 100 : num;
  return `$${dollars.toFixed(2)}`;
}

export function startingPrice(tiers) {
  if (!tiers?.length) return null;
  return Math.min(...tiers.map((tier) => Number(tier.price)));
}

export function toneClass(category) {
  const key = String(category || 'tech').toLowerCase();
  const known = ['tech', 'music', 'sports', 'film', 'community', 'business', 'design'];
  return known.includes(key) ? `tone-${key}` : 'tone-tech';
}

// Public asset base URL comes from Vite env variables; nothing is hardcoded here.
const SUPABASE_BASE = (import.meta.env?.VITE_SUPABASE_URL || '').replace(/\/$/, '');

function supabasePublicUrl(bucket, storagePath) {
  if (!storagePath || !SUPABASE_BASE) return '';
  return `${SUPABASE_BASE}/storage/v1/object/public/${bucket}/${String(storagePath).replace(/^\/+/, '')}`;
}

const CATEGORY_COVER_PALETTES = {
  ANNOUNCEMENT: ['#0f766e', '#115e59', 'THÔNG BÁO'],
  SCHEDULE: ['#1d4ed8', '#1e3a8a', 'LỊCH TRÌNH'],
  PROMO: ['#d97706', '#92400e', 'ƯU ĐÃI & VÉ'],
  GUIDE: ['#047857', '#064e3b', 'CẨM NANG'],
  GENERAL: ['#334155', '#0f172a', 'BẢN TIN'],
  TECH: ['#0f766e', '#134e4a', 'TECH'],
  MUSIC: ['#4f46e5', '#312e81', 'MUSIC'],
  SPORTS: ['#059669', '#064e3b', 'SPORTS'],
  FILM: ['#be123c', '#881337', 'FILM'],
  COMMUNITY: ['#0284c7', '#0c4a6e', 'COMMUNITY'],
  BUSINESS: ['#b45309', '#78350f', 'BUSINESS'],
  DESIGN: ['#7c3aed', '#4c1d95', 'DESIGN'],
};

function buildSvgCover(key = 'GENERAL', subtitle = 'TICKETFLOW') {
  const [c1, c2, badge] = CATEGORY_COVER_PALETTES[String(key || '').toUpperCase()] || CATEGORY_COVER_PALETTES.GENERAL;
  const safeSub = String(subtitle || 'TICKETFLOW').slice(0, 32).replace(/[<>&'"]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="960" height="540" fill="url(#g)"/><circle cx="820" cy="95" r="170" fill="rgba(255,255,255,0.08)"/><circle cx="140" cy="460" r="210" fill="rgba(255,255,255,0.06)"/><rect x="64" y="64" width="160" height="34" rx="17" fill="rgba(255,255,255,0.18)"/><text x="144" y="86" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="700" letter-spacing="1.5" fill="#ffffff">${badge}</text><text x="64" y="455" font-family="system-ui,sans-serif" font-size="22" font-weight="700" fill="rgba(255,255,255,0.88)">${safeSub}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const SUPABASE_DEFAULT_EVENT_COVER =
  supabasePublicUrl('event-images', 'catalog/events/001/cover.webp') || buildSvgCover('TECH', 'TICKETFLOW EVENT');
export const SUPABASE_DEFAULT_STAR_AVATAR = supabasePublicUrl('event-images', 'catalog/stars/avatars/avatar_001.webp');
export const SUPABASE_DEFAULT_STAR_COVER = supabasePublicUrl('event-images', 'catalog/stars/wallpapers/wallpaper_001.webp');

function isValidRemoteOrPreviewUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.includes('placeholder') || trimmed.startsWith('/images/')) return false;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/uploads/') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  );
}

export function eventCoverImage(event) {
  if (isValidRemoteOrPreviewUrl(event?.cover)) return event.cover;
  if (isValidRemoteOrPreviewUrl(event?.image_url)) return event.image_url;
  if (isValidRemoteOrPreviewUrl(event?.banner)) return event.banner;
  if (SUPABASE_BASE && event?.id && Number(event.id) > 0) {
    const idx = String(((Number(event.id) - 1) % 200) + 1).padStart(3, '0');
    return supabasePublicUrl('event-images', `catalog/events/${idx}/cover.webp`);
  }
  const cat = String(event?.category || '').toUpperCase();
  if (SUPABASE_BASE) {
    if (cat.includes('MUSIC')) return supabasePublicUrl('event-images', 'catalog/events/002/cover.webp');
    if (cat.includes('SPORT')) return supabasePublicUrl('event-images', 'catalog/events/003/cover.webp');
    if (cat.includes('FILM') || cat.includes('CINEMA')) return supabasePublicUrl('event-images', 'catalog/events/004/cover.webp');
    if (cat.includes('COMMUNITY')) return supabasePublicUrl('event-images', 'catalog/events/005/cover.webp');
    if (cat.includes('EDM') || cat.includes('NIGHT') || cat.includes('PARTY')) return supabasePublicUrl('event-images', 'catalog/events/006/cover.webp');
    if (cat.includes('BUSINESS') || cat.includes('PITCH') || cat.includes('STARTUP')) return supabasePublicUrl('event-images', 'catalog/events/007/cover.webp');
    if (cat.includes('DESIGN') || cat.includes('WORKSHOP') || cat.includes('UX')) return supabasePublicUrl('event-images', 'catalog/events/008/cover.webp');
    return SUPABASE_DEFAULT_EVENT_COVER;
  }
  return buildSvgCover(cat || 'TECH', event?.title || 'TICKETFLOW EVENT');
}

export function getNewsFallbackCover(post) {
  return buildSvgCover(post?.category || 'ANNOUNCEMENT', post?.event_title || 'TICKETFLOW NEWS');
}

export function newsCoverImage(post) {
  if (isValidRemoteOrPreviewUrl(post?.cover_image)) return post.cover_image;
  if (isValidRemoteOrPreviewUrl(post?.event_cover)) return post.event_cover;
  if (SUPABASE_BASE) {
    const idx = post?.id && Number(post.id) > 0 ? String(((Number(post.id) - 1) % 200) + 1).padStart(3, '0') : '001';
    return supabasePublicUrl('event-images', `catalog/news/${idx}/cover.webp`);
  }
  return getNewsFallbackCover(post);
}

export function starAvatarImage(star) {
  if (isValidRemoteOrPreviewUrl(star?.avatar)) return star.avatar;
  const idx = star?.id && Number(star.id) > 0 ? String(((Number(star.id) - 1) % 100) + 1).padStart(3, '0') : '001';
  return supabasePublicUrl('event-images', `catalog/stars/avatars/avatar_${idx}.webp`);
}

export function starCoverImage(star) {
  if (isValidRemoteOrPreviewUrl(star?.cover)) return star.cover;
  const idx = star?.id && Number(star.id) > 0 ? String(((Number(star.id) - 1) % 100) + 1).padStart(3, '0') : '001';
  return supabasePublicUrl('event-images', `catalog/stars/wallpapers/wallpaper_${idx}.webp`);
}

export function plainText(value) {
  return String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

export const EVENT_CATEGORIES = [
  { id: 'ALL', label: 'Tất cả sự kiện', icon: 'ticket' },
  { id: 'Music', label: 'Nhạc sống & Concert', icon: 'music' },
  { id: 'Design', label: 'Sân khấu & Nghệ thuật', icon: 'design' },
  { id: 'Tech', label: 'Công nghệ & Triển lãm', icon: 'tech' },
  { id: 'Business', label: 'Hội thảo & Workshop', icon: 'business' },
  { id: 'Sports', label: 'Thể thao & Giải trí', icon: 'sports' },
  { id: 'Community', label: 'Tham quan & Trải nghiệm', icon: 'community' },
];

/**
 * Calculates a clean, human-friendly upper bound and step interval for chart axes.
 * Prevents awkward fractional or arbitrary steps like [0, 21, 43, 64, 85].
 * Returns multiples of 1, 2, 5, 10, 20, 25, 50, 100...
 *
 * @param {number} maxValue - Maximum data value in the dataset
 * @param {number} [tickCount=4] - Target number of intervals
 * @returns {{ max: number, step: number, ticks: number[] }}
 */
export function getNiceChartScale(maxValue, tickCount = 4) {
  const num = Number(maxValue) || 0;
  if (num <= 0) return { max: 10, step: 2, ticks: [0, 2, 4, 6, 8, 10] };
  if (num <= 4) return { max: 4, step: 1, ticks: [0, 1, 2, 3, 4] };
  if (num <= 8) return { max: 8, step: 2, ticks: [0, 2, 4, 6, 8] };

  // Calculate raw step with 10% breathing headroom
  const rawStep = (num * 1.1) / tickCount;
  const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const normalizedStep = rawStep / magnitude;

  let niceStep;
  if (normalizedStep <= 1) niceStep = 1;
  else if (normalizedStep <= 2) niceStep = 2;
  else if (normalizedStep <= 2.5) niceStep = 2.5;
  else if (normalizedStep <= 5) niceStep = 5;
  else niceStep = 10;

  const step = niceStep * magnitude;
  const max = Math.ceil((num * 1.05) / step) * step;
  const ticks = [];
  for (let val = 0; val <= max + step * 0.001; val += step) {
    ticks.push(Math.round(val));
  }
  return { max, step, ticks };
}

/**
 * Formats byte counts or string sizes into a readable label (e.g., "1.4 MB", "420 KB").
 */
function formatAttachmentSize(item) {
  if (item?.size && typeof item.size === 'string' && item.size.trim()) {
    return item.size.trim();
  }
  const bytes = typeof item?.size === 'number' ? item.size : Number(item?.size_bytes);
  if (!bytes || Number.isNaN(bytes) || bytes <= 0) return null;
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/**
 * Merges and deduplicates PDF attachments coming from both top-level `pdf_attachments`
 * and `type: "pdf"` content blocks so the same document is never rendered twice.
 */
export function mergePdfAttachments(pdfAttachments = [], contentBlocks = []) {
  const rawItems = [
    ...(Array.isArray(pdfAttachments) ? pdfAttachments : []),
    ...(Array.isArray(contentBlocks) ? contentBlocks.filter((b) => b && b.type === 'pdf') : []),
  ];

  const merged = [];
  const byKey = new Map();

  for (let idx = 0; idx < rawItems.length; idx += 1) {
    const item = rawItems[idx];
    if (!item) continue;

    const url = String(item.url || item.media_url || '').trim();
    const filename = String(item.filename || item.name || '').trim();
    const title = String(item.title || filename || 'Tài liệu sự kiện').trim();
    const description = String(item.description || item.caption || item.desc || '').trim();
    const size = formatAttachmentSize(item);

    if (!url && !filename && !title) continue;

    const urlKey = url ? `url:${url.toLowerCase()}` : null;
    const fileKey = filename ? `file:${filename.toLowerCase()}::${title.toLowerCase()}` : null;
    const existing = (urlKey && byKey.get(urlKey)) || (fileKey && byKey.get(fileKey));

    if (existing) {
      if (!existing.size && size) existing.size = size;
      if (!existing.description && description) existing.description = description;
      if (!existing.filename && filename) existing.filename = filename;
      if (!existing.url && url) existing.url = url;
      if (urlKey) byKey.set(urlKey, existing);
      if (fileKey) byKey.set(fileKey, existing);
      continue;
    }

    const entry = {
      id: item.id || `doc-${idx}`,
      title,
      filename: filename || 'document.pdf',
      size,
      description,
      url,
    };

    merged.push(entry);
    if (urlKey) byKey.set(urlKey, entry);
    if (fileKey) byKey.set(fileKey, entry);
  }

  return merged;
}

export const formatVND = (amount) =>
  `${new Intl.NumberFormat('vi-VN').format(Math.round(Number(amount) || 0))} ₫`;

export const formatFollowers = (count) => {
  const num = Number(count) || 0;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return num.toLocaleString('vi-VN');
};

export const getInitials = (name, fallback = 'U') => {
  if (!name) return fallback;
  const parts = String(name).trim().split(/\s+/);
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : String(name).substring(0, 2).toUpperCase();
};

const VN_PHONE_REGEX = /^(0|\+84)(3|5|7|8|9)[0-9]{8}$/;

export const isValidVnPhone = (phone) => {
  const cleaned = String(phone || '').trim().replace(/[\s.-]+/g, '');
  return VN_PHONE_REGEX.test(cleaned);
};

export const NEWS_CATEGORIES = [
  { id: 'ALL', label: 'Tất Cả', icon: 'compass', tone: 'badge-secondary' },
  { id: 'ANNOUNCEMENT', label: 'Thông Báo Sự Kiện', icon: 'bell', tone: 'badge-primary' },
  { id: 'SCHEDULE', label: 'Lịch Trình', icon: 'clock', tone: 'badge-info' },
  { id: 'PROMO', label: 'Ưu Đãi & Vé', icon: 'tag', tone: 'badge-warning' },
  { id: 'GUIDE', label: 'Cẩm Nang & Hướng Dẫn', icon: 'file-text', tone: 'badge-success' },
  { id: 'GENERAL', label: 'Tin Chung', icon: 'newspaper', tone: 'badge-secondary' },
];

export const getNewsCategoryMeta = (catId) =>
  NEWS_CATEGORIES.find((c) => c.id === catId) || { id: catId, label: catId || 'Tin tức', icon: 'newspaper', tone: 'badge-secondary' };

export const estimateReadingTime = (post) => {
  if (!post) return 1;
  const blockText = Array.isArray(post.blocks)
    ? post.blocks
        .map((b) => [b?.title, b?.content, b?.text, b?.caption, ...(Array.isArray(b?.items) ? b.items.map((it) => `${it.title || ''} ${it.desc || ''}`) : [])].filter(Boolean).join(' '))
        .join(' ')
    : '';
  const combined = `${post.title || ''} ${post.summary || ''} ${post.content || ''} ${blockText}`;
  const words = plainText(combined).split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 180));
};

export const NEWS_TEMPLATES = [
  {
    id: 'lineup',
    label: 'Công bố Line-up / Mở bán',
    icon: 'zap',
    desc: 'Công bố nghệ sĩ, diễn giả hoặc đợt mở bán vé mới',
    category: 'ANNOUNCEMENT',
    title: 'Công bố dàn khách mời đặc biệt & thời gian mở bán vé chính thức',
    summary: 'Cập nhật danh sách nghệ sĩ/diễn giả tham gia cùng những quyền lợi nổi bật dành cho khán giả đặt vé sớm.',
    content: 'Ban tổ chức trân trọng thông báo những gương mặt sẽ góp mặt trong chương trình sắp tới.\n\nVé chính thức hiện đã mở bán trên TicketFlow với số lượng giới hạn cho từng phân khu.',
    blocks: [
      {
        id: 'tpl_lineup_1',
        type: 'paragraph',
        title: 'Điểm nhấn chương trình',
        content: '• Sân khấu được dàn dựng chuyên biệt với hệ thống âm thanh – ánh sáng tiêu chuẩn quốc tế.\n• Quyền lợi ưu tiên check-in sớm dành cho hạng vé VIP.',
      },
      {
        id: 'tpl_lineup_2',
        type: 'schedule',
        title: 'Mốc thời gian mở bán & sự kiện',
        items: [
          { time: '18:30', title: 'Mở cổng đón khách & Check-in QR', desc: 'Vui lòng chuẩn bị sẵn mã QR trong mục Vé của tôi.' },
          { time: '19:30', title: 'Khai mạc chương trình chính', desc: 'Biểu diễn mở màn.' },
        ],
      },
    ],
  },
  {
    id: 'schedule-update',
    label: 'Cập nhật lịch trình',
    icon: 'clock',
    desc: 'Thông báo giờ đón khách, khung giờ diễn hoặc agenda',
    category: 'SCHEDULE',
    title: 'Cập nhật lịch trình chi tiết & khung giờ các hoạt động chính thức',
    summary: 'Ban tổ chức gửi tới khán giả lịch trình cập nhật mới nhất để thuận tiện sắp xếp thời gian tham dự.',
    content: 'Nhằm mang lại trải nghiệm trọn vẹn hơn cho người tham dự, Ban tổ chức xin thông báo khung thời gian chính thức của từng hoạt động trong sự kiện.',
    blocks: [
      {
        id: 'tpl_sched_1',
        type: 'schedule',
        title: 'Lịch trình chi tiết',
        items: [
          { time: '08:00', title: 'Đón khách & Check-in tại sảnh chính', desc: 'Nhận thẻ tham dự và tài liệu.' },
          { time: '09:00', title: 'Phiên khai mạc', desc: 'Hội trường trung tâm.' },
          { time: '14:00', title: 'Phiên thảo luận / Hoạt động buổi chiều', desc: 'Chi tiết theo sơ đồ phân khu.' },
        ],
      },
    ],
  },
  {
    id: 'promo-offer',
    label: 'Ưu đãi & Mở bán vé',
    icon: 'tag',
    desc: 'Giới thiệu mã giảm giá, vé Early Bird hoặc combo nhóm',
    category: 'PROMO',
    title: 'Ưu đãi đặc biệt dành cho vé đặt sớm & nhóm tham dự',
    summary: 'Nhận ngay ưu đãi giảm giá trực tiếp khi nhập mã khuyến mãi ở bước chọn vé trước khi chương trình đóng ưu đãi.',
    content: 'Nhằm tri ân khán giả đồng hành sớm, Ban tổ chức mở đợt vé ưu đãi với số lượng giới hạn dành cho cá nhân và nhóm bạn.\n\nKhán giả có thể nhập mã ưu đãi trực tiếp trên trang chi tiết sự kiện trước khi tiến hành thanh toán.',
    blocks: [
      {
        id: 'tpl_promo_1',
        type: 'paragraph',
        title: 'Chi tiết chương trình ưu đãi',
        content: '• Thời gian áp dụng: Từ hôm nay đến khi hết lượt sử dụng.\n• Điều kiện: Áp dụng cho các hạng vé tiêu chuẩn trên TicketFlow.\n• Lưu ý: Số lượng mã có hạn và tự động kết thúc khi đạt giới hạn.',
      },
      {
        id: 'tpl_promo_2',
        type: 'paragraph',
        title: 'Hướng dẫn áp dụng mã nhanh',
        content: 'Mở trang sự kiện → chọn số lượng vé → nhập mã ưu đãi vào ô "Mã giảm giá ưu đãi" → bấm Áp dụng và hoàn tất thanh toán.',
      },
    ],
  },
  {
    id: 'checkin-guide',
    label: 'Cẩm nang Check-in',
    icon: 'file-text',
    desc: 'Hướng dẫn đường đi, gửi xe, giờ mở cổng & quy định',
    category: 'GUIDE',
    title: 'Cẩm nang tham dự: Giờ mở cổng, hướng dẫn check-in QR và lưu ý an ninh',
    summary: 'Tất cả thông tin cần chuẩn bị trước khi đến địa điểm tổ chức để vào cổng nhanh chóng và thuận tiện nhất.',
    content: 'Để quá trình soát vé diễn ra suôn sẻ và tránh ùn tắc trước giờ diễn, khán giả vui lòng lưu lại các hướng dẫn dưới đây.',
    blocks: [
      {
        id: 'tpl_guide_1',
        type: 'paragraph',
        title: '1. Chuẩn bị vé điện tử QR',
        content: 'Đăng nhập TicketFlow → vào mục Vé của tôi → chọn đúng vé và tăng độ sáng màn hình trước khi đến cửa soát vé.',
      },
      {
        id: 'tpl_guide_2',
        type: 'paragraph',
        title: '2. Di chuyển, gửi xe & vật dụng mang theo',
        content: 'Khán giả nên có mặt trước giờ diễn 30–45 phút. Không mang chai thủy tinh, vật sắc nhọn hoặc đồ ăn thức uống từ bên ngoài.',
      },
    ],
  },
  {
    id: 'general-story',
    label: 'Tin tổng hợp / Chia sẻ',
    icon: 'newspaper',
    desc: 'Câu chuyện hậu trường, tổng kết hoặc thông báo chung',
    category: 'GENERAL',
    title: 'Nhìn lại hành trình chuẩn bị & những điểm đáng chú ý trước thềm sự kiện',
    summary: 'Chia sẻ từ đội ngũ tổ chức về câu chuyện hậu trường, thông điệp chương trình và những điều đang chờ đón khán giả.',
    content: 'Bên cạnh các thông tin về vé và lịch trình, Ban tổ chức muốn gửi tới bạn câu chuyện phía sau quá trình xây dựng chương trình lần này.\n\nMỗi chi tiết từ sân khấu, âm thanh đến trải nghiệm đón tiếp đều được đội ngũ chuẩn bị kỹ lưỡng để mang lại kỷ niệm đáng nhớ nhất.',
    blocks: [
      {
        id: 'tpl_general_1',
        type: 'paragraph',
        title: 'Thông điệp từ Ban tổ chức',
        content: 'Cảm ơn khán giả đã luôn đồng hành và tin tưởng lựa chọn các sự kiện do chúng tôi thực hiện trên TicketFlow. Hẹn gặp bạn tại chương trình sắp tới!',
      },
    ],
  },
];

export const formatRelativeTime = (timestamp, compact = false) => {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  const diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSec < 60) return 'Vừa xong';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} phút trước`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} giờ trước`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay === 1) return 'Hôm qua';
  if (diffDay < 7) return `${diffDay} ngày trước`;
  return compact
    ? date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
    : (formatDateTime(timestamp) || '');
};

export const getStoredGuestToken = (orderId, primaryToken = null) => {
  if (primaryToken) return primaryToken;
  if (typeof sessionStorage === 'undefined') return null;
  return sessionStorage.getItem(`tf_guest_token_${orderId}`) || sessionStorage.getItem('tf_active_guest_token');
};

export function getDateBounds(dateRange) {
  const start = dateRange?.startDate ? new Date(dateRange.startDate) : null;
  const end = dateRange?.endDate ? new Date(dateRange.endDate) : null;
  if (start) start.setHours(0, 0, 0, 0);
  if (end) end.setHours(23, 59, 59, 999);
  return { start, end };
}

export function isWithinDateRange(dateValue, dateRange, allowMissing = true) {
  const { start, end } = getDateBounds(dateRange);
  if (!start && !end) return true;
  if (!dateValue) return allowMissing;
  const time = new Date(dateValue).getTime();
  if (Number.isNaN(time)) return false;
  if (start && time < start.getTime()) return false;
  if (end && time > end.getTime()) return false;
  return true;
}

export const NOTIF_TYPE_META = {
  ORDER: { icon: 'ticket', label: 'Đơn hàng', color: 'var(--brand-primary)', cls: 'notif-type-ticket' },
  TICKET: { icon: 'ticket', label: 'Đơn hàng', color: 'var(--brand-primary)', cls: 'notif-type-ticket' },
  REFUND: { icon: 'refund', label: 'Hoàn tiền', color: '#f59e0b', cls: 'notif-type-refund' },
  CANCELLED: { icon: 'refund', label: 'Hoàn tiền', color: '#f59e0b', cls: 'notif-type-refund' },
  RESTOCK: { icon: 'zap', label: 'Vé mở bán', color: '#10b981', cls: 'notif-type-ticket' },
  ANNOUNCEMENT: { icon: 'radio', label: 'Hệ thống', color: '#3b82f6', cls: 'notif-type-announcement' },
  BROADCAST: { icon: 'radio', label: 'Hệ thống', color: '#3b82f6', cls: 'notif-type-announcement' },
  EVENT: { icon: 'calendar', label: 'Sự kiện', color: '#8b5cf6', cls: 'notif-type-default' },
};

export function getNotifMeta(type) {
  return NOTIF_TYPE_META[String(type || '').toUpperCase()] || {
    icon: 'bell',
    label: 'Thông báo',
    color: 'var(--text-secondary)',
    cls: 'notif-type-default',
  };
}

export function getLocalOrdersKey(userId) {
  return userId ? `tf_my_orders_${userId}` : 'tf_my_orders';
}

export function readLocalOrders(userId) {
  try {
    const raw = localStorage.getItem(getLocalOrdersKey(userId));
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeLocalOrders(userId, list) {
  try {
    localStorage.setItem(getLocalOrdersKey(userId), JSON.stringify(list));
  } catch {}
}

export function upsertLocalOrder(userId, orderRecord) {
  const existing = readLocalOrders(userId);
  const targetId = String(orderRecord?.id || orderRecord?.order?.id);
  const filtered = existing.filter((it) => String(it.id || it.order?.id) !== targetId);
  writeLocalOrders(userId, [orderRecord, ...filtered].slice(0, 30));
}

export function updateLocalOrder(userId, orderId, updater) {
  const existing = readLocalOrders(userId);
  const next = existing.map((o) => (String(o.id || o.order?.id) === String(orderId) ? updater(o) : o));
  writeLocalOrders(userId, next);
}


