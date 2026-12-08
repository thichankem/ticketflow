/**
 * System Audit Logging Service
 * File: backend/src/services/audit.service.js
 *
 * Implements immutable audit trail logging for high-privilege administrative actions,
 * financial interventions, and critical system lifecycle events.
 */

import { query } from '../config/db.js';

class AuditService {
  /**
   * Records an immutable audit log entry in the audit_logs table.
   *
   * @param {Object} entry
   * @param {number|null} [entry.actorId] - User ID of the actor
   * @param {string|null} [entry.actorEmail] - Email of the actor
   * @param {string|null} [entry.actorRole] - Role of the actor (ADMIN, ORGANIZER, ATTENDEE)
   * @param {string} entry.action - Business action (e.g. USER_SUSPENDED, EVENT_CANCELLED, MASS_REFUND)
   * @param {string} entry.targetType - Target type (e.g. USER, EVENT, ORDER, REPORT)
   * @param {string|number} entry.targetId - ID of the target entity
   * @param {Object|null} [entry.oldValues] - State before change
   * @param {Object|null} [entry.newValues] - State after change
   * @param {string|null} [entry.ipAddress] - Client IP address
   * @param {string|null} [entry.userAgent] - Client User-Agent
   * @returns {Promise<Object>} Created audit log record
   */
  async logAction({
    actorId = null,
    actorEmail = null,
    actorRole = null,
    action,
    targetType,
    targetId,
    oldValues = null,
    newValues = null,
    ipAddress = null,
    userAgent = null,
  }) {
    if (!action || !targetType || targetId == null) {
      console.warn('[AuditService] Missing required audit log fields (action, targetType, targetId)');
      return null;
    }

    try {
      const sql = `
        INSERT INTO audit_logs (
          actor_id, actor_email, actor_role, action, target_type, target_id,
          old_values, new_values, ip_address, user_agent, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW())
        RETURNING *;
      `;

      const numActorId = actorId ? Number(actorId) : null;
      const targetIdStr = String(targetId);

      const res = await query(sql, [
        numActorId,
        actorEmail || null,
        actorRole || null,
        action,
        targetType,
        targetIdStr,
        oldValues ? JSON.stringify(oldValues) : null,
        newValues ? JSON.stringify(newValues) : null,
        ipAddress || null,
        userAgent || null,
      ]);

      return res.rows[0];
    } catch (err) {
      console.error('[AuditService.logAction] Failed to record audit log:', err.message);
      return null;
    }
  }

  /**
   * Retrieves paginated audit logs with optional filters.
   */
  async getLogs({ limit = 50, offset = 0, targetType = null, targetId = null, actorId = null } = {}) {
    try {
      let sql = 'SELECT * FROM audit_logs WHERE 1=1';
      const params = [];

      if (targetType) {
        params.push(targetType);
        sql += ` AND target_type = $${params.length}`;
      }
      if (targetId) {
        params.push(String(targetId));
        sql += ` AND target_id = $${params.length}`;
      }
      if (actorId) {
        params.push(Number(actorId));
        sql += ` AND actor_id = $${params.length}`;
      }

      sql += ' ORDER BY created_at DESC';
      params.push(limit);
      sql += ` LIMIT $${params.length}`;
      params.push(offset);
      sql += ` OFFSET $${params.length}`;

      const res = await query(sql, params);
      return res.rows || [];
    } catch (err) {
      console.error('[AuditService.getLogs] Error fetching audit logs:', err.message);
      return [];
    }
  }
}

export default new AuditService();
