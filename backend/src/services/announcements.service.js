import { query } from '../config/db.js';
import { httpError } from '../utils/http.js';
import notificationsService from './notifications.service.js';

const formatAnnouncement = (row) => ({
  ...row,
  id: Number(row.id),
  recipients_count: Number(row.recipients_count || 0),
});

class AnnouncementsService {
  async createAnnouncement({ title, message, type = 'GENERAL', targetRole = 'ALL', createdBy = null }) {
    if (!title?.trim()) throw httpError(400, 'Announcement title cannot be empty');
    if (!message?.trim()) throw httpError(400, 'Announcement message cannot be empty');

    const cleanTitle = title.trim();
    const cleanMessage = message.trim();
    const cleanType = (type || 'GENERAL').toUpperCase();
    const cleanRole = (targetRole || 'ALL').toUpperCase();

    const res = await query(
      `INSERT INTO announcements (title, message, type, target_role, recipients_count, created_by, created_at)
       VALUES ($1, $2, $3, $4, 0, $5, NOW())
       RETURNING *`,
      [cleanTitle, cleanMessage, cleanType, cleanRole, createdBy ? Number(createdBy) : null]
    );
    const createdAnnouncement = res.rows[0];

    const roleFilter = cleanRole === 'ORGANIZER' || cleanRole === 'ATTENDEE' ? [cleanRole] : [];
    const userSql = `SELECT id FROM users WHERE deleted_at IS NULL${roleFilter.length ? ' AND role = $1' : ''}`;
    const usersRes = await query(userSql, roleFilter);
    const userIds = (usersRes.rows || []).map((r) => r.id);

    for (const uid of userIds) {
      await notificationsService
        .createNotification({
          userId: uid,
          eventId: null,
          type: 'ANNOUNCEMENT',
          title: `📢 ${cleanTitle}`,
          message: cleanMessage,
        })
        .catch(() => {});
    }

    await query('UPDATE announcements SET recipients_count = $1 WHERE id = $2', [
      userIds.length,
      createdAnnouncement.id,
    ]);
    createdAnnouncement.recipients_count = userIds.length;

    return {
      success: true,
      announcement: formatAnnouncement(createdAnnouncement),
      recipients_count: userIds.length,
    };
  }

  async getAnnouncements() {
    const res = await query(`
      SELECT a.*, u.email AS creator_email, TRIM(CONCAT(u.first_name, ' ', COALESCE(u.last_name, ''))) AS creator_name
      FROM announcements a
      LEFT JOIN users u ON a.created_by = u.id
      ORDER BY a.id DESC
    `);
    return (res.rows || []).map(formatAnnouncement);
  }

  async updateAnnouncement(id, { title, message, type, target_role, targetRole }) {
    const updates = [];
    const values = [];
    let idx = 1;

    if (title !== undefined && title.trim()) {
      updates.push(`title = $${idx++}`);
      values.push(title.trim());
    }
    if (message !== undefined && message.trim()) {
      updates.push(`message = $${idx++}`);
      values.push(message.trim());
    }
    if (type) {
      updates.push(`type = $${idx++}`);
      values.push(type.toUpperCase());
    }
    const nextRole = target_role || targetRole;
    if (nextRole) {
      updates.push(`target_role = $${idx++}`);
      values.push(nextRole.toUpperCase());
    }
    if (updates.length === 0) throw httpError(404, 'Announcement not found');

    values.push(Number(id));
    const res = await query(
      `UPDATE announcements SET ${updates.join(', ')} WHERE id = $${idx} RETURNING *`,
      values
    );
    if (!res.rows?.[0]) throw httpError(404, 'Announcement not found');

    return { success: true, announcement: formatAnnouncement(res.rows[0]) };
  }

  async deleteAnnouncement(id) {
    await query('DELETE FROM announcements WHERE id = $1', [Number(id)]);
    return { success: true, message: 'Announcement deleted successfully' };
  }
}

export default new AnnouncementsService();
