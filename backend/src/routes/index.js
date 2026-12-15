import cluster from 'node:cluster';
import { Router } from 'express';
import { pingDb, getPoolStats } from '../config/db.js';
import { appCache } from '../utils/cache.js';
import pythonRecommender from '../services/python-recommender.client.js';
import authRoutes from './auth.routes.js';
import eventsRoutes from './events.routes.js';
import ordersRoutes from './orders.routes.js';
import adminRoutes from './admin.routes.js';
import locationRoutes from './location.routes.js';
import cronRoutes from './cron.routes.js';
import reportsRoutes from './reports.routes.js';
import newsRoutes from './news.routes.js';
import starsRoutes from './stars.routes.js';
import aiRoutes from './ai.routes.js';
import ordersController from '../controllers/orders.controller.js';
import { optionalAuthenticateToken } from '../middleware/auth.middleware.js';
import { orderReservationRateLimiter, apiReadRateLimiter } from '../middleware/rate-limiter.middleware.js';

const apiRouter = Router();

apiRouter.get('/health', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    ok: true,
    status: 'UP',
    pid: process.pid,
    workerId: cluster.worker?.id || 0,
    uptimeSec: Math.round(process.uptime()),
    memoryMB: Math.round(process.memoryUsage().rss / (1024 * 1024)),
    cache: appCache.getStats(),
    recommender: pythonRecommender.getStatus(),
  });
});

apiRouter.get('/ready', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const db = await pingDb();
    return res.status(200).json({
      ok: true,
      status: 'READY',
      db: 'CONNECTED',
      dbLatencyMs: db.latencyMs,
      pool: getPoolStats(),
      pid: process.pid,
      workerId: cluster.worker?.id || 0,
    });
  } catch (err) {
    return res.status(503).json({
      ok: false,
      status: 'NOT_READY',
      db: 'DISCONNECTED',
      error: err.message,
      pool: getPoolStats(),
      pid: process.pid,
      workerId: cluster.worker?.id || 0,
    });
  }
});

apiRouter.use(apiReadRateLimiter);

apiRouter.use('/auth', authRoutes);
apiRouter.use('/events', eventsRoutes);
apiRouter.use('/orders', ordersRoutes);
apiRouter.use('/admin', adminRoutes);
apiRouter.use('/reports', reportsRoutes);
apiRouter.use('/news', newsRoutes);
apiRouter.use('/stars', starsRoutes);
apiRouter.use('/location', locationRoutes);
apiRouter.use('/cron', cronRoutes);
apiRouter.use('/ai', aiRoutes);

// Compatibility route: /api/public/events/:id/order
apiRouter.post('/public/events/:id/order', orderReservationRateLimiter, optionalAuthenticateToken, ordersController.reserve);

export default apiRouter;
