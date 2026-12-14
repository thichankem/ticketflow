import cluster from 'node:cluster';
import app from './app.js';
import { closePool } from './config/db.js';

const PORT = process.env.PORT || 3000;

process.on('uncaughtException', (err) => {
  console.error('[UNCAUGHT_EXCEPTION]', err);
});

process.on('unhandledRejection', (reason) => {
  console.error('[UNHANDLED_REJECTION]', reason);
});

const server = app.listen(PORT, '0.0.0.0', () => {
  const roleTag = cluster.isWorker ? `worker#${cluster.worker.id}` : 'single';
  console.log(`[Ticketflow Backend] (${roleTag}, pid=${process.pid}) Express server running at http://localhost:${PORT}`);
  console.log(`[Ticketflow Backend] API available at http://localhost:${PORT}/api`);
});

// Prevent premature keep-alive socket close behind reverse proxies / load balancers
server.keepAliveTimeout = 65000;
server.headersTimeout = 66000;

let isShuttingDown = false;
const shutdown = (signal) => {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(`[Ticketflow Backend] Received ${signal}, draining connections...`);

  const forceTimer = setTimeout(() => {
    console.error('[Ticketflow Backend] Forced exit after drain timeout');
    process.exit(1);
  }, 8000);
  forceTimer.unref();

  server.close(async () => {
    await closePool().catch(() => {});
    clearTimeout(forceTimer);
    process.exit(0);
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

export default server;
