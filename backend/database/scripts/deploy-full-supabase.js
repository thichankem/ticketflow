/**
 * TicketFlow Full Production Deployment Script for Supabase
 *
 * 1. Cleans all leftover test/orphan objects in Supabase Storage (`event-images`, `event-docs`).
 * 2. Converts all 800 generated SVG media assets to compressed WebP via `sharp` and uploads them
 *    to `event-images`, plus uploads all 201 PDF documents to `event-docs` (keeping disk assets intact).
 * 3. Purges ALL old demo/mock rows across PostgreSQL (`TRUNCATE ... RESTART IDENTITY CASCADE`).
 * 4. Ingests the full production dataset (7 Accounts, 5 Organizers, 30 Users, 200 Events + Settings,
 *    ~580 Ticket Tiers, 220 Promo Codes, 100 Stars + Star Follows, 200 News Posts, 1,001 Media Assets,
 *    150 Orders, ~290 Order Items & Attendees, Payment Transactions, Refund Requests, Mathematically
 *    Balanced Escrow Accounts & Payouts, Favorites, Notifications, Announcements, Reports, Audit Logs).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import sharp from 'sharp';
import { createClient } from '@supabase/supabase-js';
import { getClient, closePool } from '../../src/config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '../../../');
const GENERATED_DIR = path.join(ROOT_DIR, 'generated_assets');
const STARS_CATALOG_PATH = path.join(ROOT_DIR, 'generated_assets/stars/stars_asset_catalog.json');

dotenv.config({ path: path.join(ROOT_DIR, 'backend/.env') });

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('[DEPLOY FATAL] Missing SUPABASE_URL or SUPABASE key in backend/.env');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

function getPublicStorageUrl(bucket, storagePath) {
  return `${SUPABASE_URL.replace(/\/$/, '')}/storage/v1/object/public/${bucket}/${storagePath}`;
}

async function runPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  async function next() {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await worker(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => next()));
  return results;
}

async function retryAsync(fn, label, attempts = 3) {
  let lastErr;
  for (let i = 1; i <= attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (i < attempts) {
        await new Promise((r) => setTimeout(r, 400 * i));
      }
    }
  }
  throw new Error(`${label} failed after ${attempts} attempts: ${lastErr?.message || lastErr}`);
}

async function listBucketFilesRecursive(bucket, prefix = '') {
  const paths = [];
  let offset = 0;
  const limit = 1000;
  while (true) {
    const { data, error } = await supabase.storage.from(bucket).list(prefix, { limit, offset });
    if (error) {
      throw new Error(`Storage list failed for ${bucket}/${prefix}: ${error.message}`);
    }
    if (!data || data.length === 0) break;

    for (const item of data) {
      const fullPath = prefix ? `${prefix}/${item.name}` : item.name;
      if (item.id === null) {
        const nested = await listBucketFilesRecursive(bucket, fullPath);
        paths.push(...nested);
      } else {
        paths.push(fullPath);
      }
    }
    if (data.length < limit) break;
    offset += limit;
  }
  return paths;
}

async function cleanBucket(bucket) {
  const files = await listBucketFilesRecursive(bucket);
  if (files.length === 0) {
    console.log(`[Storage] Bucket '${bucket}' is already clean (0 files).`);
    return 0;
  }
  for (let i = 0; i < files.length; i += 50) {
    const batch = files.slice(i, i + 50);
    const { error } = await supabase.storage.from(bucket).remove(batch);
    if (error) {
      throw new Error(`Failed deleting batch from ${bucket}: ${error.message}`);
    }
  }
  console.log(`[Storage] Purged ${files.length} old/orphan objects from '${bucket}'.`);
  return files.length;
}

function cleanText(str) {
  return String(str || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseSvgTextNodes(filePath) {
  const xml = fs.readFileSync(filePath, 'utf8');
  return [...xml.matchAll(/<text([^>]*)>([\s\S]*?)<\/text>/g)]
    .map((m) => {
      const fsMatch = m[1].match(/font-size="([0-9.]+)"/);
      return {
        fontSize: fsMatch ? parseFloat(fsMatch[1]) : 14,
        text: cleanText(m[2]),
      };
    })
    .filter((n) => n.text);
}

function parseSvgAriaLabel(filePath) {
  const xml = fs.readFileSync(filePath, 'utf8');
  const m = xml.match(/aria-label="([^"]+)"/);
  return m ? cleanText(m[1]) : 'Hình ảnh minh họa sự kiện';
}

function parsePdfStrings(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  return [...raw.matchAll(/\(([^)]+)\)\s*Tj/g)].map((m) => cleanText(m[1])).filter(Boolean);
}

function normalizeEventCategory(badge = '', title = '') {
  const txt = `${badge} ${title}`.toUpperCase();
  if (/TECH|AI|SUMMIT|CLOUD|CYBER|DEV|QUANTUM|CODE|DATA|ROBOT|WEB3|FINTECH|SECURITY/.test(txt)) return 'TECH';
  if (/SPORT|MARATHON|ESPORT|GP|RUN|CHAMPION|TENNIS|GOLF|RACING|CUP|ARENA/.test(txt)) return 'SPORTS';
  if (/FILM|CINEMA|MOVIE|OSCAR|ANIME|DOCUMENTARY|SHORT/.test(txt)) return 'FILM';
  if (/DESIGN|UX|UI|ART|FASHION|GALLERY|ARCHITECTURE|EXHIBITION|STAGE/.test(txt)) return 'DESIGN';
  if (/BUSINESS|STARTUP|PITCH|FINANCE|FORUM|ECONOMY|MARKETING|BRAND|B2B|LEADERSHIP/.test(txt)) return 'BUSINESS';
  if (/COMMUNITY|FESTIVAL|MEETUP|CULTURE|FOOD|CULINARY|CARNIVAL|CHARITY/.test(txt)) return 'COMMUNITY';
  return 'MUSIC';
}

function normalizeNewsCategory(badge = '', title = '') {
  const txt = `${badge} ${title}`.toUpperCase();
  if (/PROMO|VIP|TICKET|SALE|EARLY|PASS|DISCOUNT|OFFER/.test(txt)) return 'PROMO';
  if (/SCHEDULE|LINEUP|AGENDA|SET TIMES|TOUR|STAGE|LIVE/.test(txt)) return 'SCHEDULE';
  if (/GUIDE|SAFETY|CHECK-IN|RULE|FAQ|PREPARE|HANDBOOK|PARKING/.test(txt)) return 'GUIDE';
  if (/INDUSTRY|TECH|MARKET|TREND|RECAP|REPORT/.test(txt)) return 'GENERAL';
  return 'ANNOUNCEMENT';
}

function extractVndPrice(priceToken = '', index = 1) {
  const upper = priceToken.toUpperCase();
  if (!upper || /FREE|MIỄN PHÍ|MIEN PHI|COMPLIMENTARY/.test(upper)) {
    return 0;
  }
  const numMatch = upper.replace(/,/g, '').match(/(\d+(?:\.\d+)?)/);
  const rawVal = numMatch ? parseFloat(numMatch[1]) : 35;

  let vnd;
  if (/VND|₫|Đ/.test(upper)) {
    vnd = rawVal >= 1000 ? rawVal : rawVal * 1000;
  } else if (/JPY|¥/.test(upper)) {
    vnd = rawVal * 170;
  } else if (/KRW/.test(upper)) {
    vnd = rawVal * 18;
  } else if (/GBP|£/.test(upper)) {
    vnd = rawVal * 32000;
  } else if (/EUR|€/.test(upper)) {
    vnd = rawVal * 27000;
  } else if (/THB/.test(upper)) {
    vnd = rawVal * 720;
  } else {
    vnd = rawVal * 25000;
  }

  // Keep ticket prices within realistic Vietnamese live-event range (250,000 - 4,500,000 VND)
  const clamped = Math.max(250000, Math.min(4500000, Math.round(vnd / 10000) * 10000));
  return clamped || ((index % 6) + 3) * 150000;
}

const VN_VENUES = [
  { province_code: 'HCM', location_name: 'TP. Hồ Chí Minh', venue: 'Trung tâm Hội chợ & Triển lãm SECC, Quận 7, TP. Hồ Chí Minh', lat: 10.7302, lng: 106.7218 },
  { province_code: 'HCM', location_name: 'TP. Hồ Chí Minh', venue: 'Nhà hát Hòa Bình & Phố đi bộ Nguyễn Huệ, TP. Hồ Chí Minh', lat: 10.7746, lng: 106.7037 },
  { province_code: 'HN', location_name: 'Hà Nội', venue: 'Trung tâm Hội nghị Quốc gia Mỹ Đình, Hà Nội', lat: 21.0056, lng: 105.7867 },
  { province_code: 'HN', location_name: 'Hà Nội', venue: 'Cung Văn hóa Hữu nghị Việt Xô & Nhà hát Lớn, Hà Nội', lat: 21.0241, lng: 105.8576 },
  { province_code: 'DN', location_name: 'Đà Nẵng', venue: 'Cung Thể thao Tiên Sơn & Bãi biển Mỹ Khê, Đà Nẵng', lat: 16.0384, lng: 108.2219 },
  { province_code: 'LD', location_name: 'Lâm Đồng', venue: 'Quảng trường Lâm Viên & Thung lũng Tình Yêu, Đà Lạt', lat: 11.9404, lng: 108.4419 },
  { province_code: 'KH', location_name: 'Khánh Hòa', venue: 'Quảng trường 2 Tháng 4 & Vega City, Nha Trang', lat: 12.2388, lng: 109.1967 },
  { province_code: 'QN', location_name: 'Quảng Ninh', venue: 'Cung Quy hoạch & Quảng trường Sun Carnival, Hạ Long', lat: 20.9505, lng: 107.0734 },
  { province_code: 'HP', location_name: 'Hải Phòng', venue: 'Sân vận động Lạch Tray & Nhà hát Lớn Hải Phòng', lat: 20.8511, lng: 106.6828 },
  { province_code: 'TTH', location_name: 'Thừa Thiên Huế', venue: 'Ngọ Môn Đại Nội & Nhà hát Sông Hương, Huế', lat: 16.4674, lng: 107.5781 },
  { province_code: 'CT', location_name: 'Cần Thơ', venue: 'Bến Ninh Kiều & Công viên Sông Hậu, Cần Thơ', lat: 10.0365, lng: 105.7879 },
  { province_code: 'VT', location_name: 'Bà Rịa - Vũng Tàu', venue: 'The Grand Ho Tram & Bãi Sau Thùy Vân, Vũng Tàu', lat: 10.3389, lng: 107.0928 },
];

function slugify(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
}

const STAR_ARTIST_NAMES = [
  'Sơn Tùng M-TP Acoustic Collective', 'Mỹ Tâm Live Orchestra', 'Đen Vâu & Những Người Bạn', 'Hà Anh Tuấn Chamber Live',
  'Mỹ Anh Future Soul', 'Hoàng Thùy Linh Folktronic', 'Tóc Tiên Neon Stage', 'Vũ. Indie Symphony',
  'Ngọt Band Reunion', 'Chillies Synth Band', 'Cá Hồi Hoang Archive', 'Da LAB Live Sound',
  'Noo Phước Thịnh Gala', 'Đông Nhi Electro Pop', 'Soobin Hoàng Sơn Showcase', 'Bích Phương Midnight Salon',
  'Suboi Hip-Hop Vanguard', 'Karik & Friends Arena', 'Binz Flyboys Collective', 'Wowy Street Symphony',
  'Tlinh Avant Garde', 'MCK Cypher Lab', 'Low G Lo-Fi Squad', 'HIEUTHUHAI Prime Night',
  'Mono Aurora Tour', 'Grey D Acoustic Room', 'Wren Evans Gen-Z Pop', 'Amee Pastel Theater',
  'Trúc Nhân Theatrical Pop', 'Phan Mạnh Quỳnh Soundtrack', 'Bùi Anh Tuấn Vocalist', 'Lê Hiếu Velvet Jazz',
  'Nguyên Hà Pinehill Voice', 'Thái Đinh Dalat Notes', 'Thịnh Suy Fingerstyle', 'Trang Nhạc Của Trang',
  'Vũ Cát Tường Stardom', 'Hòa Minzy Heritage Gala', 'Orange Soul Ensemble', 'Erik Dance Theatre',
  'Đức Phúc Ballad Hall', 'Min Pastel Synth', 'Suni Hạ Linh Stage', 'Phương Ly Moonlight',
  'Rhyder Rock Fusion', 'Quang Hùng MasterD', 'Dương Domic Live', 'Obito Saigon Beat',
  'Tăng Duy Tân Techno-Folk', 'K-ICM Orchestra Lab', 'Hoaprox Progressive EDM', 'Nimbia Bassline',
  'Masew Future Vinahouse', 'Get Looze Vinyl Club', 'Touliver SpaceSpeakers', 'SlimV Symphony Mix',
  'Onionn Modular Synth', '2pillz Cyber Pop', 'WOKEUP Future Trap', 'DuongK Dark Trap',
  'Bức Tường Rock Heritage', 'Microwave Hardcore Reunion', 'Ngũ Cung Progressive Metal', 'Quái Vật Tí Hon Acoustic',
  'Gác Mái Shoegaze', '7UPPERCUTS Skate Punk', 'The Flob Experimental', 'Monocycle Saigon Jazz',
  'Quyền Văn Minh Saxophone', 'Trần Mạnh Tuấn Ensemble', 'Bùi Công Duy Violin Gala', 'Đặng Thái Sơn Piano Hall',
  'Lưu Hồng Quang Chopin Night', 'Sun Symphony Orchestra', 'Saigon Philharmonic', 'Vietnam National Ballet',
  'Lune Production Ao Show', 'TEH DAR Bamboo Circus', 'Hồ Ngọc Hà Love Songs', 'Lệ Quyên Bolero Theater',
  'Quang Dũng Symphony', 'Hồng Nhung Bống Jazz', 'Thanh Lam Fire Orchestra', 'Trần Thu Hà Eclipse',
  'Tùng Dương Human Stage', 'Diva Mỹ Linh & Anh Em Band', 'Khánh Linh Nightingale', 'Tấn Minh Hanoi Autumn',
  'Trọng Tấn Classic Folk', 'Anh Thơ Heritage Stage', 'Đăng Dương Opera Night', 'Phạm Thu Hà Chamber',
  'OPlus Vocal Harmony', 'MTV Band Classics', 'The Cassette Post-Punk', 'Saigon Soul Revival',
  'Mademoiselle Acoustic', 'Nhạc Của Bố Indie', 'The Shepherds Synthwave', 'Linh Cáo Dream Folk',
];

const ATTENDEE_NAMES = [
  ['Minh Anh', 'Nguyễn'], ['Hoàng Nam', 'Trần'], ['Thảo Linh', 'Lê'], ['Đức Anh', 'Phạm'],
  ['Khánh Huyền', 'Vũ'], ['Tuấn Kiệt', 'Đặng'], ['Ngọc Mai', 'Bùi'], ['Quang Huy', 'Đỗ'],
  ['Phương Nhi', 'Hồ'], ['Gia Bảo', 'Ngô'], ['Thanh Hằng', 'Dương'], ['Việt Hoàng', 'Lý'],
  ['Bảo Trâm', 'Trịnh'], ['Trung Hiếu', 'Đào'], ['Hải Yến', 'Vương'], ['Nhật Minh', 'Phan'],
  ['Tường Vy', 'Tôn'], ['Quốc Đạt', 'Chu'], ['Thu Trang', 'Cao'], ['Thành Công', 'Lâm'],
  ['Diệu Linh', 'Mai'], ['Anh Tuấn', 'Hà'], ['Yến Nhi', 'Tạ'], ['Hồng Sơn', 'Kiều'],
];

async function main() {
  console.log('=== TicketFlow Full Supabase Production Deployment ===');
  const startTime = Date.now();

  // 1. Clean existing orphan objects in Supabase Storage
  await cleanBucket('event-images');
  await cleanBucket('event-docs');

  // 2. Prepare all 1,001 upload tasks
  const imageTasks = [];
  const docTasks = [];

  for (let i = 1; i <= 200; i++) {
    const num = String(i).padStart(3, '0');
    imageTasks.push({
      kind: 'BANNER',
      index: i,
      accountId: ((i - 1) % 5) + 2,
      eventId: i,
      localPath: path.join(GENERATED_DIR, `banner_${num}.svg`),
      storagePath: `catalog/events/${num}/banner.webp`,
      originalFilename: `banner_${num}.webp`,
    });
    imageTasks.push({
      kind: 'COVER',
      index: i,
      accountId: ((i - 1) % 5) + 2,
      eventId: i,
      localPath: path.join(GENERATED_DIR, `illustration_${num}.svg`),
      storagePath: `catalog/events/${num}/cover.webp`,
      originalFilename: `illustration_${num}.webp`,
    });
    imageTasks.push({
      kind: 'NEWS_COVER',
      index: i,
      accountId: ((i - 1) % 5) + 2,
      eventId: i,
      localPath: path.join(GENERATED_DIR, `news_${num}.svg`),
      storagePath: `catalog/news/${num}/cover.webp`,
      originalFilename: `news_${num}.webp`,
    });
    docTasks.push({
      kind: 'EVENT_DOCUMENT',
      index: i,
      accountId: ((i - 1) % 5) + 2,
      eventId: i,
      localPath: path.join(GENERATED_DIR, `document_${num}.pdf`),
      storagePath: `catalog/documents/document_${num}.pdf`,
      originalFilename: `document_${num}.pdf`,
    });
  }

  for (let i = 1; i <= 100; i++) {
    const num = String(i).padStart(3, '0');
    imageTasks.push({
      kind: 'STAR_AVATAR',
      index: i,
      accountId: 1,
      eventId: null,
      localPath: path.join(GENERATED_DIR, `stars/avatars/avatar_${num}.svg`),
      storagePath: `catalog/stars/avatars/avatar_${num}.webp`,
      originalFilename: `avatar_${num}.webp`,
    });
    imageTasks.push({
      kind: 'STAR_COVER',
      index: i,
      accountId: 1,
      eventId: null,
      localPath: path.join(GENERATED_DIR, `stars/wallpapers/wallpaper_${num}.svg`),
      storagePath: `catalog/stars/wallpapers/wallpaper_${num}.webp`,
      originalFilename: `wallpaper_${num}.webp`,
    });
  }

  docTasks.push({
    kind: 'PLATFORM_HANDBOOK',
    index: 0,
    accountId: 1,
    eventId: null,
    localPath: path.join(GENERATED_DIR, 'handbook.pdf'),
    storagePath: 'catalog/documents/handbook.pdf',
    originalFilename: 'handbook.pdf',
  });

  console.log(`[Storage] Converting & uploading ${imageTasks.length} WebP images and ${docTasks.length} PDF documents...`);

  const mediaRecords = [];
  const uploadedMap = new Map();

  let uploadedImgCount = 0;
  await runPool(imageTasks, 16, async (task) => {
    const rawSvg = fs
      .readFileSync(task.localPath, 'utf8')
      .replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g, '&amp;');
    const svgBuffer = Buffer.from(rawSvg, 'utf8');
    const { data: webpBuffer, info } = await sharp(svgBuffer)
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });

    await retryAsync(async () => {
      const { error } = await supabase.storage.from('event-images').upload(task.storagePath, webpBuffer, {
        contentType: 'image/webp',
        cacheControl: '31536000',
        upsert: true,
      });
      if (error) throw new Error(error.message);
    }, `upload ${task.storagePath}`);

    const publicUrl = getPublicStorageUrl('event-images', task.storagePath);
    uploadedMap.set(task.storagePath, { publicUrl, sizeBytes: info.size, width: info.width, height: info.height });
    mediaRecords.push({
      account_id: task.accountId,
      event_id: task.eventId,
      bucket: 'event-images',
      storage_path: task.storagePath,
      public_url: publicUrl,
      media_type: task.kind,
      original_filename: task.originalFilename,
      mime_type: 'image/webp',
      size_bytes: info.size,
      width: info.width,
      height: info.height,
    });
    uploadedImgCount++;
    if (uploadedImgCount % 200 === 0) {
      console.log(`[Storage] Uploaded ${uploadedImgCount}/${imageTasks.length} WebP images...`);
    }
  });

  let uploadedDocCount = 0;
  await runPool(docTasks, 12, async (task) => {
    const pdfBuffer = fs.readFileSync(task.localPath);
    await retryAsync(async () => {
      const { error } = await supabase.storage.from('event-docs').upload(task.storagePath, pdfBuffer, {
        contentType: 'application/pdf',
        cacheControl: '31536000',
        upsert: true,
      });
      if (error) throw new Error(error.message);
    }, `upload ${task.storagePath}`);

    const publicUrl = getPublicStorageUrl('event-docs', task.storagePath);
    uploadedMap.set(task.storagePath, { publicUrl, sizeBytes: pdfBuffer.length });
    mediaRecords.push({
      account_id: task.accountId,
      event_id: task.eventId,
      bucket: 'event-docs',
      storage_path: task.storagePath,
      public_url: publicUrl,
      media_type: task.kind,
      original_filename: task.originalFilename,
      mime_type: 'application/pdf',
      size_bytes: pdfBuffer.length,
      width: null,
      height: null,
    });
    uploadedDocCount++;
    if (uploadedDocCount % 100 === 0 || uploadedDocCount === docTasks.length) {
      console.log(`[Storage] Uploaded ${uploadedDocCount}/${docTasks.length} PDF documents...`);
    }
  });

  // 3. Parse source assets cleanly
  console.log('[Parse] Extracting metadata from generated SVGs, PDFs, and Star Catalog...');
  const starsCatalog = JSON.parse(fs.readFileSync(STARS_CATALOG_PATH, 'utf8'));

  const parsedEvents = [];
  for (let i = 1; i <= 200; i++) {
    const num = String(i).padStart(3, '0');
    const bannerNodes = parseSvgTextNodes(path.join(GENERATED_DIR, `banner_${num}.svg`));
    const illuAria = parseSvgAriaLabel(path.join(GENERATED_DIR, `illustration_${num}.svg`));
    const pdfStrings = parsePdfStrings(path.join(GENERATED_DIR, `document_${num}.pdf`));

    const badge = bannerNodes[0]?.text || 'LIVE EVENT';
    const largeTexts = bannerNodes.filter(
      (n) => n.fontSize >= 24 && !/TICKETFLOW|BOOK|GET|PASS|VIP|FROM|\$|€|£|¥|CHF|NOK/i.test(n.text)
    );
    const title = largeTexts[0]?.text || bannerNodes.find((n) => n.text.length > 4)?.text || `TicketFlow Gala #${num}`;
    const subNode = bannerNodes.find(
      (n) =>
        n.text !== title &&
        n.fontSize >= 15 &&
        n.fontSize <= 23 &&
        !n.text.includes('📍') &&
        !n.text.includes('|') &&
        !/BOOK|TICKETS|PASS|FROM/i.test(n.text)
    );
    const dateLoc = bannerNodes.find((n) => n.text.includes('📍') || n.text.includes('|') || /\b202[6-9]\b/.test(n.text))?.text || '';
    const priceToken = bannerNodes.find((n) => /[$€£¥₫]|NOK|CHF|SEK|CAD|AUD|SGD|AED|INR|JPY|KRW|THB|VND|MYR|A\$|C\$|S\$/i.test(n.text))?.text || '';

    const category = normalizeEventCategory(badge, title);
    const venueObj = VN_VENUES[(i - 1) % VN_VENUES.length];
    const basePriceVnd = extractVndPrice(priceToken, i);

    const isCompleted = i >= 181 && i <= 192;
    const isDraft = i >= 193;
    const status = isCompleted ? 'COMPLETED' : isDraft ? 'DRAFT' : i % 7 === 0 ? 'OPEN' : 'LIVE';

    const dayOffset = isCompleted ? -(i - 175) * 3 : (i % 150) + 5;
    const startDate = new Date(Date.now() + dayOffset * 86400000);
    startDate.setUTCHours(11 + (i % 4), 0, 0, 0);
    const endDate = new Date(startDate.getTime() + (3 + (i % 5)) * 3600000);

    const coverUrl = uploadedMap.get(`catalog/events/${num}/cover.webp`).publicUrl;
    const bannerUrl = uploadedMap.get(`catalog/events/${num}/banner.webp`).publicUrl;
    const pdfUrl = uploadedMap.get(`catalog/documents/document_${num}.pdf`).publicUrl;
    const pdfSize = uploadedMap.get(`catalog/documents/document_${num}.pdf`).sizeBytes;

    const orgIdx = ((i - 1) % 5) + 1; // Organizer 1..5
    const accountId = orgIdx + 1; // Account 2..6
    const userId = orgIdx + 1; // User 2..6

    const description = [
      subNode?.text || illuAria,
      dateLoc ? `Lịch diễn gốc & phiên bản: ${dateLoc}.` : '',
      `Tài liệu chính thức: ${pdfStrings[0] || title}.`,
    ]
      .filter(Boolean)
      .join(' — ');

    parsedEvents.push({
      id: i,
      short_id: `TF${String(2026000 + i)}`,
      account_id: accountId,
      organizer_id: orgIdx,
      user_id: userId,
      title,
      slug: `${slugify(title)}-${num}`,
      description,
      status,
      category,
      location: venueObj.venue,
      location_name: venueObj.location_name,
      province_code: venueObj.province_code,
      start_date: startDate.toISOString(),
      end_date: endDate.toISOString(),
      cover: coverUrl,
      banner: bannerUrl,
      base_price: basePriceVnd,
      pdf_url: pdfUrl,
      pdf_size: pdfSize,
      pdf_title: pdfStrings[0] || `${title} - Sơ đồ & Thông tin vé`,
      tags: Array.from(new Set([category, cleanText(badge).slice(0, 28), venueObj.province_code])),
      venue_lat: venueObj.lat,
      venue_lng: venueObj.lng,
      illu_aria: illuAria,
    });
  }

  const parsedNews = [];
  for (let i = 1; i <= 200; i++) {
    const num = String(i).padStart(3, '0');
    const nodes = parseSvgTextNodes(path.join(GENERATED_DIR, `news_${num}.svg`));
    const headlineNodes = nodes.filter(
      (n) => n.fontSize >= 26 && !/^TICKETFLOW/i.test(n.text) && !/^\d{2}:\d{2}$/.test(n.text) && !/^VS$/i.test(n.text)
    );
    const title = headlineNodes.map((n) => n.text).join(' ').trim() || nodes.find((n) => n.text.length > 10)?.text || `Bản tin TicketFlow #${num}`;
    const summaryNodes = nodes.filter(
      (n) => n.fontSize >= 16 && n.fontSize < 26 && !title.includes(n.text) && !/TICKETFLOW|READ|WATCH|MIN|AM|PM|CET|EST|PST/i.test(n.text)
    );
    const summary = summaryNodes.map((n) => n.text).join(' ').trim() || `Cập nhật chính thức từ Ban tổ chức TicketFlow cho sự kiện số #${num}.`;
    const badge = nodes[0]?.text || 'NEWS';
    const category = normalizeNewsCategory(badge, title);
    const linkedEvent = parsedEvents[i - 1];
    const coverUrl = uploadedMap.get(`catalog/news/${num}/cover.webp`).publicUrl;
    const handbookUrl = uploadedMap.get('catalog/documents/handbook.pdf').publicUrl;

    parsedNews.push({
      id: i,
      title,
      summary,
      content: `${summary}\n\nBài viết liên kết trực tiếp với sự kiện "${linkedEvent.title}" tại ${linkedEvent.location}. Quý khán giả có thể tải tài liệu đính kèm hoặc đặt vé chính thức ngay trên hệ thống TicketFlow.`,
      category,
      cover_image: coverUrl,
      event_id: linkedEvent.id,
      author_id: linkedEvent.user_id,
      author_name: `Ban Tổ Chức #${linkedEvent.organizer_id}`,
      views_count: 180 + ((i * 73) % 4500),
      is_pinned: i <= 5,
      blocks: [
        { id: `b_${num}_1`, type: 'paragraph', title: 'Tổng quan thông báo', content: summary, text: summary },
        { id: `b_${num}_2`, type: 'paragraph', title: 'Hướng dẫn tham dự', content: `Sự kiện "${linkedEvent.title}" mở cổng đón khách trước giờ diễn 90 phút. Khán giả vui lòng xuất trình mã QR vé hợp lệ tại cổng kiểm soát.`, text: `Sự kiện "${linkedEvent.title}" mở cổng đón khách trước giờ diễn 90 phút.` },
        { id: `b_${num}_3`, type: 'pdf', title: 'Cẩm nang khán giả chính thức', url: i % 4 === 0 ? handbookUrl : linkedEvent.pdf_url, media_url: i % 4 === 0 ? handbookUrl : linkedEvent.pdf_url, filename: i % 4 === 0 ? 'handbook.pdf' : `document_${num}.pdf` },
      ],
      pdf_attachments: [
        { title: linkedEvent.pdf_title, url: linkedEvent.pdf_url, filename: `document_${num}.pdf`, size_bytes: linkedEvent.pdf_size },
      ],
      created_at: new Date(Date.now() - (200 - i) * 3600000 * 6).toISOString(),
    });
  }

  // 4. Execute clean database purge & full production insertion in a single transaction
  console.log('[Database] Purging old demo data & ingesting full production dataset...');
  const client = await getClient();

  try {
    await client.query('BEGIN');

    await client.query(`
      TRUNCATE TABLE
        star_follows,
        stars,
        event_media_assets,
        event_favorites,
        notifications,
        announcements,
        reports,
        audit_logs,
        escrow_deficit_ledger,
        escrow_accounts,
        payouts,
        refund_requests,
        payment_transactions,
        attendees,
        order_items,
        orders,
        promo_codes,
        ticket_tiers,
        event_settings,
        news_posts,
        seat_reservations,
        events,
        organizers,
        account_users,
        users,
        accounts
      RESTART IDENTITY CASCADE;
    `);

    const passwordHash = await bcrypt.hash('Ticketflow@2026!', 10);

    // 4.1 Accounts (7)
    const accountsSeed = [
      [1, 'Ticketflow Platform Operations', 'ops@ticketflow.vn', 'ACC_OPS_001'],
      [2, 'Saigon Soundwave Entertainment', 'producer@soundwave.vn', 'ACC_ORG_002'],
      [3, 'VibeTech & Startup Media JSC', 'events@vibetech.vn', 'ACC_ORG_003'],
      [4, 'Highland Run & Wellness Events', 'ops@highlandrun.vn', 'ACC_ORG_004'],
      [5, 'Lumiere Cinema & Arts Collective', 'curator@lumiere.vn', 'ACC_ORG_005'],
      [6, 'Hanoi Symphony & Heritage Stage', 'stage@hanoisymphony.vn', 'ACC_ORG_006'],
      [7, 'Ticketflow Consumer Membership', 'members@ticketflow.vn', 'ACC_MEM_007'],
    ];

    for (const [id, name, email, shortId] of accountsSeed) {
      await client.query(
        `INSERT INTO accounts (id, name, email, currency_code, timezone, short_id, stripe_connect_setup_complete, is_suspended, account_verified_at)
         VALUES ($1, $2, $3, 'VND', 'Asia/Ho_Chi_Minh', $4, false, false, NOW())`,
        [id, name, email, shortId]
      );
    }

    // 4.2 Users (30) & Organizers (5) & Account_Users
    const orgDetails = [
      { id: 1, accountId: 2, firstName: 'Saigon Soundwave', lastName: 'Entertainment', email: 'producer@soundwave.vn', phone: '0908111222', website: 'https://soundwave.vn', desc: 'Đơn vị sản xuất đại nhạc hội, festival EDM và concert sân vận động hàng đầu phía Nam.', avatarStar: 10 },
      { id: 2, accountId: 3, firstName: 'VibeTech & Startup', lastName: 'Media JSC', email: 'events@vibetech.vn', phone: '0908222333', website: 'https://vibetech.vn', desc: 'Tổ chức hội nghị công nghệ, diễn đàn AI Summit, FinTech và triển lãm đổi mới sáng tạo.', avatarStar: 20 },
      { id: 3, accountId: 4, firstName: 'Highland Run', lastName: 'Wellness Events', email: 'ops@highlandrun.vn', phone: '0908333444', website: 'https://highlandrun.vn', desc: 'Ban tổ chức giải chạy marathon, trail địa hình Đà Lạt - Tây Nguyên và sự kiện thể thao quốc tế.', avatarStar: 30 },
      { id: 4, accountId: 5, firstName: 'Lumiere Cinema', lastName: 'Arts Collective', email: 'curator@lumiere.vn', phone: '0908444555', website: 'https://lumiere.vn', desc: 'Không gian điện ảnh độc lập, triển lãm nghệ thuật thị giác, thiết kế UX và workshop sáng tạo.', avatarStar: 40 },
      { id: 5, accountId: 6, firstName: 'Hanoi Symphony', lastName: 'Heritage Stage', email: 'stage@hanoisymphony.vn', phone: '0908555666', website: 'https://hanoisymphony.vn', desc: 'Nhà hát giao hưởng, nhạc kịch thính phòng và bảo tồn sân khấu di sản tại Thủ đô Hà Nội.', avatarStar: 50 },
    ];

    // User 1: Platform Admin
    await client.query(
      `INSERT INTO users (id, email, password, first_name, last_name, role, account_id, timezone, locale, email_verified_at, phone, avatar_url, description)
       VALUES (1, 'admin@ticketflow.vn', $1, 'Minh Khôi', 'Nguyễn', 'ADMIN', 1, 'Asia/Ho_Chi_Minh', 'vi', NOW(), '0901000001', $2, 'Giám đốc vận hành & Kiểm soát rủi ro sàn TicketFlow.')`,
      [passwordHash, uploadedMap.get('catalog/stars/avatars/avatar_100.webp').publicUrl]
    );
    await client.query(
      `INSERT INTO account_users (account_id, user_id, role, is_account_owner, status, last_login_at) VALUES (1, 1, 'ADMIN', true, 'ACTIVE', NOW())`
    );

    // Users 2..6: Organizers
    for (const org of orgDetails) {
      const userId = org.id + 1;
      const avatarUrl = uploadedMap.get(`catalog/stars/avatars/avatar_${String(org.avatarStar).padStart(3, '0')}.webp`).publicUrl;
      await client.query(
        `INSERT INTO users (id, email, password, first_name, last_name, role, account_id, timezone, locale, email_verified_at, phone, avatar_url, description)
         VALUES ($1, $2, $3, $4, $5, 'ORGANIZER', $6, 'Asia/Ho_Chi_Minh', 'vi', NOW(), $7, $8, $9)`,
        [userId, org.email, passwordHash, org.firstName, org.lastName, org.accountId, org.phone, avatarUrl, org.desc]
      );
      await client.query(
        `INSERT INTO account_users (account_id, user_id, role, is_account_owner, status, last_login_at) VALUES ($1, $2, 'ORGANIZER', true, 'ACTIVE', NOW())`,
        [org.accountId, userId]
      );
      await client.query(
        `INSERT INTO organizers (id, account_id, name, email, phone, website, description, currency, timezone, status, avatar_url)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 'VND', 'Asia/Ho_Chi_Minh', 'ACTIVE', $8)`,
        [org.id, org.accountId, `${org.firstName} ${org.lastName}`, org.email, org.phone, org.website, org.desc, avatarUrl]
      );
    }

    // Users 7..30: 24 Attendees
    const attendeesUsers = [];
    for (let idx = 0; idx < ATTENDEE_NAMES.length; idx++) {
      const userId = 7 + idx;
      const [firstName, lastName] = ATTENDEE_NAMES[idx];
      const email = `${slugify(firstName).replace(/-/g, '')}.${slugify(lastName).replace(/-/g, '')}${userId}@khachhang.vn`;
      const phone = `09${String(12000000 + userId * 713).slice(0, 8)}`;
      const avatarUrl = uploadedMap.get(`catalog/stars/avatars/avatar_${String((idx % 90) + 1).padStart(3, '0')}.webp`).publicUrl;

      await client.query(
        `INSERT INTO users (id, email, password, first_name, last_name, role, account_id, timezone, locale, email_verified_at, phone, avatar_url, description)
         VALUES ($1, $2, $3, $4, $5, 'ATTENDEE', 7, 'Asia/Ho_Chi_Minh', 'vi', NOW(), $6, $7, 'Thành viên đặt vé chính thức trên hệ thống TicketFlow.')`,
        [userId, email, passwordHash, firstName, lastName, phone, avatarUrl]
      );
      await client.query(
        `INSERT INTO account_users (account_id, user_id, role, is_account_owner, status) VALUES (7, $1, 'ATTENDEE', false, 'ACTIVE')`,
        [userId]
      );
      attendeesUsers.push({ id: userId, firstName, lastName, email, phone });
    }

    // 4.3 Insert 200 Events + 200 Event Settings + Ticket Tiers + Promo Codes
    const tierMapByEvent = new Map();
    const promoByEvent = new Map();

    for (const ev of parsedEvents) {
      const locDetails = {
        cover: ev.cover,
        banner: ev.banner,
        tags: ev.tags,
        venue_lat: ev.venue_lat,
        venue_lng: ev.venue_lng,
        pdf_attachments: [{ title: ev.pdf_title, url: ev.pdf_url, filename: `document_${String(ev.id).padStart(3, '0')}.pdf`, size_bytes: ev.pdf_size }],
        blog_blocks: [
          { type: 'paragraph', title: 'Giới thiệu sự kiện', text: ev.description },
          { type: 'paragraph', title: 'Trải nghiệm sân khấu & nghệ thuật', text: ev.illu_aria },
          { type: 'pdf', title: ev.pdf_title, url: ev.pdf_url, filename: `document_${String(ev.id).padStart(3, '0')}.pdf` },
        ],
      };

      const totalQty = 300 + (ev.id % 5) * 150;
      await client.query(
        `INSERT INTO events (
           id, short_id, account_id, organizer_id, user_id, title, slug, description,
           status, type, category, currency, timezone, location, location_details,
           start_date, end_date, ticket_quantity_available, province_code, location_name,
           tags, refund_policy, commission_rate, blog_content, pdf_attachments, cover, banner
         ) VALUES (
           $1, $2, $3, $4, $5, $6, $7, $8,
           $9, 'SINGLE', $10, 'VND', 'Asia/Ho_Chi_Minh', $11, $12::jsonb,
           $13, $14, $15, $16, $17,
           $18::text[], $19::jsonb, 5.00, $20::jsonb, $21::jsonb, $22, $23
         )`,
        [
          ev.id, ev.short_id, ev.account_id, ev.organizer_id, ev.user_id, ev.title, ev.slug, ev.description,
          ev.status, ev.category, ev.location, JSON.stringify(locDetails),
          ev.start_date, ev.end_date, totalQty, ev.province_code, ev.location_name,
          ev.tags,
          JSON.stringify({ allow_refund: true, max_days_after_order: 7, min_days_before_event: 3, refund_percentage: 100 }),
          JSON.stringify(locDetails.blog_blocks),
          JSON.stringify(locDetails.pdf_attachments),
          ev.cover, ev.banner,
        ]
      );

      await client.query(
        `INSERT INTO event_settings (
           event_id, pre_checkout_message, post_checkout_message, ticket_page_message,
           continue_button_text, support_email, require_attendee_details, order_timeout_in_minutes,
           price_display_mode, payment_providers
         ) VALUES (
           $1, 'Vui lòng kiểm tra thông tin vé và họ tên trước khi thanh toán.',
           'Cảm ơn bạn đã đặt vé thành công trên TicketFlow! Mã QR vé đã được cấp.',
           'Xuất trình mã QR điện tử tại quầy check-in trước giờ sự kiện 60 phút.',
           'Tiếp tục thanh toán', $2, true, 15, 'INCLUSIVE', '["VNPAY","MOMO","STRIPE"]'::jsonb
         )`,
        [ev.id, orgDetails[ev.organizer_id - 1].email]
      );

      // Ticket Tiers per event (3 tiers)
      const isFree = ev.base_price === 0;
      const tierSpecs = isFree
        ? [
            { title: 'Vé Cộng Đồng (Miễn Phí)', price: 0, type: 'FREE', qty: 300, sort: 1 },
            { title: 'Vé Ưu Tiên Check-in & Tài Liệu', price: 180000, type: 'PAID', qty: 100, sort: 2 },
          ]
        : [
            { title: 'Standard Admission', price: ev.base_price, type: 'PAID', qty: Math.round(totalQty * 0.55), sort: 1 },
            { title: 'Early Bird / Fan Zone', price: Math.round((ev.base_price * 0.8) / 10000) * 10000, type: 'PAID', qty: Math.round(totalQty * 0.25), sort: 2 },
            { title: 'VIP Lounge Pass', price: Math.round((ev.base_price * 2.2) / 10000) * 10000, type: 'PAID', qty: Math.round(totalQty * 0.2), sort: 3 },
          ];

      const insertedTiers = [];
      for (const spec of tierSpecs) {
        const tierRes = await client.query(
          `INSERT INTO ticket_tiers (
             event_id, title, description, price, type, initial_quantity, remaining_quantity,
             min_per_order, max_per_order, is_hidden, show_quantity_remaining, sort_order
           ) VALUES ($1, $2, $3, $4, $5, $6, $6, 1, 8, false, true, $7)
           RETURNING *`,
          [ev.id, spec.title, `Hạng vé ${spec.title} cho ${ev.title}`, spec.price, spec.type, spec.qty, spec.sort]
        );
        insertedTiers.push(tierRes.rows[0]);
      }
      tierMapByEvent.set(ev.id, insertedTiers);

      // Promo code per event
      const promoCode = `TF${String(ev.id).padStart(3, '0')}`;
      const discount = ev.id % 3 === 0 ? 15 : 10;
      const promoRes = await client.query(
        `INSERT INTO promo_codes (
           event_id, code, discount_type, discount, discount_applies_to,
           applicable_ticket_ids, max_allowed_usages, order_usage_count, attendee_usage_count, expiry_date
         ) VALUES ($1, $2, 'PERCENTAGE', $3, 'EACH_PRODUCT', '[]'::jsonb, 100, 0, 0, $4)
         RETURNING *`,
        [ev.id, promoCode, discount, ev.start_date]
      );
      promoByEvent.set(ev.id, promoRes.rows[0]);
    }

    // 4.4 Insert 100 Stars + Star Follows
    for (let i = 1; i <= 100; i++) {
      const num = String(i).padStart(3, '0');
      const avatarInfo = starsCatalog.avatars[i - 1] || {};
      const wallpaperInfo = starsCatalog.wallpapers[i - 1] || {};
      const isOrgProfile = i % 10 === 0;
      const orgIndex = isOrgProfile ? ((i / 10 - 1) % 5) : null;
      const linkedOrg = orgIndex !== null ? orgDetails[orgIndex] : null;

      const roleType = isOrgProfile ? 'ORGANIZER' : i % 4 === 0 ? 'BAND' : 'ARTIST';
      const displayName = linkedOrg ? `${linkedOrg.firstName} ${linkedOrg.lastName}` : (STAR_ARTIST_NAMES[i - 1] || avatarInfo.title);
      const slug = slugify(`${displayName}-${num}`);
      const avatarUrl = uploadedMap.get(`catalog/stars/avatars/avatar_${num}.webp`).publicUrl;
      const coverUrl = uploadedMap.get(`catalog/stars/wallpapers/wallpaper_${num}.webp`).publicUrl;

      const relatedEvents = [parsedEvents[(i * 2 - 2) % 200], parsedEvents[(i * 2 - 1) % 200], parsedEvents[(i * 7) % 200]].map((ev) => ({
        id: ev.id,
        title: ev.title,
        date: ev.start_date,
        status: ev.status,
        location: ev.location_name,
        cover: ev.cover,
        starting_price: ev.base_price,
      }));

      await client.query(
        `INSERT INTO stars (
           id, slug, name, role, role_type, verified, avatar, cover, genre, bio, location, quote,
           followers_count, highlights, gallery, top_tracks, stats, org_capacity, services, partners,
           contact_info, social_links, events, organizer_id
         ) VALUES (
           $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12,
           $13, $14::jsonb, $15::jsonb, $16::jsonb, $17::jsonb, $18::jsonb, $19::jsonb, $20::jsonb,
           $21::jsonb, $22::jsonb, $23::jsonb, $24
         )`,
        [
          i, slug, displayName,
          linkedOrg ? 'Đơn Vị Tổ Chức Uy Tín' : (roleType === 'BAND' ? 'Ban Nhạc / Nhóm Biểu Diễn' : 'Nghệ Sĩ / Producer'),
          roleType, i <= 65 || isOrgProfile, avatarUrl, coverUrl,
          avatarInfo.genre || 'Music & Live Arts',
          linkedOrg ? linkedOrg.desc : `${avatarInfo.description || 'Nghệ sĩ biểu diễn chuyên nghiệp'}. Phong cách sân khấu: ${wallpaperInfo.mood || 'Live Concert'}.`,
          linkedOrg ? 'TP. Hồ Chí Minh / Hà Nội' : VN_VENUES[i % VN_VENUES.length].location_name,
          isOrgProfile ? 'Kiến tạo trải nghiệm sự kiện đẳng cấp và an toàn.' : 'Âm nhạc kết nối hàng ngàn trái tim trên một sân khấu.',
          12000 + ((i * 1973) % 850000),
          JSON.stringify([wallpaperInfo.title || 'Live Tour 2026', avatarInfo.palette || 'Headliner Stage']),
          JSON.stringify([{ url: coverUrl, caption: wallpaperInfo.title || displayName }]),
          JSON.stringify([]),
          JSON.stringify({ shows_count: 15 + (i % 45), years_active: 3 + (i % 12) }),
          linkedOrg ? JSON.stringify({ max_capacity: '25,000+ khán giả', cities: 12 }) : null,
          JSON.stringify(linkedOrg ? ['Sản xuất sân khấu', 'Quản lý ticketing', 'Âm thanh ánh sáng'] : ['Live Show', 'Festival Headliner']),
          JSON.stringify(['TicketFlow Official', 'VNPay Partner']),
          linkedOrg ? JSON.stringify({ email: linkedOrg.email, hotline: linkedOrg.phone }) : null,
          JSON.stringify({ website: linkedOrg ? linkedOrg.website : `https://ticketflow.vn/stars/${slug}` }),
          JSON.stringify(relatedEvents),
          linkedOrg ? linkedOrg.id : null,
        ]
      );
    }

    // Star follows (60 realistic follows across attendees)
    for (let f = 1; f <= 60; f++) {
      const userObj = attendeesUsers[f % attendeesUsers.length];
      const starId = ((f * 3) % 100) + 1;
      await client.query(
        `INSERT INTO star_follows (star_id, follower_key, user_id)
         VALUES ($1, $2, $3)
         ON CONFLICT (star_id, follower_key) DO NOTHING`,
        [starId, `user_${userObj.id}`, userObj.id]
      );
    }

    // 4.5 Insert 200 News Posts
    for (const post of parsedNews) {
      await client.query(
        `INSERT INTO news_posts (
           id, title, summary, content, category, cover_image, event_id,
           author_id, author_name, views_count, is_pinned, blocks, pdf_attachments, author_role, created_at, updated_at
         ) VALUES (
           $1, $2, $3, $4, $5, $6, $7,
           $8, $9, $10, $11, $12::jsonb, $13::jsonb, 'ORGANIZER', $14, $14
         )`,
        [
          post.id, post.title, post.summary, post.content, post.category, post.cover_image, post.event_id,
          post.author_id, post.author_name, post.views_count, post.is_pinned,
          JSON.stringify(post.blocks), JSON.stringify(post.pdf_attachments), post.created_at,
        ]
      );
    }

    // 4.6 Insert 150 Realistic Orders, Order Items, Attendees, Payment Transactions, Refund Requests
    const escrowTracker = new Map(); // eventId -> { gross, refunded }
    for (const ev of parsedEvents) {
      escrowTracker.set(ev.id, { gross: 0, refunded: 0 });
    }

    let orderSeq = 1;
    let attendeeSeq = 1;
    for (let o = 1; o <= 150; o++) {
      const eventObj = parsedEvents[((o - 1) * 7) % 192]; // Active + completed events
      const tiers = tierMapByEvent.get(eventObj.id);
      const chosenTier = tiers.find((t) => Number(t.price) > 0) || tiers[0];
      const buyer = attendeesUsers[o % attendeesUsers.length];
      const qty = (o % 3) + 1;
      const unitPrice = Number(chosenTier.price);
      const subtotal = unitPrice * qty;

      const usePromo = o % 5 === 0 && unitPrice > 0;
      const promo = promoByEvent.get(eventObj.id);
      const discountAmount = usePromo ? Math.round(subtotal * (Number(promo.discount) / 100)) : 0;
      const totalGross = Math.max(0, subtotal - discountAmount);

      let orderStatus = 'COMPLETED';
      let paymentStatus = 'PAID';
      let paymentGateway = totalGross === 0 ? 'FREE' : (o % 3 === 0 ? 'MOMO' : o % 2 === 0 ? 'STRIPE' : 'VNPAY');
      let totalRefunded = 0;
      let refundStatus = 'NONE';
      let createdAt = new Date(Date.now() - (160 - o) * 3600000 * 4).toISOString();

      if (o >= 126 && o <= 135 && totalGross > 0) {
        orderStatus = 'REFUNDED';
        paymentStatus = 'REFUNDED';
        totalRefunded = totalGross;
        refundStatus = 'SUCCEEDED';
      } else if (o >= 136 && o <= 140 && totalGross > 0) {
        orderStatus = 'PARTIALLY_REFUNDED';
        paymentStatus = 'PARTIALLY_REFUNDED';
        totalRefunded = Math.round(totalGross * 0.5);
        refundStatus = 'SUCCEEDED';
      } else if (o >= 141 && o <= 145) {
        orderStatus = 'PENDING_PAYMENT';
        paymentStatus = 'AWAITING_PAYMENT';
      } else if (o >= 146) {
        orderStatus = 'CANCELLED';
        paymentStatus = 'CANCELLED';
      }

      const shortId = `ORD${String(260000 + o)}`;
      const publicId = `tf_ord_${String(o).padStart(5, '0')}`;
      const txnRef = `TXN_${paymentGateway}_${shortId}`;

      const orderRes = await client.query(
        `INSERT INTO orders (
           id, short_id, public_id, event_id, user_id, first_name, last_name, email,
           status, payment_status, payment_gateway, currency,
           subtotal, total_before_additions, discount_amount, total_tax, total_fee, total_gross, total_refunded,
           promo_code_id, promo_code, payment_transaction_id, refund_status,
           provider_txn_ref, vnp_bank_code, provider_ref_verified, verification_source, created_at, updated_at
         ) VALUES (
           $1, $2, $3, $4, $5, $6, $7, $8,
           $9, $10, $11, 'VND',
           $12, $12, $13, 0, 0, $14, $15,
           $16, $17, $18, $19,
           $20, $21, $22, $23, $24, $24
         ) RETURNING id`,
        [
          o, shortId, publicId, eventObj.id, buyer.id, buyer.firstName, buyer.lastName, buyer.email,
          orderStatus, paymentStatus, paymentGateway,
          subtotal, discountAmount, totalGross, totalRefunded,
          usePromo ? promo.id : null, usePromo ? promo.code : null, txnRef, refundStatus,
          txnRef, paymentGateway === 'VNPAY' ? 'NCB' : null,
          paymentStatus === 'PAID' || totalRefunded > 0,
          paymentStatus === 'PAID' ? 'AUTHENTICATED_GATEWAY_WEBHOOK' : 'ORDER_LIFECYCLE',
          createdAt,
        ]
      );

      await client.query(
        `INSERT INTO order_items (
           order_id, ticket_tier_id, item_name, quantity, price, price_before_discount,
           total_before_additions, total_tax, total_service_fee, total_gross, created_at
         ) VALUES ($1, $2, $3, $4, $5, $5, $6, 0, 0, $7, $8)`,
        [orderRes.rows[0].id, chosenTier.id, chosenTier.title, qty, unitPrice, subtotal, totalGross, createdAt]
      );

      if (orderStatus !== 'CANCELLED') {
        await client.query(
          `UPDATE ticket_tiers SET remaining_quantity = GREATEST(0, remaining_quantity - $1) WHERE id = $2`,
          [qty, chosenTier.id]
        );
        if (usePromo) {
          await client.query(
            `UPDATE promo_codes SET order_usage_count = order_usage_count + 1, attendee_usage_count = attendee_usage_count + $1 WHERE id = $2`,
            [qty, promo.id]
          );
        }
      }

      // Attendees & Barcodes
      for (let q = 0; q < qty; q++) {
        const aId = attendeeSeq++;
        const attStatus =
          orderStatus === 'CANCELLED' || orderStatus === 'REFUNDED'
            ? 'CANCELLED'
            : orderStatus === 'PENDING_PAYMENT'
              ? 'AWAITING_PAYMENT'
              : eventObj.status === 'COMPLETED' || aId % 3 === 0
                ? 'CHECKED_IN'
                : 'ACTIVE';
        const checkedInAt = attStatus === 'CHECKED_IN' ? createdAt : null;
        await client.query(
          `INSERT INTO attendees (
             id, short_id, public_id, order_id, ticket_tier_id, event_id,
             first_name, last_name, email, status, barcode, checked_in_at, checked_in_by, created_at
           ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
          [
            aId, `ATT${String(300000 + aId)}`, `tf_att_${String(aId).padStart(5, '0')}`,
            o, chosenTier.id, eventObj.id,
            buyer.firstName, buyer.lastName, buyer.email, attStatus,
            `TF-${String(eventObj.id).padStart(3, '0')}-${String(aId).padStart(5, '0')}`,
            checkedInAt, checkedInAt ? eventObj.user_id : null, createdAt,
          ]
        );
      }

      // Payment transaction for processed orders
      if (paymentStatus !== 'CANCELLED' && paymentStatus !== 'AWAITING_PAYMENT') {
        await client.query(
          `INSERT INTO payment_transactions (
             order_id, transaction_reference, provider, provider_txn_ref, amount, currency,
             status, bank_code, signature_verified, verification_source, raw_payload, created_at
           ) VALUES ($1, $2, $3, $4, $5, 'VND', 'SUCCEEDED', $6, true, 'AUTHENTICATED_GATEWAY_WEBHOOK', $7::jsonb, $8)`,
          [
            o, txnRef, paymentGateway, txnRef, totalGross,
            paymentGateway === 'VNPAY' ? 'NCB' : null,
            JSON.stringify({ order_short_id: shortId, amount: totalGross, currency: 'VND' }),
            createdAt,
          ]
        );
      }

      // Track mathematically exact escrow sums
      if (paymentStatus === 'PAID' || paymentStatus === 'REFUNDED' || paymentStatus === 'PARTIALLY_REFUNDED') {
        const entry = escrowTracker.get(eventObj.id);
        entry.gross += totalGross;
        entry.refunded += totalRefunded;
      }

      // Refund Requests for refunded orders
      if (totalRefunded > 0) {
        await client.query(
          `INSERT INTO refund_requests (
             order_id, idempotency_key, provider, amount, status,
             provider_request_id, provider_response_code, reason, verified_by_querydr, transaction_type, created_at
           ) VALUES ($1, $2, $3, $4, 'SUCCEEDED', $5, '00', 'Khách hàng yêu cầu hoàn vé hợp lệ theo chính sách sự kiện.', true, '02', $6)`,
          [o, `REF_KEY_${o}`, paymentGateway, totalRefunded, `REF_${shortId}`, createdAt]
        );
      }

      orderSeq++;
    }

    // 4.7 Populate 200 Mathematically Balanced Escrow Accounts & 10 Payouts
    let payoutIdSeq = 1;
    for (const ev of parsedEvents) {
      const { gross, refunded } = escrowTracker.get(ev.id);
      const netGross = Math.max(0, gross - refunded);
      const commission = Math.round(netGross * 0.05);
      let balance = Math.max(0, netGross - commission);
      let payoutStatus = 'HOLDING';

      // Create realistic payouts for completed events with positive balance
      if (ev.status === 'COMPLETED' && balance >= 500000 && payoutIdSeq <= 10) {
        const payoutStatusRow = payoutIdSeq <= 7 ? 'COMPLETED' : 'PENDING';
        if (payoutStatusRow === 'COMPLETED') {
          payoutStatus = 'RELEASED';
        } else {
          payoutStatus = 'REQUESTED';
        }
        await client.query(
          `INSERT INTO payouts (
             id, account_id, event_id, requested_amount, commission_rate, commission_amount, net_amount,
             bank_name, bank_account_number, bank_account_name, status, processed_at, reference_number, notes
           ) VALUES (
             $1, $2, $3, $4, 5.00, $5, $6,
             'Vietcombank', '0071001234567', $7, $8, $9, $10, 'Thanh toán doanh thu sự kiện định kỳ'
           )`,
          [
            payoutIdSeq, ev.account_id, ev.id, netGross, commission, balance,
            orgDetails[ev.organizer_id - 1].firstName, payoutStatusRow,
            payoutStatusRow === 'COMPLETED' ? new Date().toISOString() : null,
            `PO-${String(2026000 + payoutIdSeq)}`,
          ]
        );
        if (payoutStatusRow === 'COMPLETED') {
          balance = 0;
        }
        payoutIdSeq++;
      }

      await client.query(
        `INSERT INTO escrow_accounts (
           event_id, gross_revenue, refunded_amount, current_balance, commission_held, payout_status
         ) VALUES ($1, $2, $3, $4, $5, $6)`,
        [ev.id, gross, refunded, balance, commission, payoutStatus]
      );
    }

    // 4.8 Insert all 1,001 Event Media Assets
    for (const asset of mediaRecords) {
      await client.query(
        `INSERT INTO event_media_assets (
           account_id, event_id, bucket, storage_path, public_url, media_type,
           original_filename, mime_type, size_bytes, width, height
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          asset.account_id, asset.event_id, asset.bucket, asset.storage_path, asset.public_url,
          asset.media_type, asset.original_filename, asset.mime_type, asset.size_bytes, asset.width, asset.height,
        ]
      );
    }

    // 4.9 Favorites, Notifications, Announcements, Reports, Audit Logs
    for (let f = 1; f <= 48; f++) {
      const buyer = attendeesUsers[f % attendeesUsers.length];
      const eventId = ((f * 4) % 180) + 1;
      await client.query(
        `INSERT INTO event_favorites (user_id, event_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
        [buyer.id, eventId]
      );
    }

    const notifTitles = [
      'Vé điện tử của bạn đã sẵn sàng',
      'Sự kiện bạn theo dõi vừa mở bán hạng vé VIP mới',
      'Xác nhận check-in thành công tại cổng sự kiện',
      'Ưu đãi đặc biệt dành riêng cho thành viên TicketFlow',
    ];
    for (let n = 1; n <= 24; n++) {
      const buyer = attendeesUsers[n % attendeesUsers.length];
      const ev = parsedEvents[n * 5];
      await client.query(
        `INSERT INTO notifications (user_id, event_id, type, title, message, is_read)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          buyer.id, ev.id, n % 2 === 0 ? 'TICKET_CONFIRMED' : 'RESTOCK',
          notifTitles[n % notifTitles.length],
          `Cập nhật từ sự kiện "${ev.title}" tại ${ev.location_name}.`,
          n <= 8,
        ]
      );
    }

    const announcementsSeed = [
      ['Ra mắt kho 200+ sự kiện & đại nhạc hội mùa 2026-2027', 'Hệ thống TicketFlow đã cập nhật toàn bộ lịch trình âm nhạc, hội nghị công nghệ, thể thao và điện ảnh chính thức trên toàn quốc.', 'SYSTEM', 'ALL'],
      ['Nâng cấp hạ tầng CDN hình ảnh WebP & tài liệu PDF', 'Tất cả sơ đồ khán phòng, lịch trình sự kiện và hồ sơ nghệ sĩ đã được tối ưu hóa tải nhanh qua mạng phân phối toàn cầu.', 'FEATURE', 'ALL'],
      ['Quy trình đối soát Escrow & Giải ngân minh bạch T+3', 'Ban tổ chức có thể theo dõi doanh thu ròng, phí sàn 5% và gửi yêu cầu rút tiền trực tiếp trên Bảng điều khiển.', 'FINANCE', 'ORGANIZER'],
      ['Hướng dẫn sử dụng mã QR & bảo mật chuyển nhượng vé', 'Mỗi mã QR được ký điện tử duy nhất và hỗ trợ đổi chủ vé hợp lệ ngay trong trang Vé của tôi.', 'GUIDE', 'ATTENDEE'],
    ];
    for (const [title, message, type, targetRole] of announcementsSeed) {
      await client.query(
        `INSERT INTO announcements (title, message, type, target_role, recipients_count, created_by)
         VALUES ($1, $2, $3, $4, 30, 1)`,
        [title, message, type, targetRole]
      );
    }

    const reportsSeed = [
      [attendeesUsers[0].id, 'EVENT', String(parsedEvents[11].id), parsedEvents[11].title, 'MISLEADING', 'Khán giả cần xác nhận lại khung giờ mở cổng đón khách thực tế.', 'PENDING', null],
      [attendeesUsers[3].id, 'EVENT', String(parsedEvents[24].id), parsedEvents[24].title, 'TECHNICAL', 'Tệp sơ đồ khu vực chỗ ngồi tải hơi chậm trên trình duyệt di động.', 'RESOLVED', 'Đã tối ưu dung lượng sơ đồ và thông báo ban tổ chức.'],
      [2, 'ATTENDEE', String(attendeesUsers[9].id), `${attendeesUsers[9].firstName} ${attendeesUsers[9].lastName}`, 'POLICY_VIOLATION', 'Kiểm tra xác minh giao dịch đặt nhiều vé VIP liên tiếp.', 'INVESTIGATING', 'Đang đối soát giao dịch hợp lệ qua cổng thanh toán.'],
      [attendeesUsers[5].id, 'SYSTEM', 'checkout', 'Cổng thanh toán VNPay Sandbox', 'TECHNICAL', 'Phản hồi tốc độ xác nhận đơn hàng giờ cao điểm.', 'DISMISSED', 'Hệ thống ghi nhận độ trễ nằm trong ngưỡng <500ms.'],
    ];
    for (let rIdx = 0; rIdx < reportsSeed.length; rIdx++) {
      const [repId, targetType, targetId, targetTitle, reason, desc, st, notes] = reportsSeed[rIdx];
      await client.query(
        `INSERT INTO reports (
           reporter_id, reporter_name, reporter_email, reporter_role,
           target_type, target_id, target_title, reason, description, status, admin_notes, resolved_by, resolved_at
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
        [
          repId,
          repId === 2 ? 'Saigon Soundwave Entertainment' : `${attendeesUsers[0].firstName} ${attendeesUsers[0].lastName}`,
          repId === 2 ? 'producer@soundwave.vn' : attendeesUsers[0].email,
          repId === 2 ? 'ORGANIZER' : 'ATTENDEE',
          targetType, targetId, targetTitle, reason, desc, st, notes,
          st === 'RESOLVED' || st === 'DISMISSED' ? 1 : null,
          st === 'RESOLVED' || st === 'DISMISSED' ? new Date().toISOString() : null,
        ]
      );
    }

    const auditSeed = [
      [1, 'admin@ticketflow.vn', 'ADMIN', 'SYSTEM_DEPLOY', 'DATABASE', 'supabase-kmciluchcfajlawrwbgs', { action: 'FULL_PRODUCTION_INGEST', events: 200, news: 200, stars: 100, media_assets: mediaRecords.length }],
      [1, 'admin@ticketflow.vn', 'ADMIN', 'APPROVE_EVENT', 'EVENT', '1', { status: 'LIVE' }],
      [1, 'admin@ticketflow.vn', 'ADMIN', 'APPROVE_PAYOUT', 'PAYOUT', '1', { status: 'COMPLETED' }],
      [2, 'producer@soundwave.vn', 'ORGANIZER', 'PUBLISH_EVENT', 'EVENT', '1', { tiers: 3 }],
      [3, 'events@vibetech.vn', 'ORGANIZER', 'PUBLISH_NEWS', 'NEWS_POST', '2', { linked_event_id: 2 }],
    ];
    for (const [actorId, actorEmail, actorRole, action, targetType, targetId, newVal] of auditSeed) {
      await client.query(
        `INSERT INTO audit_logs (actor_id, actor_email, actor_role, action, target_type, target_id, new_values, ip_address)
         VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, '127.0.0.1')`,
        [actorId, actorEmail, actorRole, action, targetType, targetId, JSON.stringify(newVal)]
      );
    }

    // 4.10 Synchronize ALL PostgreSQL serial sequences
    const seqTables = [
      'accounts', 'users', 'account_users', 'organizers', 'events', 'event_settings',
      'ticket_tiers', 'promo_codes', 'orders', 'order_items', 'attendees',
      'payment_transactions', 'refund_requests', 'payouts', 'news_posts',
      'stars', 'star_follows', 'event_media_assets', 'event_favorites',
      'notifications', 'announcements', 'reports', 'audit_logs',
    ];
    for (const tbl of seqTables) {
      await client.query(
        `SELECT setval(pg_get_serial_sequence($1, 'id'), COALESCE((SELECT MAX(id) FROM ${tbl}), 1), true)`,
        [tbl]
      );
    }

    await client.query('COMMIT');

    const elapsedSec = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`\n[SUCCESS] Full production Supabase deployment completed in ${elapsedSec}s!`);
    console.log(`  - Uploaded Media Assets: ${mediaRecords.length} (${imageTasks.length} WebP + ${docTasks.length} PDF)`);
    console.log(`  - Accounts: ${accountsSeed.length} | Organizers: ${orgDetails.length} | Users: 30`);
    console.log(`  - Events: ${parsedEvents.length} | News Posts: ${parsedNews.length} | Stars: 100 | Follows: 60`);
    console.log(`  - Orders: 150 | Attendees: ${attendeeSeq - 1} | Escrow Accounts: 200`);
    console.log('\n[Production Accounts Ready] Default password: Ticketflow@2026!');
    console.log('  - Super Admin: admin@ticketflow.vn');
    console.log('  - Organizers : producer@soundwave.vn, events@vibetech.vn, ops@highlandrun.vn, curator@lumiere.vn, stage@hanoisymphony.vn');
    console.log(`  - Sample Buyer: ${attendeesUsers[0].email}`);
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('[DEPLOY FAILED] Rolled back DB transaction:', err);
    process.exitCode = 1;
  } finally {
    client.release();
    await closePool();
  }
}

main();
