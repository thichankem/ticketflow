import authService from '../services/auth.service.js';
import { decodeToken } from '../utils/token.js';

export const activeUserSessions = new Map();

export const recordUserActivity = (userId) => {
  if (userId) activeUserSessions.set(Number(userId), Date.now());
};

export const isUserActiveOnline = (userId, timeoutMs = 5 * 60 * 1000) => {
  const lastTime = activeUserSessions.get(Number(userId));
  return Boolean(lastTime && Date.now() - lastTime < timeoutMs);
};

async function resolveRequestUser(req) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return { status: 'missing' };
  }

  const decoded = decodeToken(authHeader.substring(7));
  if (!decoded || !decoded.id) {
    return { status: 'invalid' };
  }

  const user = await authService.getUserById(decoded.id);
  if (!user || user.is_active === false) {
    return { status: 'suspended' };
  }

  recordUserActivity(user.id);
  return { status: 'ok', user };
}

export const authenticateToken = async (req, res, next) => {
  try {
    const result = await resolveRequestUser(req);
    if (result.status !== 'ok') {
      const messages = {
        missing: 'Unauthorized: Missing or invalid token',
        invalid: 'Unauthorized: Invalid or expired access token',
        suspended: 'Unauthorized: Account suspended or non-existent',
      };
      return res.status(401).json({
        error: messages[result.status] || 'Unauthorized',
        code: 'AUTH_TOKEN_INVALID',
        details: null,
      });
    }
    req.user = result.user;
    return next();
  } catch {
    return res.status(401).json({
      error: 'Unauthorized: User lookup failed',
      code: 'AUTH_TOKEN_INVALID',
      details: null,
    });
  }
};

export const optionalAuthenticateToken = async (req, _res, next) => {
  try {
    const result = await resolveRequestUser(req);
    if (result.status === 'ok') {
      req.user = result.user;
    }
  } catch {
    // Optional auth ignores lookup errors
  }
  return next();
};
