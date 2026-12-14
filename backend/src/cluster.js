import './config/env.js';
import cluster from 'node:cluster';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { attachClusterCacheRelay } from './utils/cache.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const cpuCount = typeof os.availableParallelism === 'function'
  ? os.availableParallelism()
  : os.cpus().length;
const requestedWorkers = parseInt(process.env.CLUSTER_WORKERS || '0', 10);
const WORKER_COUNT = requestedWorkers > 0
  ? requestedWorkers
  : Math.min(4, Math.max(2, cpuCount));

if (cluster.isPrimary) {
  // Deterministic round-robin distribution across workers on all OSes including Windows
  cluster.schedulingPolicy = cluster.SCHED_RR;
  cluster.setupPrimary({
    exec: path.join(__dirname, 'server.js'),
  });

  attachClusterCacheRelay(cluster);

  // Relay active-user presence updates between workers
  cluster.on('message', (sender, msg) => {
    if (!msg || (msg.type !== 'tf:user:active' && msg.type !== 'tf:user:logout')) return;
    for (const id of Object.keys(cluster.workers || {})) {
      const target = cluster.workers[id];
      if (target && target.id !== sender.id && target.isConnected()) {
        try {
          target.send(msg);
        } catch {
          // Ignore disconnected sibling
        }
      }
    }
  });

  let shuttingDown = false;
  const recentExits = [];

  const spawnWorker = () => {
    cluster.fork({
      ...process.env,
      CLUSTER_WORKERS: String(WORKER_COUNT),
    });
  };

  console.log(`[Ticketflow Cluster] Primary pid=${process.pid} starting ${WORKER_COUNT} load-balanced workers...`);
  for (let i = 0; i < WORKER_COUNT; i += 1) {
    spawnWorker();
  }

  cluster.on('exit', (worker, code, signal) => {
    if (shuttingDown) return;
    console.warn(`[Ticketflow Cluster] Worker #${worker.id} (pid=${worker.process.pid}) exited (${signal || code}).`);
    const now = Date.now();
    while (recentExits.length > 0 && now - recentExits[0] > 30000) recentExits.shift();
    recentExits.push(now);
    if (recentExits.length > WORKER_COUNT * 4) {
      console.error('[Ticketflow Cluster] Crash loop detected; halting worker respawn.');
      return;
    }
    setTimeout(() => {
      if (!shuttingDown) spawnWorker();
    }, 300);
  });

  const drainCluster = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`[Ticketflow Cluster] Received ${signal}, gracefully shutting down workers...`);
    for (const id of Object.keys(cluster.workers || {})) {
      cluster.workers[id]?.process.kill(signal);
    }
    const timer = setTimeout(() => process.exit(0), 9000);
    timer.unref();
  };

  process.on('SIGTERM', () => drainCluster('SIGTERM'));
  process.on('SIGINT', () => drainCluster('SIGINT'));
} else {
  await import('./server.js');
}
