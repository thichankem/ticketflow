import { query } from '../config/db.js';
import { httpError } from '../utils/http.js';

const VALID_STATUSES = ['PENDING', 'INVESTIGATING', 'RESOLVED', 'DISMISSED'];

class ReportsService {
  async createReport({
    reporterId = null,
    reporterName = null,
    reporterEmail = null,
    reporterRole = 'ATTENDEE',
    targetType = 'EVENT',
    targetId = null,
    targetTitle = null,
    reason = 'OTHER',
    description = '',
  }) {
    if (!description || description.trim().length < 5) {
      throw httpError(400, 'Report description must be at least 5 characters.');
    }
    if (!reason || !reason.trim()) {
      throw httpError(400, 'Report reason is required.');
    }

    const res = await query(
      `INSERT INTO reports (
         reporter_id, reporter_name, reporter_email, reporter_role,
         target_type, target_id, target_title, reason, description,
         status, created_at, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'PENDING', NOW(), NOW())
       RETURNING *`,
      [
        reporterId ? Number(reporterId) : null,
        reporterName ? String(reporterName).trim() : 'Anonymous User',
        reporterEmail ? String(reporterEmail).trim() : null,
        (reporterRole || 'ATTENDEE').toUpperCase(),
        (targetType || 'EVENT').toUpperCase(),
        targetId ? String(targetId).trim() : null,
        targetTitle ? String(targetTitle).trim() : 'Unknown',
        reason.trim().slice(0, 100),
        description.trim(),
      ]
    );
    return res.rows[0];
  }

  async getReports({ status = 'ALL', role = 'ALL', targetType = 'ALL', search = '', limit = 100, offset = 0 } = {}) {
    let sql = 'SELECT * FROM reports WHERE 1=1';
    const params = [];
    let idx = 1;

    if (status && status !== 'ALL') {
      sql += ` AND status = $${idx++}`;
      params.push(status.toUpperCase());
    }
    if (role && role !== 'ALL') {
      sql += ` AND reporter_role = $${idx++}`;
      params.push(role.toUpperCase());
    }
    if (targetType && targetType !== 'ALL') {
      sql += ` AND target_type = $${idx++}`;
      params.push(targetType.toUpperCase());
    }
    if (search && search.trim()) {
      sql += ` AND (LOWER(target_title) LIKE $${idx} OR LOWER(reporter_name) LIKE $${idx} OR LOWER(reporter_email) LIKE $${idx} OR LOWER(description) LIKE $${idx})`;
      params.push(`%${search.trim().toLowerCase()}%`);
      idx++;
    }

    sql += ` ORDER BY created_at DESC LIMIT $${idx++} OFFSET $${idx++}`;
    params.push(limit, offset);

    const res = await query(sql, params);
    return res.rows || [];
  }

  async getReportById(id) {
    const res = await query('SELECT * FROM reports WHERE id = $1', [Number(id)]);
    return res.rows[0] || null;
  }

  async getUserReports(userId) {
    const res = await query('SELECT * FROM reports WHERE reporter_id = $1 ORDER BY created_at DESC', [Number(userId)]);
    return res.rows || [];
  }

  async updateReport(id, { status, adminNotes = null, resolvedBy = null }) {
    const cleanStatus = (status || '').toUpperCase();
    if (!VALID_STATUSES.includes(cleanStatus)) {
      throw httpError(400, `Invalid report status. Allowed: ${VALID_STATUSES.join(', ')}`);
    }

    const isCompleted = cleanStatus === 'RESOLVED' || cleanStatus === 'DISMISSED';
    const res = await query(
      `UPDATE reports
       SET status = $1,
           admin_notes = COALESCE($2, admin_notes),
           resolved_by = COALESCE($3, resolved_by),
           resolved_at = CASE WHEN $4 = true THEN NOW() ELSE resolved_at END,
           updated_at = NOW()
       WHERE id = $5
       RETURNING *`,
      [
        cleanStatus,
        adminNotes ? String(adminNotes).trim() : null,
        resolvedBy ? Number(resolvedBy) : null,
        isCompleted,
        Number(id),
      ]
    );
    if (res.rowCount === 0) throw httpError(404, 'Report not found.');
    return res.rows[0];
  }

  async getReportStats() {
    const res = await query(`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE status = 'PENDING')::int AS pending,
        COUNT(*) FILTER (WHERE status = 'INVESTIGATING')::int AS investigating,
        COUNT(*) FILTER (WHERE status = 'RESOLVED')::int AS resolved,
        COUNT(*) FILTER (WHERE status = 'DISMISSED')::int AS dismissed
      FROM reports
    `);
    return res.rows[0] || { total: 0, pending: 0, investigating: 0, resolved: 0, dismissed: 0 };
  }
}

export const reportsService = new ReportsService();
export default reportsService;
