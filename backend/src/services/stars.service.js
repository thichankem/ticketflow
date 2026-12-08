/**
 * Stars & Artists Service
 * File: backend/src/services/stars.service.js
 *
 * PostgreSQL-backed service managing Verified Artists, Bands, Showcase Events,
 * and Production Organizers stored in `public.stars` & `public.star_follows`.
 */

import { query, withTransaction } from '../config/db.js';
import { httpError } from '../utils/http.js';
import { resolveImageUrl } from './events.service.js';
import storageService from './storage.service.js';

function parseStarLookup(idOrSlug) {
  const raw = String(idOrSlug || '').trim();
  const isNumeric = /^\d+$/.test(raw);
  return { raw, isNumeric, param: isNumeric ? Number(raw) : raw };
}
const padStarId = (id) => {
  const num = Number(id);
  const idx = Number.isFinite(num) && num > 0 ? ((num - 1) % 100) + 1 : 1;
  return String(idx).padStart(3, '0');
};

function parseJsonField(val, fallback) {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val);
    } catch {
      return fallback;
    }
  }
  return val;
}

function formatStarRow(row) {
  if (!row) return null;
  const eventsList = parseJsonField(row.events, []);
  const sortedEvents = Array.isArray(eventsList)
    ? [...eventsList].sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime())
    : [];

  return {
    id: Number(row.id),
    slug: row.slug,
    name: row.name,
    role: row.role,
    role_type: row.role_type,
    verified: Boolean(row.verified),
    avatar: resolveImageUrl(row.avatar) || storageService.getPublicUrl('event-images', `catalog/stars/avatars/avatar_${padStarId(row.id)}.webp`),
    cover: resolveImageUrl(row.cover) || storageService.getPublicUrl('event-images', `catalog/stars/wallpapers/wallpaper_${padStarId(row.id)}.webp`),
    genre: row.genre || '',
    bio: row.bio || '',
    location: row.location || '',
    quote: row.quote || '',
    followers_count: Number(row.followers_count || 0),
    highlights: parseJsonField(row.highlights, []),
    gallery: parseJsonField(row.gallery, []),
    top_tracks: parseJsonField(row.top_tracks, []),
    stats: parseJsonField(row.stats, {}),
    org_capacity: parseJsonField(row.org_capacity, null),
    services: parseJsonField(row.services, null),
    partners: parseJsonField(row.partners, null),
    contact_info: parseJsonField(row.contact_info, null),
    social_links: parseJsonField(row.social_links, {}),
    events: sortedEvents,
    organizer_id: row.organizer_id ? Number(row.organizer_id) : null,
    organizer_account_id: row.organizer_account_id ? Number(row.organizer_account_id) : null,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

class StarsService {
  /**
   * List Stars with search, genre, and role filtering from PostgreSQL
   */
  async getStars({ search = '', genre = '', role = '', limit = 100, page = 1 } = {}) {
    const conditions = [];
    const params = [];
    let idx = 1;

    if (search && String(search).trim()) {
      const q = `%${String(search).trim()}%`;
      conditions.push(`(name ILIKE $${idx} OR genre ILIKE $${idx} OR bio ILIKE $${idx} OR role ILIKE $${idx} OR location ILIKE $${idx})`);
      params.push(q);
      idx++;
    }

    if (genre && genre !== 'ALL') {
      conditions.push(`genre ILIKE $${idx}`);
      params.push(`%${String(genre).trim()}%`);
      idx++;
    }

    if (role && role !== 'ALL') {
      conditions.push(`UPPER(role_type) = $${idx}`);
      params.push(String(role).toUpperCase().trim());
      idx++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const parsedLimit = Math.min(200, Math.max(1, parseInt(limit, 10) || 100));
    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const offset = (parsedPage - 1) * parsedLimit;

    const countRes = await query(`SELECT COUNT(*)::int AS total FROM stars ${whereClause}`, params);
    const total = countRes.rows[0]?.total || 0;

    const listSql = `
      SELECT s.*, o.account_id AS organizer_account_id
      FROM stars s
      LEFT JOIN organizers o ON s.organizer_id = o.id
      ${whereClause}
      ORDER BY s.verified DESC, s.followers_count DESC, s.id ASC
      LIMIT $${idx++} OFFSET $${idx++}
    `;
    const listRes = await query(listSql, [...params, parsedLimit, offset]);
    const stars = (listRes.rows || []).map(formatStarRow);

    return {
      stars,
      total,
      page: parsedPage,
      limit: parsedLimit,
      total_pages: Math.max(1, Math.ceil(total / parsedLimit)),
    };
  }

  /**
   * Get single Star profile by ID or Slug
   */
  async getStarById(idOrSlug) {
    if (!idOrSlug) return null;
    const { isNumeric, param } = parseStarLookup(idOrSlug);
    const sql = isNumeric
      ? 'SELECT s.*, o.account_id AS organizer_account_id FROM stars s LEFT JOIN organizers o ON s.organizer_id = o.id WHERE s.id = $1 LIMIT 1'
      : 'SELECT s.*, o.account_id AS organizer_account_id FROM stars s LEFT JOIN organizers o ON s.organizer_id = o.id WHERE LOWER(s.slug) = LOWER($1) LIMIT 1';
    const res = await query(sql, [param]);
    return res.rows?.[0] ? formatStarRow(res.rows[0]) : null;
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
    return withTransaction(async (client) => {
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
  }

  /**
   * Update Star or Organizer public profile data persistently in PostgreSQL.
   * Requires matching record and ownership authorization when actorUser is supplied.
   */
  async updateStar(idOrSlug, updateData = {}, actorUser = null) {
    if (!idOrSlug) return null;
    const { isNumeric, param } = parseStarLookup(idOrSlug);

    const findRes = await query(
      isNumeric
        ? 'SELECT s.*, o.account_id AS organizer_account_id FROM stars s LEFT JOIN organizers o ON s.organizer_id = o.id WHERE s.id = $1 LIMIT 1'
        : 'SELECT s.*, o.account_id AS organizer_account_id FROM stars s LEFT JOIN organizers o ON s.organizer_id = o.id WHERE LOWER(s.slug) = LOWER($1) LIMIT 1',
      [param]
    );
    if (!findRes.rows?.length) return null;

    const current = formatStarRow(findRes.rows[0]);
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

    return formatStarRow({
      ...updRes.rows[0],
      organizer_account_id: current.organizer_account_id,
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
