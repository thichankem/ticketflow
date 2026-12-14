import { query } from '../config/db.js';
import { httpError, padCatalogId, parseJsonValue } from '../utils/http.js';
import { resolveImageUrl } from './events.service.js';
import storageService from './storage.service.js';
import { buildTfIdfVectors, cosineSimilarity, extractBlocksText } from '../utils/content-similarity.js';

const blocksToPlainText = (blocks, fallback) =>
  blocks
    .map((b) => (b.title ? `${b.title}\n${b.content || b.caption || b.desc || ''}` : (b.content || b.caption || b.desc || '')))
    .filter(Boolean)
    .join('\n\n') || fallback;

const POST_SELECT_FIELDS = `
  p.*,
  e.title AS event_title,
  e.category AS event_category,
  e.location AS event_location,
  e.start_date AS event_date,
  e.end_date AS event_end_date,
  e.status AS event_status,
  e.cover AS event_cover,
  (
    SELECT MIN(t.price)
    FROM ticket_tiers t
    WHERE t.event_id = e.id AND COALESCE(t.is_hidden, false) = false
  ) AS event_min_price,
  TRIM(CONCAT(COALESCE(u.first_name, ''), ' ', COALESCE(u.last_name, ''))) AS user_name,
  u.email AS user_email,
  u.role AS author_role
`;

class NewsService {
  getDefaultCover(id = 1) {
    return storageService.getPublicUrl('event-images', `catalog/news/${padCatalogId(id)}/cover.webp`);
  }

  _formatPostRow(r, extra = {}) {
    const minPriceRaw = extra.event_min_price !== undefined ? extra.event_min_price : r.event_min_price;
    const eventMinPrice = minPriceRaw !== null && minPriceRaw !== undefined ? Number(minPriceRaw) : null;
    const resolvedEventCover = resolveImageUrl(r.event_cover) || null;
    const resolvedCover = resolveImageUrl(r.cover_image) || resolvedEventCover || this.getDefaultCover(r.id);

    return {
      ...r,
      ...extra,
      id: Number(r.id),
      cover_image: resolvedCover,
      event_id: r.event_id ? Number(r.event_id) : null,
      event_cover: resolvedEventCover,
      event_min_price: Number.isFinite(eventMinPrice) ? eventMinPrice : null,
      author_id: r.author_id ? Number(r.author_id) : null,
      views_count: Number(r.views_count || 0),
      is_pinned: Boolean(r.is_pinned),
      blocks: parseJsonValue(r.blocks, []),
      pdf_attachments: parseJsonValue(r.pdf_attachments, []),
      author_name: r.author_name || r.user_name || 'Ban Biên Tập TicketFlow',
    };
  }

  async _fetchPostRowById(numId) {
    const res = await query(
      `SELECT ${POST_SELECT_FIELDS}
       FROM news_posts p
       LEFT JOIN events e ON p.event_id = e.id AND e.deleted_at IS NULL
       LEFT JOIN users u ON p.author_id = u.id
       WHERE p.id = $1`,
      [numId]
    );
    if (!res?.rows?.length) throw httpError(404, 'Bài viết không tồn tại hoặc đã bị xóa');
    return this._formatPostRow(res.rows[0]);
  }

  async _assertLinkedEventAccess(eventId, currentUser) {
    if (!eventId) return null;
    const numEventId = Number(eventId);
    if (!numEventId) throw httpError(400, 'ID sự kiện liên kết không hợp lệ');
    const evRes = await query(
      'SELECT id, title, account_id FROM events WHERE id = $1 AND deleted_at IS NULL',
      [numEventId]
    );
    if (!evRes?.rows?.length) {
      throw httpError(404, 'Sự kiện liên kết không tồn tại');
    }
    const ev = evRes.rows[0];
    if (
      currentUser?.role !== 'ADMIN' &&
      Number(ev.account_id) !== Number(currentUser?.account_id || 1)
    ) {
      throw httpError(403, 'Bạn chỉ có thể gắn tin tức với sự kiện do mình tổ chức');
    }
    return ev;
  }

  async getPosts({ category, search, eventId, authorId, limit = 20, page = 1 } = {}) {
    let sql = `
      SELECT ${POST_SELECT_FIELDS}
      FROM news_posts p
      LEFT JOIN events e ON p.event_id = e.id AND e.deleted_at IS NULL
      LEFT JOIN users u ON p.author_id = u.id
      WHERE 1=1
    `;
    const params = [];
    let idx = 1;

    if (category && category !== 'ALL') {
      sql += ` AND p.category = $${idx++}`;
      params.push(category.toUpperCase());
    }
    if (eventId) {
      sql += ` AND p.event_id = $${idx++}`;
      params.push(Number(eventId));
    }
    if (authorId) {
      sql += ` AND p.author_id = $${idx++}`;
      params.push(Number(authorId));
    }
    if (search && search.trim()) {
      sql += ` AND (p.title ILIKE $${idx} OR p.summary ILIKE $${idx} OR p.content ILIKE $${idx} OR p.author_name ILIKE $${idx} OR e.title ILIKE $${idx})`;
      params.push(`%${search.trim()}%`);
      idx++;
    }

    const numLimit = Math.min(200, Math.max(1, parseInt(limit, 10) || 20));
    const numOffset = (Math.max(1, parseInt(page, 10) || 1) - 1) * numLimit;
    sql += ` ORDER BY p.is_pinned DESC, p.created_at DESC, p.id ASC LIMIT $${idx++} OFFSET $${idx++}`;
    params.push(numLimit, numOffset);

    const res = await query(sql, params);
    return (res.rows || []).map((r) => this._formatPostRow(r));
  }

  async getPostById(id) {
    const numId = Number(id);
    if (!numId) throw httpError(400, 'ID bài viết không hợp lệ');

    await query('UPDATE news_posts SET views_count = views_count + 1 WHERE id = $1', [numId]).catch(() => {});
    return this._fetchPostRowById(numId);
  }

  async createPost(payload, currentUser) {
    const {
      title,
      summary,
      content,
      category = 'ANNOUNCEMENT',
      cover_image,
      event_id,
      is_pinned,
      blocks = [],
      pdf_attachments = [],
    } = payload;
    if (!title?.trim()) throw httpError(400, 'Vui lòng nhập tiêu đề bài viết');

    const cleanBlocks = Array.isArray(blocks) ? blocks : [];
    const cleanAttachments = Array.isArray(pdf_attachments) ? pdf_attachments : [];
    const cleanContent = (content || '').trim() || (cleanBlocks.length > 0 ? blocksToPlainText(cleanBlocks, title.trim()) : '');
    if (!cleanContent) throw httpError(400, 'Nội dung bài viết không được để trống');

    const linkedEvent = await this._assertLinkedEventAccess(event_id, currentUser);
    const numEventId = linkedEvent ? Number(linkedEvent.id) : null;

    const res = await query(
      `INSERT INTO news_posts (
         title, summary, content, category, cover_image, event_id,
         author_id, author_name, views_count, is_pinned, blocks, pdf_attachments, created_at, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 0, $9, $10, $11, NOW(), NOW())
       RETURNING id`,
      [
        title.trim(),
        summary ? summary.trim() : `${cleanContent.slice(0, 180)}...`,
        cleanContent,
        (category || 'ANNOUNCEMENT').toUpperCase(),
        cover_image ? cover_image.trim() : null,
        numEventId,
        currentUser ? Number(currentUser.id) : null,
        currentUser?.name || currentUser?.email?.split('@')[0] || 'Ban Tổ Chức',
        currentUser?.role === 'ADMIN' ? Boolean(is_pinned) : false,
        JSON.stringify(cleanBlocks),
        JSON.stringify(cleanAttachments),
      ]
    );
    return this._fetchPostRowById(Number(res.rows[0].id));
  }

  async updatePost(id, updates, currentUser) {
    const numId = Number(id);
    const existing = await this._fetchPostRowById(numId);
    if (currentUser.role !== 'ADMIN' && Number(existing.author_id) !== Number(currentUser.id)) {
      throw httpError(403, 'Bạn không có quyền chỉnh sửa bài viết này');
    }

    let nextEventId = existing.event_id;
    if (updates.event_id !== undefined) {
      if (updates.event_id) {
        const linkedEvent = await this._assertLinkedEventAccess(updates.event_id, currentUser);
        nextEventId = Number(linkedEvent.id);
      } else {
        nextEventId = null;
      }
    }

    const newBlocks = updates.blocks !== undefined ? (Array.isArray(updates.blocks) ? updates.blocks : []) : (existing.blocks || []);
    const newPdfAttachments = updates.pdf_attachments !== undefined ? (Array.isArray(updates.pdf_attachments) ? updates.pdf_attachments : []) : (existing.pdf_attachments || []);
    let newContent = updates.content !== undefined ? updates.content.trim() : existing.content;
    if (!newContent && newBlocks.length > 0) newContent = blocksToPlainText(newBlocks, existing.title);

    await query(
      `UPDATE news_posts
       SET title = $1, summary = $2, content = $3, category = $4, cover_image = $5, event_id = $6,
           is_pinned = $7, blocks = $8, pdf_attachments = $9, updated_at = NOW()
       WHERE id = $10`,
      [
        updates.title !== undefined ? updates.title.trim() : existing.title,
        updates.summary !== undefined ? updates.summary.trim() : existing.summary,
        newContent,
        updates.category ? updates.category.toUpperCase() : existing.category,
        updates.cover_image !== undefined ? (updates.cover_image ? updates.cover_image.trim() : null) : existing.cover_image,
        nextEventId,
        currentUser.role === 'ADMIN' && updates.is_pinned !== undefined ? Boolean(updates.is_pinned) : existing.is_pinned,
        JSON.stringify(newBlocks),
        JSON.stringify(newPdfAttachments),
        numId,
      ]
    );
    return this._fetchPostRowById(numId);
  }

  async getRelatedPosts(id, { limit = 4 } = {}) {
    const numId = Number(id);
    if (!numId) throw httpError(400, 'ID bài viết không hợp lệ');
    const numLimit = Math.min(20, Math.max(1, parseInt(limit, 10) || 4));

    const sourcePost = await this._fetchPostRowById(numId);
    const allPosts = await this.getPosts({ limit: 100 });
    const candidates = allPosts.filter((p) => Number(p.id) !== numId);
    if (candidates.length === 0) {
      return {
        posts: [],
        meta: { algorithm: 'CONTENT_BASED', source_post_id: numId },
      };
    }

    const resolveNewsFields = (post) => [
      { text: post.title || '', weight: 3.0 },
      { text: post.summary || '', weight: 2.0 },
      { text: post.category || '', weight: 2.0 },
      { text: post.event_title || '', weight: 2.0 },
      { text: post.event_category || '', weight: 1.5 },
      { text: `${post.content || ''} ${extractBlocksText(post.blocks)}`, weight: 1.0 },
    ];

    const vectors = buildTfIdfVectors([sourcePost, ...candidates], resolveNewsFields);
    const sourceVec = vectors[0];

    const scored = candidates.map((cand, idx) => {
      const { similarity: tfidfSim, matchedTerms } = cosineSimilarity(sourceVec, vectors[idx + 1], 3);
      const sameEvent = sourcePost.event_id && Number(cand.event_id) === Number(sourcePost.event_id) ? 1 : 0;
      const sameCategory =
        String(sourcePost.category || '').toUpperCase() === String(cand.category || '').toUpperCase() ? 1 : 0;
      const sameEventCategory =
        sourcePost.event_category &&
        String(cand.event_category || '').toUpperCase() === String(sourcePost.event_category || '').toUpperCase()
          ? 1
          : 0;

      const score =
        Math.round((0.50 * tfidfSim + 0.25 * sameEvent + 0.15 * sameCategory + 0.10 * sameEventCategory) * 10000) /
        100;

      return {
        ...cand,
        recommendation_algorithm: 'CONTENT_BASED',
        recommendation_strategy: 'content_based',
        recommendation_score: score,
        cb_metrics: {
          tfidf_similarity: Math.round(tfidfSim * 1000) / 1000,
          same_event: Boolean(sameEvent),
          same_category: Boolean(sameCategory),
          matched_terms: matchedTerms,
        },
      };
    });

    scored.sort((a, b) => {
      if (b.recommendation_score !== a.recommendation_score) {
        return b.recommendation_score - a.recommendation_score;
      }
      return b.id - a.id;
    });

    return {
      posts: scored.slice(0, numLimit),
      meta: { algorithm: 'CONTENT_BASED', source_post_id: numId },
    };
  }

  async deletePost(id, currentUser) {
    const numId = Number(id);
    const existing = await this._fetchPostRowById(numId);
    if (currentUser.role !== 'ADMIN' && Number(existing.author_id) !== Number(currentUser.id)) {
      throw httpError(403, 'Bạn không có quyền xóa bài viết này');
    }
    await query('DELETE FROM news_posts WHERE id = $1', [numId]);
    return { success: true, message: 'Đã xóa bài viết thành công' };
  }
}

export default new NewsService();
