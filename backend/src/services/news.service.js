import { query } from '../config/db.js';
import { httpError } from '../utils/http.js';
import { resolveImageUrl } from './events.service.js';
import storageService from './storage.service.js';

const parseJsonArray = (v) => (typeof v === 'string' ? JSON.parse(v) : (Array.isArray(v) ? v : []));
const blocksToPlainText = (blocks, fallback) =>
  blocks
    .map((b) => (b.title ? `${b.title}\n${b.content || b.caption || b.desc || ''}` : (b.content || b.caption || b.desc || '')))
    .filter(Boolean)
    .join('\n\n') || fallback;

class NewsService {
  getDefaultCover(_category = null, id = 1) {
    const num = Number(id);
    const idx = Number.isFinite(num) && num > 0 ? ((num - 1) % 200) + 1 : 1;
    return storageService.getPublicUrl('event-images', `catalog/news/${String(idx).padStart(3, '0')}/cover.webp`);
  }

  _formatPostRow(r, extra = {}) {
    return {
      ...r,
      ...extra,
      id: Number(r.id),
      cover_image: resolveImageUrl(r.cover_image) || this.getDefaultCover(r.category, r.id),
      event_id: r.event_id ? Number(r.event_id) : null,
      author_id: r.author_id ? Number(r.author_id) : null,
      views_count: Number(r.views_count || 0),
      is_pinned: Boolean(r.is_pinned),
      blocks: parseJsonArray(r.blocks),
      pdf_attachments: parseJsonArray(r.pdf_attachments),
      author_name: r.author_name || r.user_name || 'Ban Biên Tập TicketFlow',
    };
  }

  async getPosts({ category, search, eventId, authorId, limit = 20, page = 1 } = {}) {
    let sql = `
      SELECT p.*, e.title AS event_title, e.category AS event_category, e.location AS event_location,
        TRIM(CONCAT(COALESCE(u.first_name, ''), ' ', COALESCE(u.last_name, ''))) AS user_name,
        u.email AS user_email, u.role AS author_role
      FROM news_posts p
      LEFT JOIN events e ON p.event_id = e.id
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
      sql += ` AND (p.title ILIKE $${idx} OR p.summary ILIKE $${idx} OR p.content ILIKE $${idx} OR p.author_name ILIKE $${idx})`;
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
    const res = await query(
      `SELECT p.*, e.title AS event_title, e.category AS event_category, e.location AS event_location, e.start_date AS event_date,
         TRIM(CONCAT(COALESCE(u.first_name, ''), ' ', COALESCE(u.last_name, ''))) AS user_name,
         u.email AS user_email, u.role AS author_role
       FROM news_posts p
       LEFT JOIN events e ON p.event_id = e.id
       LEFT JOIN users u ON p.author_id = u.id
       WHERE p.id = $1`,
      [numId]
    );
    if (!res?.rows?.length) throw httpError(404, 'Bài viết không tồn tại hoặc đã bị xóa');
    return this._formatPostRow(res.rows[0]);
  }

  async createPost(payload, currentUser) {
    const { title, summary, content, category = 'ANNOUNCEMENT', cover_image, event_id, is_pinned, blocks = [], pdf_attachments = [] } = payload;
    if (!title?.trim()) throw httpError(400, 'Vui lòng nhập tiêu đề bài viết');

    const cleanBlocks = Array.isArray(blocks) ? blocks : [];
    const cleanAttachments = Array.isArray(pdf_attachments) ? pdf_attachments : [];
    const cleanContent = (content || '').trim() || (cleanBlocks.length > 0 ? blocksToPlainText(cleanBlocks, title.trim()) : '');
    if (!cleanContent) throw httpError(400, 'Nội dung bài viết không được để trống');

    const numEventId = event_id ? Number(event_id) : null;
    const evRes = numEventId ? await query('SELECT title FROM events WHERE id = $1', [numEventId]).catch(() => null) : null;
    const eventTitle = evRes?.rows?.[0]?.title || null;

    const res = await query(
      `INSERT INTO news_posts (
         title, summary, content, category, cover_image, event_id,
         author_id, author_name, views_count, is_pinned, blocks, pdf_attachments, created_at, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 0, $9, $10, $11, NOW(), NOW())
       RETURNING *`,
      [
        title.trim(),
        summary ? summary.trim() : `${cleanContent.slice(0, 180)}...`,
        cleanContent,
        (category || 'ANNOUNCEMENT').toUpperCase(),
        cover_image || null,
        numEventId,
        currentUser ? Number(currentUser.id) : null,
        currentUser?.name || currentUser?.email?.split('@')[0] || 'Ban Tổ Chức',
        currentUser?.role === 'ADMIN' ? Boolean(is_pinned) : false,
        JSON.stringify(cleanBlocks),
        JSON.stringify(cleanAttachments),
      ]
    );
    return this._formatPostRow(res.rows[0], { event_title: eventTitle });
  }

  async updatePost(id, updates, currentUser) {
    const numId = Number(id);
    const existing = await this.getPostById(numId);
    if (currentUser.role !== 'ADMIN' && Number(existing.author_id) !== Number(currentUser.id)) {
      throw httpError(403, 'Bạn không có quyền chỉnh sửa bài viết này');
    }

    const newBlocks = updates.blocks !== undefined ? (Array.isArray(updates.blocks) ? updates.blocks : []) : (existing.blocks || []);
    const newPdfAttachments = updates.pdf_attachments !== undefined ? (Array.isArray(updates.pdf_attachments) ? updates.pdf_attachments : []) : (existing.pdf_attachments || []);
    let newContent = updates.content !== undefined ? updates.content.trim() : existing.content;
    if (!newContent && newBlocks.length > 0) newContent = blocksToPlainText(newBlocks, existing.title);

    const res = await query(
      `UPDATE news_posts
       SET title = $1, summary = $2, content = $3, category = $4, cover_image = $5, event_id = $6,
           is_pinned = $7, blocks = $8, pdf_attachments = $9, updated_at = NOW()
       WHERE id = $10
       RETURNING *`,
      [
        updates.title !== undefined ? updates.title.trim() : existing.title,
        updates.summary !== undefined ? updates.summary.trim() : existing.summary,
        newContent,
        updates.category ? updates.category.toUpperCase() : existing.category,
        updates.cover_image !== undefined ? updates.cover_image : existing.cover_image,
        updates.event_id !== undefined ? (updates.event_id ? Number(updates.event_id) : null) : existing.event_id,
        currentUser.role === 'ADMIN' && updates.is_pinned !== undefined ? Boolean(updates.is_pinned) : existing.is_pinned,
        JSON.stringify(newBlocks),
        JSON.stringify(newPdfAttachments),
        numId,
      ]
    );
    return this._formatPostRow({ ...existing, ...res.rows[0] });
  }

  async deletePost(id, currentUser) {
    const numId = Number(id);
    const existing = await this.getPostById(numId);
    if (currentUser.role !== 'ADMIN' && Number(existing.author_id) !== Number(currentUser.id)) {
      throw httpError(403, 'Bạn không có quyền xóa bài viết này');
    }
    await query('DELETE FROM news_posts WHERE id = $1', [numId]);
    return { success: true, message: 'Đã xóa bài viết thành công' };
  }
}

export default new NewsService();
