/**
 * Stars & Artists Service
 * File: backend/src/services/stars.service.js
 *
 * PostgreSQL-backed service managing Verified Artists, Bands, Showcase Events,
 * and Production Organizers stored in `public.stars` & `public.star_follows`.
 */

import { query, withTransaction } from '../config/db.js';
import { appCache } from '../utils/cache.js';
import { httpError, padCatalogId, parseJsonValue } from '../utils/http.js';
import { normalizeText, rankByTfIdfSimilarity } from '../utils/content-similarity.js';
import { resolveImageUrl } from './events.service.js';
import storageService from './storage.service.js';
import pythonRecommender, { mergeScoredItems } from './python-recommender.client.js';

const STAR_SUMMARY_COLUMNS = `
  s.id, s.slug, s.name, s.role, s.role_type, s.verified,
  s.avatar, s.cover, s.genre, s.bio, s.location, s.followers_count,
  s.organizer_id, o.account_id AS organizer_account_id,
  jsonb_array_length(COALESCE(s.events, '[]'::jsonb))::int AS events_count,
  s.created_at, s.updated_at
`;

function parseStarLookup(idOrSlug) {
  const raw = String(idOrSlug || '').trim();
  const isNumeric = /^\d+$/.test(raw);
  return { raw, isNumeric, param: isNumeric ? Number(raw) : raw };
}

function formatStarRow(row, { summary = false } = {}) {
  if (!row) return null;
  const paddedId = padCatalogId(row.id, 100);
  const base = {
    id: Number(row.id),
    slug: row.slug,
    name: row.name,
    role: row.role,
    role_type: row.role_type,
    verified: Boolean(row.verified),
    avatar: resolveImageUrl(row.avatar) || storageService.getPublicUrl('event-images', `catalog/stars/avatars/avatar_${paddedId}.webp`),
    cover: resolveImageUrl(row.cover) || storageService.getPublicUrl('event-images', `catalog/stars/wallpapers/wallpaper_${paddedId}.webp`),
    genre: row.genre || '',
    bio: row.bio || '',
    location: row.location || '',
    followers_count: Number(row.followers_count || 0),
    organizer_id: row.organizer_id ? Number(row.organizer_id) : null,
    organizer_account_id: row.organizer_account_id ? Number(row.organizer_account_id) : null,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };

  if (summary) {
    return {
      ...base,
      events_count: Number(row.events_count || 0),
    };
  }

  const eventsList = parseJsonValue(row.events, []);
  const sortedEvents = Array.isArray(eventsList)
    ? [...eventsList].sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime())
    : [];

  return {
    ...base,
    quote: row.quote || '',
    highlights: parseJsonValue(row.highlights, []),
    gallery: parseJsonValue(row.gallery, []),
    top_tracks: parseJsonValue(row.top_tracks, []),
    stats: parseJsonValue(row.stats, {}),
    org_capacity: parseJsonValue(row.org_capacity, null),
    services: parseJsonValue(row.services, null),
    partners: parseJsonValue(row.partners, null),
    contact_info: parseJsonValue(row.contact_info, null),
    social_links: parseJsonValue(row.social_links, {}),
    events: sortedEvents,
    events_count: sortedEvents.length,
  };
}

class StarsService {
  /**
   * List Stars with search, genre, and role filtering from PostgreSQL.
   * Uses a single windowed query + bounded micro-cache for low latency.
   */
  async getStars({ search = '', genre = '', role = '', limit = 100, page = 1, summary = false } = {}) {
    const normSearch = String(search || '').trim();
    const normGenre = String(genre || '').trim();
    const normRole = String(role || '').toUpperCase().trim();
    const parsedLimit = Math.min(200, Math.max(1, parseInt(limit, 10) || 100));
    const parsedPage = Math.max(1, parseInt(page, 10) || 1);

    const cacheKey = `stars:list:${summary ? 'sum' : 'full'}:${parsedPage}:${parsedLimit}:${normRole || 'ALL'}:${normGenre.toLowerCase() || 'ALL'}:${normSearch.toLowerCase().slice(0, 64)}`;
    const ttlMs = normSearch ? 5000 : 15000;

    return appCache.getOrCompute(cacheKey, ttlMs, async () => {
      const conditions = [];
      const params = [];
      let idx = 1;

      if (normSearch) {
        const q = `%${normSearch}%`;
        conditions.push(`(s.name ILIKE $${idx} OR s.genre ILIKE $${idx} OR s.bio ILIKE $${idx} OR s.role ILIKE $${idx} OR s.location ILIKE $${idx})`);
        params.push(q);
        idx++;
      }

      if (normGenre && normGenre.toUpperCase() !== 'ALL') {
        conditions.push(`s.genre ILIKE $${idx}`);
        params.push(`%${normGenre}%`);
        idx++;
      }

      if (normRole && normRole !== 'ALL') {
        conditions.push(`UPPER(s.role_type) = $${idx}`);
        params.push(normRole);
        idx++;
      }

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const offset = (parsedPage - 1) * parsedLimit;
      const columns = summary ? STAR_SUMMARY_COLUMNS : 's.*, o.account_id AS organizer_account_id';

      const listSql = `
        SELECT ${columns}, COUNT(*) OVER()::int AS _total_count
        FROM stars s
        LEFT JOIN organizers o ON s.organizer_id = o.id
        ${whereClause}
        ORDER BY s.verified DESC, s.followers_count DESC, s.id ASC
        LIMIT $${idx++} OFFSET $${idx++}
      `;
      const listRes = await query(listSql, [...params, parsedLimit, offset]);
      const rows = listRes.rows || [];

      let total = 0;
      if (rows.length > 0) {
        total = Number(rows[0]._total_count || 0);
      } else if (parsedPage > 1) {
        const countRes = await query(`SELECT COUNT(*)::int AS total FROM stars s ${whereClause}`, params);
        total = countRes.rows[0]?.total || 0;
      }

      const stars = rows.map((row) => formatStarRow(row, { summary }));

      return {
        stars,
        total,
        page: parsedPage,
        limit: parsedLimit,
        total_pages: Math.max(1, Math.ceil(total / parsedLimit)),
      };
    });
  }

  async _findStarRow(idOrSlug) {
    if (!idOrSlug) return null;
    const { isNumeric, param } = parseStarLookup(idOrSlug);
    const whereSql = isNumeric ? 's.id = $1' : 'LOWER(s.slug) = LOWER($1)';
    const res = await query(
      `SELECT s.*, o.account_id AS organizer_account_id
       FROM stars s
       LEFT JOIN organizers o ON s.organizer_id = o.id
       WHERE ${whereSql}
       LIMIT 1`,
      [param]
    );
    return res.rows?.[0] || null;
  }

  async getStarById(idOrSlug) {
    if (!idOrSlug) return null;
    const cacheKey = `stars:detail:${String(idOrSlug).trim().toLowerCase()}`;
    return appCache.getOrCompute(cacheKey, 15000, async () => {
      const row = await this._findStarRow(idOrSlug);
      return row ? formatStarRow(row) : null;
    });
  }

  /**
   * Get the logged-in organizer's linked Star profile (matched via organizers.account_id)
   */
  async getMyOrganizerStar(user) {
    if (!user?.id) return null;
    const accountId = Number(user.account_id || 0);
    if (!accountId) return null;

    const sql = `
      SELECT s.*, o.account_id AS organizer_account_id
      FROM stars s
      JOIN organizers o ON s.organizer_id = o.id
      WHERE o.account_id = $1
      ORDER BY s.id ASC
      LIMIT 1
    `;
    const res = await query(sql, [accountId]);
    if (res.rows?.length) {
      return formatStarRow(res.rows[0]);
    }
    return null;
  }

  /**
   * Toggle Follow / Unfollow for an artist / star persistently in star_follows
   */
  async toggleFollow(idOrSlug, userIdOrSession, numericUserId = null) {
    const result = await withTransaction(async (client) => {
      const { isNumeric, param } = parseStarLookup(idOrSlug);
      const starRes = await client.query(
        isNumeric
          ? 'SELECT id, name, followers_count FROM stars WHERE id = $1 FOR UPDATE'
          : 'SELECT id, name, followers_count FROM stars WHERE LOWER(slug) = LOWER($1) FOR UPDATE',
        [param]
      );
      if (!starRes.rows?.length) throw httpError(404, 'Nghệ sĩ / Ngôi sao không tồn tại');

      const star = starRes.rows[0];
      const followerKey = String(numericUserId ? `user_${numericUserId}` : (userIdOrSession || 'guest_user')).slice(0, 120);
      const existing = await client.query(
        'SELECT id FROM star_follows WHERE star_id = $1 AND follower_key = $2 LIMIT 1',
        [star.id, followerKey]
      );

      const following = existing.rows.length === 0;
      if (following) {
        await client.query(
          'INSERT INTO star_follows (star_id, follower_key, user_id) VALUES ($1, $2, $3)',
          [star.id, followerKey, numericUserId ? Number(numericUserId) : null]
        );
      } else {
        await client.query('DELETE FROM star_follows WHERE id = $1', [existing.rows[0].id]);
      }

      const updSql = following
        ? 'UPDATE stars SET followers_count = followers_count + 1, updated_at = NOW() WHERE id = $1 RETURNING followers_count'
        : 'UPDATE stars SET followers_count = GREATEST(0, followers_count - 1), updated_at = NOW() WHERE id = $1 RETURNING followers_count';
      const upd = await client.query(updSql, [star.id]);

      return {
        success: true,
        following,
        followers_count: Number(upd.rows[0].followers_count),
        star_id: Number(star.id),
        star_name: star.name,
      };
    });

    appCache.invalidatePrefix('stars:');
    return result;
  }

  /**
   * Update Star or Organizer public profile data persistently in PostgreSQL.
   * Requires matching record and ownership authorization when actorUser is supplied.
   */
  async updateStar(idOrSlug, updateData = {}, actorUser = null) {
    const rawRow = await this._findStarRow(idOrSlug);
    if (!rawRow) return null;

    const current = formatStarRow(rawRow);
    if (actorUser) {
      const role = String(actorUser.role || '').toUpperCase();
      const isAdmin = role === 'ADMIN';
      const isOwningOrganizer =
        role === 'ORGANIZER' &&
        current.organizer_account_id !== null &&
        Number(current.organizer_account_id) === Number(actorUser.account_id);
      if (!isAdmin && !isOwningOrganizer) {
        throw httpError(403, 'Bạn không có quyền chỉnh sửa hồ sơ này.');
      }
    }

    const avatar = updateData.avatar_url !== undefined ? updateData.avatar_url : updateData.avatar;
    const cover = updateData.cover_url !== undefined ? updateData.cover_url : (updateData.cover !== undefined ? updateData.cover : updateData.banner);
    const bio = updateData.description !== undefined ? updateData.description : updateData.bio;

    const socialLinks = { ...(current.social_links || {}) };
    if (updateData.website !== undefined) socialLinks.website = updateData.website;

    const contactInfo = current.contact_info ? { ...current.contact_info } : {};
    if (updateData.phone !== undefined) contactInfo.hotline = updateData.phone;
    if (updateData.email !== undefined) contactInfo.email = updateData.email;
    if (updateData.office !== undefined) contactInfo.office = updateData.office;

    const updRes = await query(
      `UPDATE stars
       SET name = COALESCE($1, name),
           avatar = COALESCE($2, avatar),
           cover = COALESCE($3, cover),
           bio = COALESCE($4, bio),
           genre = COALESCE($5, genre),
           location = COALESCE($6, location),
           quote = COALESCE($7, quote),
           social_links = $8::jsonb,
           contact_info = $9::jsonb,
           updated_at = NOW()
       WHERE id = $10
       RETURNING *`,
      [
        updateData.name !== undefined ? updateData.name : null,
        avatar !== undefined ? avatar : null,
        cover !== undefined ? cover : null,
        bio !== undefined ? bio : null,
        updateData.genre !== undefined ? updateData.genre : null,
        updateData.location !== undefined ? updateData.location : null,
        updateData.quote !== undefined ? updateData.quote : null,
        JSON.stringify(socialLinks),
        JSON.stringify(contactInfo),
        current.id,
      ]
    );

    appCache.invalidatePrefix('stars:');

    return formatStarRow({
      ...updRes.rows[0],
      organizer_account_id: current.organizer_account_id,
    });
  }

  async getRelatedStars(idOrSlug, { limit = 6 } = {}) {
    if (!idOrSlug) return null;
    const numLimit = Math.min(24, Math.max(1, parseInt(limit, 10) || 6));
    const cacheKey = `stars:related:${String(idOrSlug).trim().toLowerCase()}:${numLimit}`;

    return appCache.getOrCompute(cacheKey, 30000, async () => {
      const sourceStar = await this.getStarById(idOrSlug);
      if (!sourceStar) return null;

      const { stars: allStars } = await this.getStars({ limit: 200, summary: false });
      const candidates = allStars.filter((s) => Number(s.id) !== Number(sourceStar.id));
      if (candidates.length === 0) {
        return {
          stars: [],
          meta: { algorithm: 'CONTENT_BASED', source_star_id: sourceStar.id, engine: 'python' },
        };
      }

      const projectStar = (s) => ({
        id: Number(s.id),
        name: s.name || '',
        role: s.role || '',
        role_type: s.role_type || '',
        genre: s.genre || '',
        location: s.location || '',
        bio: s.bio || '',
        quote: s.quote || '',
        highlights: Array.isArray(s.highlights) ? s.highlights : [],
        events: Array.isArray(s.events) ? s.events : [],
        followers_count: Number(s.followers_count || 0),
      });

      try {
        const result = await pythonRecommender.recommendStars({
          source_star: projectStar(sourceStar),
          stars: candidates.map(projectStar),
          limit: numLimit,
        });

        return {
          stars: mergeScoredItems(candidates, result.items || []),
          meta: result.meta,
        };
      } catch (err) {
        console.warn('[StarsService] Related stars fallback triggered:', err.message);
        const fallback = rankByTfIdfSimilarity({
          sourceDoc: sourceStar,
          candidates,
          getFields: (s) => [
            { text: `${s.name || ''} ${s.genre || ''}`, weight: 3 },
            { text: `${s.role || ''} ${s.location || ''}`, weight: 2 },
            { text: `${s.bio || ''} ${s.quote || ''}`, weight: 1 },
          ],
          extraScoreFn: (s, src) =>
            (src?.role_type && s.role_type === src.role_type ? 0.15 : 0) +
            (src?.genre && normalizeText(s.genre) === normalizeText(src.genre) ? 0.15 : 0),
          limit: numLimit,
        });
        return {
          stars: fallback,
          meta: { algorithm: 'CONTENT_BASED_FALLBACK', source_star_id: sourceStar.id, engine: 'js_fallback' },
        };
      }
    });
  }

  /**
   * Sync an organizer's linked Star profile using their account_id.
   */
  async updateStarByOrganizerAccount(accountId, updateData = {}) {
    if (!accountId) return null;
    const starRes = await query(
      `SELECT s.*, o.account_id AS organizer_account_id
       FROM stars s
       JOIN organizers o ON s.organizer_id = o.id
       WHERE o.account_id = $1
       ORDER BY s.id ASC
       LIMIT 1`,
      [Number(accountId)]
    );
    if (!starRes.rows?.length) return null;
    return this.updateStar(starRes.rows[0].id, updateData);
  }
}

export default new StarsService();
