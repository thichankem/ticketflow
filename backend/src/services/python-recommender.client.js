import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const WORKER_SCRIPT = path.resolve(__dirname, '../../recommender/worker.py');

const ACTION_ROUTES = {
  events: '/recommend/events',
  events_cf: '/recommend/events',
  events_cb: '/recommend/events',
  news: '/recommend/news',
  stars: '/recommend/stars',
};

let cachedPythonExecutable = null;

export function resolvePythonExecutable() {
  if (cachedPythonExecutable) return cachedPythonExecutable;

  const localAppData = process.env.LOCALAPPDATA || '';
  const candidates = [
    process.env.RECOMMENDER_PYTHON,
    'python3',
    'python',
    localAppData ? path.join(localAppData, 'Programs', 'Python', 'Python312', 'python.exe') : null,
    localAppData ? path.join(localAppData, 'Programs', 'Python', 'Python311', 'python.exe') : null,
    localAppData ? path.join(localAppData, 'Programs', 'Python', 'Python313', 'python.exe') : null,
    '/usr/bin/python3',
  ].filter(Boolean);

  for (const candidate of candidates) {
    try {
      if (candidate.includes(path.sep) && !fs.existsSync(candidate)) continue;
      const out = execFileSync(
        candidate,
        ['-c', 'import sys, numpy; print(sys.executable)'],
        { encoding: 'utf8', timeout: 3000, stdio: ['ignore', 'pipe', 'pipe'] }
      ).trim();
      if (out && !out.toLowerCase().includes('windowsapps')) {
        cachedPythonExecutable = out;
        return out;
      }
    } catch {
      // Try next candidate
    }
  }

  throw new Error('Python >=3.11 with numpy is required for TicketFlow Recommender but was not found.');
}

/**
 * Merges Python-scored ID entries back onto full domain objects in O(N).
 */
export function mergeScoredItems(items = [], scoredEntries = []) {
  const byId = new Map();
  for (const item of items) {
    if (item?.id != null) byId.set(Number(item.id), item);
  }
  const merged = [];
  for (const entry of scoredEntries) {
    const base = byId.get(Number(entry.id));
    if (!base) continue;
    const { id: _scoredId, ...metrics } = entry;
    merged.push({ ...base, ...metrics });
  }
  return merged;
}

class PythonRecommenderClient {
  constructor() {
    this.proc = null;
    this.rl = null;
    this.readyPromise = null;
    this.nextSeq = 1;
    this.pending = new Map();
  }

  _getServiceBaseUrl() {
    const raw = process.env.RECOMMENDER_INTERNAL_URL || process.env.RECOMMENDER_URL || '';
    return raw ? raw.replace(/\/+$/, '') : '';
  }

  getStatus() {
    const url = this._getServiceBaseUrl();
    if (url) {
      return { engine: 'python', mode: 'http', url, ready: true };
    }
    return {
      engine: 'python',
      mode: 'stdio_worker',
      ready: Boolean(this.proc && !this.proc.killed),
      pid: this.proc?.pid || null,
    };
  }

  async _callHttp(baseUrl, action, payload, timeoutMs) {
    const route = ACTION_ROUTES[action] || '/recommend/events';
    const body = action === 'events_cf'
      ? { ...payload, mode: 'collaborative' }
      : action === 'events_cb'
        ? { ...payload, mode: 'content_based' }
        : payload;

    const res = await fetch(`${baseUrl}${route}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`Python recommender HTTP ${res.status}: ${errText}`);
    }
    return res.json();
  }

  _ensureWorker() {
    if (this.proc && !this.proc.killed && this.readyPromise) {
      return this.readyPromise;
    }

    const pythonBin = resolvePythonExecutable();
    this.readyPromise = new Promise((resolveReady, rejectReady) => {
      const child = spawn(pythonBin, ['-u', WORKER_SCRIPT], {
        stdio: ['pipe', 'pipe', 'pipe'],
        windowsHide: true,
      });

      let settledReady = false;
      const rl = readline.createInterface({ input: child.stdout, crlfDelay: Infinity });
      this.proc = child;
      this.rl = rl;

      let stderrBuf = '';
      child.stderr.on('data', (chunk) => {
        stderrBuf = `${stderrBuf}${chunk.toString()}`.slice(-2000);
      });

      const startupTimer = setTimeout(() => {
        if (!settledReady) {
          settledReady = true;
          this.shutdown();
          rejectReady(new Error(`Python recommender startup timeout. ${stderrBuf}`));
        }
      }, 8000);
      startupTimer.unref();

      rl.on('line', (line) => {
        const trimmed = line.trim();
        if (!trimmed) return;
        let msg;
        try {
          msg = JSON.parse(trimmed);
        } catch {
          return;
        }

        if (!settledReady && msg.ready) {
          settledReady = true;
          clearTimeout(startupTimer);
          resolveReady();
          return;
        }

        const pendingReq = this.pending.get(String(msg.id));
        if (!pendingReq) return;
        this.pending.delete(String(msg.id));
        clearTimeout(pendingReq.timer);

        if (msg.ok) {
          pendingReq.resolve(msg.data);
        } else {
          pendingReq.reject(new Error(msg.error || 'Python recommender execution error'));
        }
      });

      child.on('exit', (code, signal) => {
        clearTimeout(startupTimer);
        const reason = new Error(`Python recommender worker exited (${signal || code}). ${stderrBuf}`);
        if (!settledReady) {
          settledReady = true;
          rejectReady(reason);
        }
        for (const [id, entry] of this.pending.entries()) {
          clearTimeout(entry.timer);
          entry.reject(reason);
          this.pending.delete(id);
        }
        this.proc = null;
        this.rl = null;
        this.readyPromise = null;
      });
    });

    return this.readyPromise;
  }

  async invoke(action, payload, timeoutMs = 8000) {
    const baseUrl = this._getServiceBaseUrl();
    if (baseUrl) {
      return this._callHttp(baseUrl, action, payload, timeoutMs);
    }

    await this._ensureWorker();
    const id = String(this.nextSeq++);

    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`Python recommender timed out on action "${action}" after ${timeoutMs}ms`));
      }, timeoutMs);
      timer.unref();

      this.pending.set(id, { resolve, reject, timer });
      try {
        this.proc.stdin.write(`${JSON.stringify({ id, action, payload })}\n`);
      } catch (err) {
        clearTimeout(timer);
        this.pending.delete(id);
        reject(err);
      }
    });
  }

  recommendEvents(payload) {
    return this.invoke('events', payload);
  }

  recommendNews(payload) {
    return this.invoke('news', payload);
  }

  recommendStars(payload) {
    return this.invoke('stars', payload);
  }

  shutdown() {
    for (const [id, entry] of this.pending.entries()) {
      clearTimeout(entry.timer);
      entry.reject(new Error('Python recommender shutting down'));
      this.pending.delete(id);
    }
    try {
      this.rl?.close();
    } catch {}
    if (this.proc && !this.proc.killed) {
      try {
        this.proc.stdin?.end();
        this.proc.kill();
      } catch {}
    }
    this.proc = null;
    this.rl = null;
    this.readyPromise = null;
  }
}

const pythonRecommender = new PythonRecommenderClient();
process.on('exit', () => pythonRecommender.shutdown());

export default pythonRecommender;
