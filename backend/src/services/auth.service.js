import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/token.js';
import { httpError } from '../utils/http.js';
import starsService from './stars.service.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_COMPLEXITY = /(?=.*[a-zA-Z])(?=.*[0-9])/;

export function isProduction() {
  return process.env.NODE_ENV === 'production';
}

export function isDemoUsersAllowed() {
  if (isProduction()) return false;
  return process.env.ENABLE_DEMO_USERS === 'true' || process.env.NODE_ENV === 'test';
}

const buildAuthResult = (user) => {
  const tokenPayload = { id: user.id, email: user.email, role: user.role, account_id: user.account_id, type: 'access' };
  return {
    user,
    token: generateAccessToken(tokenPayload),
    refreshToken: generateRefreshToken({ id: user.id, type: 'refresh' }),
  };
};

class AuthService {
  async register({ name, email, password, phone }) {
    if (!email || typeof email !== 'string') throw httpError(400, 'Valid email address is required', 'VALIDATION_FAILED');
    const normalizedEmail = email.toLowerCase().trim();
    if (!EMAIL_REGEX.test(normalizedEmail)) throw httpError(400, 'Invalid email format', 'VALIDATION_FAILED');

    const existing = await query('SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1', [normalizedEmail]);
    if (existing.rowCount > 0) throw httpError(409, 'Email already registered');

    if (!password || typeof password !== 'string' || password.length < 8 || !PASSWORD_COMPLEXITY.test(password)) {
      throw httpError(400, 'Password must be at least 8 characters long and contain both letters and numbers', 'VALIDATION_FAILED');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const sanitizedPhone = phone ? String(phone).trim() : '';

    try {
      const res = await query(
        `INSERT INTO users (first_name, last_name, email, password, role, phone, created_at, updated_at)
         VALUES ($1, '', $2, $3, 'ATTENDEE', $4, NOW(), NOW())
         RETURNING id, first_name, last_name, email, role, account_id, phone`,
        [name || normalizedEmail, normalizedEmail, passwordHash, sanitizedPhone]
      );
      const user = res.rows[0];
      user.name = user.first_name || user.email;
      user.phone = user.phone || '';

      if (!user.account_id) {
        try {
          const accRes = await query(
            `INSERT INTO accounts (name, email, short_id, currency_code, timezone, created_at, updated_at) VALUES ($1, $2, $3, 'VND', 'UTC', NOW(), NOW()) RETURNING id`,
            [name || normalizedEmail, normalizedEmail, `acc_${Date.now()}`]
          );
          if (accRes.rowCount > 0) {
            user.account_id = Number(accRes.rows[0].id);
            await query('UPDATE users SET account_id = $1 WHERE id = $2', [user.account_id, user.id]);
          } else {
            user.account_id = Number(user.id) * 10;
          }
        } catch {
          user.account_id = Number(user.id) * 10;
        }
      }

      return buildAuthResult(user);
    } catch (err) {
      if (err.statusCode) throw err;
      throw httpError(500, 'Database connection error. Unable to complete registration.');
    }
  }

  async login({ email, password }) {
    const normalizedEmail = String(email || '').toLowerCase().trim();
    let res;
    try {
      res = await query(
        `SELECT id, first_name, last_name, email, password, role, account_id, phone,
                COALESCE(avatar_url, '') AS avatar_url,
                COALESCE(description, '') AS description,
                COALESCE(is_suspended, false) AS is_suspended,
                deleted_at,
                (deleted_at IS NULL AND COALESCE(is_suspended, false) = false) AS is_active,
                COALESCE(NULLIF(TRIM(CONCAT(first_name, ' ', last_name)), ''), email) AS name
         FROM users WHERE LOWER(email) = $1 LIMIT 1`,
        [normalizedEmail]
      );
    } catch {
      throw httpError(500, 'Database connection error. Please try again later.');
    }

    if (res.rowCount === 0) throw httpError(401, 'Account does not exist', 'AUTH_TOKEN_INVALID');

    const user = res.rows[0];
    if (user.is_suspended || user.is_active === false || user.deleted_at) {
      throw httpError(401, 'Account is suspended or locked', 'AUTH_TOKEN_INVALID');
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) throw httpError(401, 'Invalid password', 'AUTH_TOKEN_INVALID');

    return buildAuthResult({
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || '',
      role: user.role,
      account_id: user.account_id,
      avatar_url: user.avatar_url || '',
      description: user.description || '',
    });
  }

  async refreshToken(token) {
    if (!token) throw httpError(401, 'Refresh token is required', 'AUTH_TOKEN_INVALID');
    try {
      const decoded = verifyRefreshToken(token);
      const user = await this.getUserById(decoded.id);
      if (user.is_suspended || user.is_active === false) {
        throw httpError(401, 'Account is suspended', 'AUTH_TOKEN_INVALID');
      }
      return buildAuthResult(user);
    } catch {
      throw httpError(401, 'Invalid or expired refresh token', 'AUTH_TOKEN_INVALID');
    }
  }

  async getUserById(id) {
    let res;
    try {
      res = await query(
        `SELECT id, first_name, last_name, email, role, account_id, phone,
                COALESCE(avatar_url, '') AS avatar_url,
                COALESCE(description, '') AS description,
                COALESCE(is_suspended, false) AS is_suspended,
                (deleted_at IS NULL AND COALESCE(is_suspended, false) = false) AS is_active,
                COALESCE(NULLIF(TRIM(CONCAT(first_name, ' ', last_name)), ''), email) AS name
         FROM users WHERE id = $1 LIMIT 1`,
        [Number(id)]
      );
    } catch {
      throw httpError(500, 'Database connection error');
    }

    if (res.rowCount === 0) throw httpError(404, 'User not found');
    const u = res.rows[0];
    return {
      id: Number(u.id),
      name: u.name,
      email: u.email,
      phone: u.phone || '',
      role: u.role,
      account_id: u.account_id ? Number(u.account_id) : null,
      avatar_url: u.avatar_url || '',
      description: u.description || '',
      is_suspended: Boolean(u.is_suspended),
      is_active: Boolean(u.is_active),
    };
  }

  async updateProfile(userId, { name, email, phone, avatar_url, description, cover_url, genre, location, quote, website, office } = {}) {
    const numId = Number(userId);
    if (!name && !email && phone === undefined && avatar_url === undefined && description === undefined && !cover_url && !genre && !location && !quote && !website && !office) {
      throw httpError(400, 'At least one field is required to update profile');
    }

    let normalizedEmail;
    if (email) {
      normalizedEmail = email.toLowerCase().trim();
      if (!EMAIL_REGEX.test(normalizedEmail)) throw httpError(400, 'Invalid email format');
      const existing = await query('SELECT id FROM users WHERE LOWER(email) = $1 AND id != $2 LIMIT 1', [normalizedEmail, numId]);
      if (existing.rowCount > 0) throw httpError(409, 'Email is already in use by another account');
    }

    const sanitizedPhone = phone !== undefined ? String(phone).trim() : null;
    const sanitizedAvatar = avatar_url !== undefined ? String(avatar_url).trim() : null;
    const sanitizedDesc = description !== undefined ? String(description).trim() : null;

    const res = await query(
      `UPDATE users
       SET first_name = COALESCE($1, first_name),
           last_name = CASE WHEN $1::text IS NOT NULL THEN '' ELSE last_name END,
           email = COALESCE($2, email),
           phone = COALESCE($3, phone), avatar_url = COALESCE($4, avatar_url),
           description = COALESCE($5, description), updated_at = NOW()
       WHERE id = $6
       RETURNING id, first_name, last_name, email, role, account_id, phone, avatar_url, description, is_suspended`,
      [name ? String(name).trim() : null, normalizedEmail || null, sanitizedPhone, sanitizedAvatar, sanitizedDesc, numId]
    );
    if (res.rowCount === 0) throw httpError(404, 'User not found');

    const u = res.rows[0];
    if (u.role === 'ORGANIZER' && u.account_id) {
      await query(
        `UPDATE organizers SET name = COALESCE($1, name), email = COALESCE($2, email), phone = COALESCE($3, phone),
         description = COALESCE($4, description), avatar_url = COALESCE($5, avatar_url), updated_at = NOW() WHERE account_id = $6`,
        [name ? String(name).trim() : null, normalizedEmail || null, sanitizedPhone, sanitizedDesc, sanitizedAvatar, u.account_id]
      ).catch(() => {});

      await starsService
        .updateStarByOrganizerAccount(u.account_id, {
          name: u.first_name || name,
          email: u.email,
          phone: sanitizedPhone ?? undefined,
          avatar_url: sanitizedAvatar ?? undefined,
          cover_url,
          description: sanitizedDesc ?? undefined,
          genre,
          location,
          quote,
          website,
          office,
        })
        .catch(() => {});
    }

    return {
      id: Number(u.id),
      name: u.first_name || u.email,
      email: u.email,
      phone: u.phone || '',
      role: u.role,
      account_id: u.account_id ? Number(u.account_id) : null,
      avatar_url: u.avatar_url || '',
      description: u.description || '',
      is_suspended: Boolean(u.is_suspended),
    };
  }

  async changePassword(userId, payload = {}) {
    const numId = Number(userId);
    const current_password = payload.current_password || payload.currentPassword;
    const new_password = payload.new_password || payload.newPassword;
    if (!current_password || !new_password) throw httpError(400, 'Current password and new password are required');
    if (typeof new_password !== 'string' || new_password.length < 8 || !PASSWORD_COMPLEXITY.test(new_password)) {
      throw httpError(400, 'New password must be at least 8 characters long and contain both letters and numbers');
    }

    const res = await query('SELECT password FROM users WHERE id = $1 LIMIT 1', [numId]);
    if (res.rowCount === 0) throw httpError(404, 'User not found');

    const valid = await bcrypt.compare(current_password, res.rows[0].password);
    if (!valid) throw httpError(400, 'Current password is incorrect');

    const newHash = await bcrypt.hash(new_password, 10);
    await query('UPDATE users SET password = $1, updated_at = NOW() WHERE id = $2', [newHash, numId]);
    return { success: true, message: 'Password changed successfully' };
  }
}

export default new AuthService();
