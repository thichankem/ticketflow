const STORAGE_PREFIX = 'tf_swr_v1:';
const memoryCache = new Map();
const inflightRequests = new Map();

const canUseSessionStorage = () => {
  try {
    return typeof window !== 'undefined' && typeof window.sessionStorage !== 'undefined';
  } catch {
    return false;
  }
};

export function getSwrEntry(key, maxAgeMs = 300000) {
  const now = Date.now();
  const mem = memoryCache.get(key);
  if (mem) {
    if (now - mem.fetchedAt <= maxAgeMs) return mem;
    memoryCache.delete(key);
  }
  if (!canUseSessionStorage()) return null;
  try {
    const raw = window.sessionStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.fetchedAt !== 'number' || now - parsed.fetchedAt > maxAgeMs) {
      window.sessionStorage.removeItem(`${STORAGE_PREFIX}${key}`);
      return null;
    }
    memoryCache.set(key, parsed);
    return parsed;
  } catch {
    return null;
  }
}

export function setSwrEntry(key, data) {
  const entry = { data, fetchedAt: Date.now() };
  memoryCache.set(key, entry);
  if (canUseSessionStorage()) {
    try {
      window.sessionStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(entry));
    } catch {
      // Ignore quota exceeded errors cleanly
    }
  }
  return entry;
}

export function invalidateSwrPrefix(prefix = '') {
  for (const k of Array.from(memoryCache.keys())) {
    if (!prefix || k.startsWith(prefix)) memoryCache.delete(k);
  }
  if (canUseSessionStorage()) {
    try {
      const fullPrefix = `${STORAGE_PREFIX}${prefix}`;
      for (let i = window.sessionStorage.length - 1; i >= 0; i -= 1) {
        const k = window.sessionStorage.key(i);
        if (k && k.startsWith(fullPrefix)) {
          window.sessionStorage.removeItem(k);
        }
      }
    } catch {}
  }
}

export async function fetchWithSWR(key, fetcher, { ttlMs = 30000, force = false } = {}) {
  if (!force) {
    const fresh = getSwrEntry(key, ttlMs);
    if (fresh) return fresh.data;
  }

  if (inflightRequests.has(key)) {
    return inflightRequests.get(key);
  }

  const promise = (async () => {
    try {
      const data = await fetcher();
      setSwrEntry(key, data);
      return data;
    } finally {
      inflightRequests.delete(key);
    }
  })();

  inflightRequests.set(key, promise);
  return promise;
}

export function prefetchSWR(key, fetcher, { ttlMs = 30000 } = {}) {
  const fresh = getSwrEntry(key, ttlMs);
  if (fresh || inflightRequests.has(key)) return;
  fetchWithSWR(key, fetcher, { ttlMs }).catch(() => {});
}

export const STARS_CATALOG_CACHE_KEY = 'stars:list:ALL';

export function buildStarDetailCacheKey(idOrSlug) {
  return `stars:detail:${String(idOrSlug || '').trim().toLowerCase()}`;
}

export function buildStarRelatedCacheKey(idOrSlug, limit = 6) {
  return `stars:related:${String(idOrSlug || '').trim().toLowerCase()}:${limit}`;
}

export function prefetchStarsCatalog(apiClient) {
  prefetchSWR(STARS_CATALOG_CACHE_KEY, () => apiClient.get('/stars?limit=100'), { ttlMs: 30000 });
}

export function prefetchStarDetailRoute(apiClient, idOrSlug) {
  if (!idOrSlug) return;
  const encoded = encodeURIComponent(String(idOrSlug).trim());
  const detailKey = buildStarDetailCacheKey(idOrSlug);
  const relatedKey = buildStarRelatedCacheKey(idOrSlug, 6);
  prefetchSWR(detailKey, () => apiClient.get(`/stars/${encoded}`, { priority: 'low' }), { ttlMs: 30000 });
  prefetchSWR(relatedKey, () => apiClient.get(`/stars/${encoded}/related?limit=6`, { priority: 'low' }), { ttlMs: 60000 });
}
