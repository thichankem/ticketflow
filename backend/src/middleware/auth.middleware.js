import cluster from 'node:cluster';
import authService from '../services/auth.service.js';
import { decodeToken } from '../utils/token.js';

const MAX_SESSION_ENTRIES = 10000;
const SESSION_TTL_MS = 30 * 60 * 1000;

export const activeUserSessions = new Map();

function setLocalActivity(userId, ts = Date.now()) {
  const key = Number(userId);
  if (!key) return;
  if (activeUserSessions.has(key)) {
    activeUserSessions.delete(key);
  } else if (activeUserSessions.size >= MAX_SESSION_ENTRIES) {
    const cutoff = ts - SESSION_TTL_MS;
    for (const [uid, seenAt] of activeUserSessions.entries()) {
      if (seenAt < cutoff || activeUserSessions.size >= MAX_SESSION_ENTRIES) {
        activeUserSessions.delete(uid);
      } else {
        break;
      }
    }
  }
  activeUserSessions.set(key, ts);
}

export const recordUserActivity = (userId) => {
  if (!userId) return;
  const now = Date.now();
  const key = Number(userId);
  const prev = activeUserSessions.get(key) || 0;
  setLocalActivity(key, now);
  // Broadcast across cluster workers at most once per 15s per user to keep IPC cheap
  if (cluster.isWorker && typeof process.send === 'function' && now - prev > 15000) {
    try {
      process.send({ type: 'tf:user:active', userId: key, ts: now });
    } catch {
      // Ignore IPC disconnect errors during shutdown
    }
  }
};

export const clearUserActivity = (userId) => {
  if (!userId) return;
  const key = Number(userId);
  activeUserSessions.delete(key);
  if (cluster.isWorker && typeof process.send === 'function') {
    try {
      process.send({ type: 'tf:user:logout', userId: key });
    } catch {
      // Ignore IPC disconnect errors during shutdown
    }
  }
};

if (cluster.isWorker) {
  process.on('message', (msg) => {
    if (!msg) return;
    if (msg.type === 'tf:user:active') setLocalActivity(msg.userId, msg.ts);
    if (msg.type === 'tf:user:logout') activeUserSessions.delete(Number(msg.userId));
  });
}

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
