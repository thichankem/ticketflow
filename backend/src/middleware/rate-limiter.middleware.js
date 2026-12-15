import rateLimit from 'express-rate-limit';

const isProduction = process.env.NODE_ENV === 'production';
// Rate limiting can only be switched off outside production, so a leftover
// DISABLE_RATE_LIMIT=true in a deployment cannot silently remove brute-force protection.
const isTest =
  process.env.NODE_ENV === 'test' || (process.env.DISABLE_RATE_LIMIT === 'true' && !isProduction);

export const authRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: isTest ? 1000 : 20,
  skip: () => isTest,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too Many Requests' },
});

export const orderReservationRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: isTest ? 1000 : 25,
  skip: () => isTest,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too Many Requests: Rate limit exceeded on reservations' },
});

export const aiChatRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: isTest ? 1000 : 30,
  skip: () => isTest,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Bạn đang gửi quá nhiều câu hỏi liên tiếp, vui lòng thử lại sau ít giây.' },
});

export const apiReadRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: isTest ? 10000 : 600,
  skip: () => isTest,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too Many Requests: API rate limit exceeded' },
});

export default {
  authRateLimiter,
  orderReservationRateLimiter,
  aiChatRateLimiter,
  apiReadRateLimiter,
};
