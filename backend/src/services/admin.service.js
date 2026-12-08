import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';
import { isUserActiveOnline, activeUserSessions } from '../middleware/auth.middleware.js';
import { httpError } from '../utils/http.js';
import auditService from './audit.service.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USER_RETURN_COLS = 'id, first_name, last_name, email, phone, role, is_suspended, created_at, updated_at';

const formatAdminUser = (u, includeOnline = false) => {
  const idNum = Number(u.id);
  const suspended = Boolean(u.is_suspended);
  const base = {
    id: idNum,
    name: u.name || `${u.first_name || ''} ${u.last_name || ''}`.trim() || u.email,
    email: u.email,
    phone: u.phone || null,
    role: u.role,
    is_suspended: suspended,
    status: suspended ? 'SUSPENDED' : 'ACTIVE',
    created_at: u.created_at || new Date().toISOString(),
    updated_at: u.updated_at || new Date().toISOString(),
  };
  if (includeOnline) {
    const lastSeen = activeUserSessions.get(idNum);
    base.is_online = isUserActiveOnline(idNum);
    base.last_active_at = lastSeen ? new Date(lastSeen).toISOString() : null;
  }
  return base;
};

export class AdminService {
  async getStats() {
    const res = await query(`
      SELECT
        (SELECT COUNT(*) FROM users) AS total_users,
        (SELECT COUNT(*) FROM events WHERE deleted_at IS NULL AND UPPER(status) != 'DRAFT') AS total_events,
        (SELECT COUNT(*) FROM events WHERE deleted_at IS NULL AND UPPER(status) IN ('LIVE', 'OPEN', 'PUBLISHED')) AS open_events,
        (SELECT COUNT(*) FROM orders) AS total_orders,
        (SELECT COALESCE(SUM(total_gross), 0) FROM orders WHERE status IN ('COMPLETED', 'PAID')) AS total_revenue
    `);
    const r = res.rows?.[0] || {};
    const totalRevenue = Number(r.total_revenue || 0);
    return {
      total_users: Number(r.total_users || 0),
      total_events: Number(r.total_events || 0),
      open_events: Number(r.open_events || 0),
      total_orders: Number(r.total_orders || 0),
      total_revenue: totalRevenue,
      platform_fee: Math.round(totalRevenue * 0.1),
    };
  }

  async getAllUsers() {
    const res = await query(`SELECT ${USER_RETURN_COLS} FROM users ORDER BY id ASC`);
    return (res.rows || []).map((u) => formatAdminUser(u, true));
  }

  async adminCreateUser({ name, email, password, phone, role = 'ATTENDEE', is_active = true }) {
    if (!email || typeof email !== 'string') throw httpError(400, 'Valid email address is required');
    const normalizedEmail = email.toLowerCase().trim();
    if (!EMAIL_REGEX.test(normalizedEmail)) throw httpError(400, 'Invalid email format');

    const existing = await query('SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1', [normalizedEmail]);
    if (existing.rowCount > 0) throw httpError(409, 'Email already registered');

    if (role?.toUpperCase() === 'ADMIN') {
      throw httpError(403, 'Administrators cannot grant or create another administrator (ADMIN)');
    }

    const password_hash = await bcrypt.hash(password || 'Ticketflow@123', 10);
    const validRole = ['ORGANIZER', 'ATTENDEE'].includes(role?.toUpperCase()) ? role.toUpperCase() : 'ATTENDEE';

    const res = await query(
      `INSERT INTO users (first_name, last_name, email, password, phone, role, created_at, updated_at)
       VALUES ($1, '', $2, $3, $4, $5, NOW(), NOW())
       RETURNING id, first_name, last_name, email, phone, role, account_id, created_at, updated_at`,
      [name || normalizedEmail.split('@')[0], normalizedEmail, password_hash, phone || null, validRole]
    );
    const u = res.rows[0];
    u.name = u.first_name || u.email;
    u.is_active = is_active !== false;

    try {
      const accRes = await query(
        `INSERT INTO accounts (name, email, short_id, currency_code, timezone, created_at, updated_at) VALUES ($1, $2, $3, 'VND', 'UTC', NOW(), NOW()) RETURNING id`,
        [u.name, normalizedEmail, `acc_${Date.now()}`]
      );
      if (accRes.rowCount > 0) {
        u.account_id = Number(accRes.rows[0].id);
        await query('UPDATE users SET account_id = $1 WHERE id = $2', [u.account_id, u.id]);
        await query(
          `INSERT INTO account_users (account_id, user_id, role, is_account_owner, status) VALUES ($1, $2, $3, true, 'ACTIVE')`,
          [u.account_id, u.id, validRole]
        );
      }
    } catch {}
    return u;
  }

  async adminUpdateUser(userId, { name, email, phone, role, is_active }) {
    const numId = Number(userId);
    if (role?.toUpperCase() === 'ADMIN') throw httpError(403, 'Administrators cannot assign another user as administrator (ADMIN)');

    if (email) {
      const existing = await query('SELECT id FROM users WHERE LOWER(email) = $1 AND id != $2 LIMIT 1', [email.toLowerCase().trim(), numId]);
      if (existing.rowCount > 0) throw httpError(409, 'Email already taken by another user');
    }

    const res = await query(
      `UPDATE users
       SET first_name = COALESCE($1, first_name), email = COALESCE($2, email),
           phone = COALESCE($3, phone), role = COALESCE($4, role), updated_at = NOW()
       WHERE id = $5
       RETURNING ${USER_RETURN_COLS}`,
      [name, email ? email.toLowerCase().trim() : null, phone, role ? role.toUpperCase() : null, numId]
    );
    if (res.rowCount === 0) throw httpError(404, 'User not found');

    const updated = formatAdminUser(res.rows[0]);
    auditService.logAction({ action: 'USER_UPDATED', targetType: 'USER', targetId: numId, newValues: { name, email, phone, role, is_active } }).catch(() => {});
    return updated;
  }

  async updateUserRole(userId, newRole) {
    const roleUpper = (newRole || '').toUpperCase();
    if (roleUpper === 'ADMIN') throw httpError(403, 'Administrators cannot promote or assign another user as administrator (ADMIN)');
    if (!['ORGANIZER', 'ATTENDEE'].includes(roleUpper)) throw httpError(400, 'Invalid role. Must be one of: ORGANIZER, ATTENDEE');

    const numId = Number(userId);
    const res = await query(
      `UPDATE users SET role = $1, updated_at = NOW() WHERE id = $2 RETURNING ${USER_RETURN_COLS}`,
      [roleUpper, numId]
    );
    if (res.rowCount === 0) throw httpError(404, 'User not found');

    const updated = formatAdminUser(res.rows[0]);
    auditService.logAction({ action: 'USER_ROLE_UPDATED', targetType: 'USER', targetId: numId, newValues: { role: roleUpper } }).catch(() => {});
    return updated;
  }

  async _setSuspended(userId, sqlExpr, action) {
    const numId = Number(userId);
    const res = await query(
      `UPDATE users SET is_suspended = ${sqlExpr}, updated_at = NOW() WHERE id = $1 RETURNING ${USER_RETURN_COLS}`,
      [numId]
    );
    if (res.rowCount === 0) throw httpError(404, 'User not found');

    const updated = formatAdminUser(res.rows[0]);
    auditService.logAction({ action, targetType: 'USER', targetId: numId, newValues: { is_suspended: updated.is_suspended, status: updated.status } }).catch(() => {});
    return updated;
  }

  async toggleUserStatus(userId) {
    return this._setSuspended(userId, 'NOT COALESCE(is_suspended, FALSE)', 'USER_STATUS_TOGGLED');
  }

  async suspendUser(userId) {
    return this._setSuspended(userId, 'TRUE', 'USER_SUSPENDED');
  }

  async deleteUser(userId) {
    const numId = Number(userId);
    const res = await query('DELETE FROM users WHERE id = $1 RETURNING id', [numId]);
    if (res.rowCount === 0) throw httpError(404, 'User not found');
    auditService.logAction({ action: 'USER_DELETED', targetType: 'USER', targetId: numId }).catch(() => {});
    return { success: true, message: 'User deleted successfully' };
  }

  async getAuditLogs(options = {}) {
    return auditService.getLogs(options);
  }
}

export default new AdminService();
