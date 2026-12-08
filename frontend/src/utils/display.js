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

export function supabasePublicUrl(bucket, storagePath) {
  if (!storagePath || !SUPABASE_BASE) return '';
  return `${SUPABASE_BASE}/storage/v1/object/public/${bucket}/${String(storagePath).replace(/^\/+/, '')}`;
}

export const SUPABASE_DEFAULT_EVENT_COVER = supabasePublicUrl('event-images', 'catalog/events/001/cover.webp');
export const SUPABASE_DEFAULT_NEWS_COVER = supabasePublicUrl('event-images', 'catalog/news/001/cover.webp');
export const SUPABASE_DEFAULT_STAR_AVATAR = supabasePublicUrl('event-images', 'catalog/stars/avatars/avatar_001.webp');
export const SUPABASE_DEFAULT_STAR_COVER = supabasePublicUrl('event-images', 'catalog/stars/wallpapers/wallpaper_001.webp');

function isValidRemoteOrPreviewUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.includes('placeholder') || trimmed.startsWith('/images/')) return false;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  );
}

export function eventCoverImage(event) {
  if (isValidRemoteOrPreviewUrl(event?.cover)) return event.cover;
  if (isValidRemoteOrPreviewUrl(event?.image_url)) return event.image_url;
  if (isValidRemoteOrPreviewUrl(event?.banner)) return event.banner;
  if (event?.id && Number(event.id) > 0) {
    const idx = String(((Number(event.id) - 1) % 200) + 1).padStart(3, '0');
    return supabasePublicUrl('event-images', `catalog/events/${idx}/cover.webp`);
  }
  const cat = String(event?.category || '').toLowerCase();
  if (cat.includes('music')) return supabasePublicUrl('event-images', 'catalog/events/002/cover.webp');
  if (cat.includes('sport')) return supabasePublicUrl('event-images', 'catalog/events/003/cover.webp');
  if (cat.includes('film') || cat.includes('cinema')) return supabasePublicUrl('event-images', 'catalog/events/004/cover.webp');
  if (cat.includes('community')) return supabasePublicUrl('event-images', 'catalog/events/005/cover.webp');
  if (cat.includes('edm') || cat.includes('night') || cat.includes('party')) return supabasePublicUrl('event-images', 'catalog/events/006/cover.webp');
  if (cat.includes('business') || cat.includes('pitch') || cat.includes('startup')) return supabasePublicUrl('event-images', 'catalog/events/007/cover.webp');
  if (cat.includes('design') || cat.includes('workshop') || cat.includes('ux')) return supabasePublicUrl('event-images', 'catalog/events/008/cover.webp');
  return SUPABASE_DEFAULT_EVENT_COVER;
}

export function newsCoverImage(post) {
  if (isValidRemoteOrPreviewUrl(post?.cover_image)) return post.cover_image;
  const idx = post?.id && Number(post.id) > 0 ? String(((Number(post.id) - 1) % 200) + 1).padStart(3, '0') : '001';
  return supabasePublicUrl('event-images', `catalog/news/${idx}/cover.webp`);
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
  NEWS_CATEGORIES.find((c) => c.id === catId) || { label: catId, tone: 'badge-secondary' };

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


