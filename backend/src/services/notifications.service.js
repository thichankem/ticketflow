import { query } from '../config/db.js';

class NotificationsService {
  async createNotification({ userId, eventId = null, type = 'RESTOCK', title, message }) {
    const res = await query(
      `INSERT INTO notifications (user_id, event_id, type, title, message, is_read, created_at)
       VALUES ($1, $2, $3, $4, $5, FALSE, NOW())
       RETURNING *`,
      [Number(userId), eventId ? Number(eventId) : null, type, title, message]
    );
    return res.rows[0];
  }

  async triggerRestockNotification() {
    return [];
  }

  async getUserNotifications(userId) {
    const res = await query(
      `SELECT * FROM notifications WHERE user_id = $1 ORDER BY id DESC LIMIT 50`,
      [Number(userId)]
    );
    return res.rows || [];
  }

  async markAsRead(notificationId, userId) {
    await query('UPDATE notifications SET is_read = TRUE WHERE id = $1 AND user_id = $2', [
      Number(notificationId),
      Number(userId),
    ]);
    return { success: true };
  }

  async markAllAsRead(userId) {
    await query('UPDATE notifications SET is_read = TRUE WHERE user_id = $1', [Number(userId)]);
    return { success: true };
  }

  async deleteNotification(notificationId, userId) {
    await query('DELETE FROM notifications WHERE id = $1 AND user_id = $2', [
      Number(notificationId),
      Number(userId),
    ]);
    return { success: true };
  }

  async clearAllNotifications(userId) {
    await query('DELETE FROM notifications WHERE user_id = $1', [Number(userId)]);
    return { success: true };
  }
}

export default new NotificationsService();
