/**
 * Location & Distance Utilities for Vietnam Provinces & Cities
 * Integrates with /api/location/* with reliable client-side distance matrix & lookup fallback.
 */

export const VIETNAM_PROVINCES = [
  { name: 'Hà Nội', code: 'HN', lat: 21.0285, lng: 105.8542, aliases: ['hanoi', 'ha noi', 'hn'] },
  { name: 'TP. Hồ Chí Minh', code: 'HCM', lat: 10.8231, lng: 106.6297, aliases: ['tp hcm', 'hcm', 'ho chi minh', 'saigon', 'sai gon'] },
  { name: 'Đà Nẵng', code: 'DN', lat: 16.0544, lng: 108.2022, aliases: ['da nang', 'danang', 'dn'] },
  { name: 'Hải Phòng', code: 'HP', lat: 20.8449, lng: 106.6881, aliases: ['hai phong', 'haiphong', 'hp'] },
  { name: 'Cần Thơ', code: 'CT', lat: 10.0452, lng: 105.7469, aliases: ['can tho', 'cantho', 'ct'] },
  { name: 'Khánh Hòa', code: 'KH', lat: 12.2388, lng: 109.1967, aliases: ['khanh hoa', 'nha trang', 'nhatrang'] },
  { name: 'Lâm Đồng', code: 'LD', lat: 11.9404, lng: 108.4583, aliases: ['lam dong', 'da lat', 'dalat'] },
  { name: 'Quảng Ninh', code: 'QN', lat: 20.9505, lng: 107.0734, aliases: ['quang ninh', 'ha long', 'halong'] },
  { name: 'Thừa Thiên Huế', code: 'HUE', lat: 16.4637, lng: 107.5909, aliases: ['hue', 'thua thien hue', 'tth'] },
  { name: 'Bà Rịa - Vũng Tàu', code: 'VT', lat: 10.3460, lng: 107.0843, aliases: ['vung tau', 'vungtau', 'ba ria'] },
  { name: 'Bình Dương', code: 'BD', lat: 10.9805, lng: 106.6519, aliases: ['binh duong', 'thu dau mot'] },
  { name: 'Đồng Nai', code: 'DNA', lat: 10.9574, lng: 106.8427, aliases: ['dong nai', 'bien hoa', 'dnai'] },
  { name: 'Kiên Giang', code: 'KG', lat: 10.0125, lng: 105.0809, aliases: ['kien giang', 'phu quoc', 'rach gia'] },
  { name: 'Quảng Nam', code: 'QNA', lat: 15.5684, lng: 108.4755, aliases: ['quang nam', 'hoi an', 'tam ky'] },
  { name: 'Bình Định', code: 'BDI', lat: 13.7820, lng: 109.2197, aliases: ['binh dinh', 'quy nhon'] },
  { name: 'Nghệ An', code: 'NA', lat: 18.6738, lng: 105.6813, aliases: ['nghe an', 'vinh'] },
  { name: 'Thanh Hóa', code: 'TH', lat: 19.8067, lng: 105.7852, aliases: ['thanh hoa', 'sam son'] },
  { name: 'Bắc Ninh', code: 'BN', lat: 21.1861, lng: 106.0763, aliases: ['bac ninh'] },
  { name: 'Hải Dương', code: 'HD', lat: 20.9373, lng: 106.3150, aliases: ['hai duong'] },
  { name: 'Nam Định', code: 'ND', lat: 20.4344, lng: 106.1773, aliases: ['nam dinh'] },
  { name: 'Thái Nguyên', code: 'TN', lat: 21.5942, lng: 105.8482, aliases: ['thai nguyen', 'tng'] },
  { name: 'Đắk Lắk', code: 'DL', lat: 12.6667, lng: 108.0383, aliases: ['dak lak', 'buon ma thuot'] },
  { name: 'An Giang', code: 'AG', lat: 10.3759, lng: 105.4185, aliases: ['an giang', 'long xuyen'] },
  { name: 'Lào Cai', code: 'LC', lat: 22.3364, lng: 103.8438, aliases: ['lao cai', 'sa pa', 'sapa'] },
  { name: 'Tây Ninh', code: 'TNI', lat: 11.3100, lng: 106.0983, aliases: ['tay ninh'] },
  { name: 'Tiền Giang', code: 'TG', lat: 10.3592, lng: 106.3639, aliases: ['tien giang', 'my tho'] },
  { name: 'Bến Tre', code: 'BT', lat: 10.2415, lng: 106.3759, aliases: ['ben tre'] },
  { name: 'Bình Thuận', code: 'BTH', lat: 10.9333, lng: 108.1000, aliases: ['binh thuan', 'phan thiet'] },
  { name: 'Gia Lai', code: 'GL', lat: 13.9833, lng: 108.0000, aliases: ['gia lai', 'pleiku'] },
  { name: 'Quảng Bình', code: 'QB', lat: 17.4687, lng: 106.6236, aliases: ['quang binh', 'dong hoi'] },
  { name: 'Vĩnh Phúc', code: 'VP', lat: 21.3089, lng: 105.6049, aliases: ['vinh phuc', 'vinh yen'] },
  { name: 'Thái Bình', code: 'TB', lat: 20.4464, lng: 106.3366, aliases: ['thai binh'] },
  { name: 'Hưng Yên', code: 'HY', lat: 20.6464, lng: 106.0511, aliases: ['hung yen'] },
  { name: 'Cà Mau', code: 'CM', lat: 9.1769, lng: 105.1524, aliases: ['ca mau'] },
];

/**
 * Remove Vietnamese accents and convert to lower case for fuzzy matching.
 */
export function normalizeText(str) {
  if (!str) return '';
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .trim();
}

export function matchesSearchTokens(query, fields = []) {
  const rawQuery = String(query || '').trim().toLowerCase();
  if (!rawQuery) return true;
  const rawCombined = fields.map((f) => f || '').join(' ').toLowerCase();
  if (rawCombined.includes(rawQuery)) return true;

  const normQuery = normalizeText(rawQuery);
  const normCombined = normalizeText(rawCombined);
  if (normCombined.includes(normQuery)) return true;

  const tokens = normQuery.split(/\s+/).filter(Boolean);
  return tokens.every((token) => normCombined.includes(token));
}

/**
 * Computes merged [start, end) character ranges in the original text that match
 * the search query (supports Vietnamese accent-insensitive and multi-token matching).
 */
export function getHighlightRanges(text, query) {
  const str = String(text ?? '');
  const rawQuery = String(query ?? '').trim();
  if (!str || !rawQuery) return [];

  const normChars = [];
  const origIndices = [];
  for (let i = 0; i < str.length; i += 1) {
    const decomposed = str[i]
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd');
    for (let j = 0; j < decomposed.length; j += 1) {
      normChars.push(decomposed[j]);
      origIndices.push(i);
    }
  }

  const normText = normChars.join('');
  const normQuery = normalizeText(rawQuery);
  if (!normQuery) return [];

  const tokens = Array.from(new Set(normQuery.split(/\s+/).filter((t) => t.length >= 1))).sort((a, b) => b.length - a.length);
  const ranges = [];

  for (const token of tokens) {
    let from = 0;
    while (from <= normText.length - token.length) {
      const idx = normText.indexOf(token, from);
      if (idx === -1) break;
      const startOrig = origIndices[idx];
      const endOrig = origIndices[idx + token.length - 1] + 1;
      ranges.push([startOrig, endOrig]);
      from = idx + token.length;
    }
  }

  if (ranges.length === 0) return [];
  ranges.sort((a, b) => a[0] - b[0] || a[1] - b[1]);

  const merged = [ranges[0]];
  for (let i = 1; i < ranges.length; i += 1) {
    const prev = merged[merged.length - 1];
    const curr = ranges[i];
    if (curr[0] <= prev[1]) {
      prev[1] = Math.max(prev[1], curr[1]);
    } else {
      merged.push(curr);
    }
  }
  return merged;
}

const EXTRA_CODE_MAP = {
  tth: 'HUE',
  dnai: 'DNA',
  tng: 'TN',
};

function findProvinceInSegment(normSeg) {
  if (!normSeg) return null;
  const codeAlias = EXTRA_CODE_MAP[normSeg];
  if (codeAlias) {
    return VIETNAM_PROVINCES.find((p) => p.code === codeAlias) || null;
  }
  for (const prov of VIETNAM_PROVINCES) {
    if (normalizeText(prov.code) === normSeg) return prov;
  }
  for (const prov of VIETNAM_PROVINCES) {
    const provNorm = normalizeText(prov.name);
    if (normSeg.includes(provNorm)) return prov;
    for (const alias of prov.aliases) {
      if (alias.length <= 3 ? normSeg === alias : normSeg.includes(alias)) return prov;
    }
  }
  return null;
}

/**
 * Identify province from an arbitrary text/address string.
 * Prioritizes exact code match and trailing comma-separated city segment (e.g. "..., TP. Vũng Tàu").
 */
export function matchProvince(locationText) {
  if (!locationText) return null;
  const str = String(locationText).trim();
  const normalized = normalizeText(str);
  if (!normalized) return null;

  // 1. Exact code match (e.g. 'HCM', 'TTH', 'DNAI')
  const exactCode = findProvinceInSegment(normalized);
  if (str.length <= 6 && exactCode) return exactCode;

  // 2. Trailing comma-separated segment (province is usually at the end of full address)
  const parts = str.split(',').map((s) => normalizeText(s)).filter(Boolean);
  for (let i = parts.length - 1; i >= 0; i -= 1) {
    const found = findProvinceInSegment(parts[i]);
    if (found) return found;
  }

  return findProvinceInSegment(normalized);
}

/**
 * Resolve canonical province object for an event (prefers province_code & province).
 */
export function resolveEventProvince(event) {
  if (!event) return null;
  return (
    matchProvince(event.province_code) ||
    matchProvince(event.province) ||
    matchProvince(event.location)
  );
}

/**
 * Clean city/province label for card badges & list summaries.
 */
export function eventProvinceLabel(event) {
  const prov = resolveEventProvince(event);
  if (prov) return prov.name;
  if (event?.province) return event.province;
  if (event?.location) {
    const parts = String(event.location).split(',').map((s) => s.trim()).filter(Boolean);
    return parts[parts.length - 1] || event.location;
  }
  return 'Toàn quốc';
}

/**
 * Check whether an event belongs to a chosen province filter ('ALL' matches everything).
 */
export function matchesEventProvince(event, provinceFilter) {
  const raw = String(provinceFilter || '').trim();
  if (!raw || raw.toUpperCase() === 'ALL') return true;
  const targetProv = matchProvince(raw);
  const eventProv = resolveEventProvince(event);
  if (targetProv && eventProv) {
    return targetProv.code === eventProv.code;
  }
  if (eventProv && normalizeText(eventProv.name) === normalizeText(raw)) return true;
  return false;
}

/**
 * Compute Haversine distance in kilometers between two geo-coordinates.
 */
function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

/**
 * Compute distance between two province names or address strings.
 */
export function getDistanceInfo(userProvinceName, eventLocation) {
  if (!userProvinceName || !eventLocation) {
    return null;
  }

  const userProv = matchProvince(userProvinceName) || VIETNAM_PROVINCES.find(p => p.name === userProvinceName);
  const eventProv = matchProvince(eventLocation);

  if (!userProv || !eventProv) {
    return null;
  }

  if (userProv.code === eventProv.code) {
    return {
      distanceKm: 0,
      isSameProvince: true,
      label: 'Cùng tỉnh/thành',
      sublabel: userProv.name,
    };
  }

  const dist = haversine(userProv.lat, userProv.lng, eventProv.lat, eventProv.lng);
  return {
    distanceKm: dist,
    isSameProvince: false,
    label: `Cách bạn ~${dist.toLocaleString('vi-VN')} km`,
    sublabel: `${eventProv.name}`,
  };
}
