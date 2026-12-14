import cluster from 'node:cluster';

/**
 * Bounded in-process TTL micro-cache with single-flight stampede protection
 * and Node cluster IPC invalidation fan-out.
 */
export class ShortTtlCache {
  constructor({ maxEntries = 200 } = {}) {
    this.maxEntries = maxEntries;
    this.entries = new Map();
    this.inflight = new Map();
    this.hits = 0;
    this.misses = 0;
  }

  get(key) {
    const entry = this.entries.get(key);
    if (!entry) return undefined;
    if (entry.expiresAt <= Date.now()) {
      this.entries.delete(key);
      return undefined;
    }
    // Refresh insertion order for lightweight LRU behavior
    this.entries.delete(key);
    this.entries.set(key, entry);
    this.hits += 1;
    return entry.value;
  }

  set(key, value, ttlMs = 5000) {
    if (ttlMs <= 0) return value;
    if (this.entries.has(key)) {
      this.entries.delete(key);
    } else if (this.entries.size >= this.maxEntries) {
      const oldestKey = this.entries.keys().next().value;
      if (oldestKey !== undefined) this.entries.delete(oldestKey);
    }
    this.entries.set(key, { value, expiresAt: Date.now() + ttlMs });
    return value;
  }

  /**
   * Coalesces concurrent misses for the same key into a single upstream compute call.
   */
  async getOrCompute(key, ttlMs, computeFn) {
    const cached = this.get(key);
    if (cached !== undefined) return cached;

    if (this.inflight.has(key)) {
      this.hits += 1;
      return this.inflight.get(key);
    }

    this.misses += 1;
    const promise = (async () => {
      try {
        const result = await computeFn();
        this.set(key, result, ttlMs);
        return result;
      } finally {
        this.inflight.delete(key);
      }
    })();

    this.inflight.set(key, promise);
    return promise;
  }

  invalidateLocalPrefix(prefix) {
    if (!prefix) {
      this.entries.clear();
      return;
    }
    for (const key of this.entries.keys()) {
      if (key.startsWith(prefix)) {
        this.entries.delete(key);
      }
    }
  }

  invalidatePrefix(prefix, broadcast = true) {
    this.invalidateLocalPrefix(prefix);
    if (broadcast && cluster.isWorker && typeof process.send === 'function') {
      try {
        process.send({ type: 'tf:cache:invalidate', prefix });
      } catch {
        // Ignore IPC errors during worker teardown
      }
    }
  }

  getStats() {
    return {
      size: this.entries.size,
      maxEntries: this.maxEntries,
      inflight: this.inflight.size,
      hits: this.hits,
      misses: this.misses,
    };
  }
}

export const appCache = new ShortTtlCache({ maxEntries: 250 });

if (cluster.isWorker) {
  process.on('message', (msg) => {
    if (msg && msg.type === 'tf:cache:invalidate') {
      appCache.invalidateLocalPrefix(msg.prefix);
    }
  });
}

export function attachClusterCacheRelay(clusterModule) {
  clusterModule.on('message', (worker, msg) => {
    if (!msg || msg.type !== 'tf:cache:invalidate') return;
    for (const id of Object.keys(clusterModule.workers || {})) {
      const target = clusterModule.workers[id];
      if (target && target.id !== worker.id && target.isConnected()) {
        try {
          target.send(msg);
        } catch {
          // Ignore disconnected sibling worker
        }
      }
    }
  });
}
