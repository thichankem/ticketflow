import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendDir = path.resolve(__dirname, '../..');
const pgDataDir = path.resolve(process.env.PGDATA_LOCAL || path.resolve(__dirname, '../.pgdata'));
const logFile = path.join(os.tmpdir(), 'ticketflow-local-postgres.log');

dotenv.config({ path: path.join(backendDir, '.env') });
dotenv.config();

function parseConnectionSettings() {
  let host = process.env.DB_HOST || '127.0.0.1';
  let port = Number(process.env.DB_PORT || 5432);
  let database = process.env.DB_DATABASE || process.env.DB_NAME || 'ticketflow';
  let user = process.env.DB_USERNAME || process.env.DB_USER || 'postgres';
  let password = process.env.DB_PASSWORD || 'postgres';

  if (process.env.DATABASE_URL) {
    try {
      const parsed = new URL(process.env.DATABASE_URL);
      host = parsed.hostname || host;
      port = Number(parsed.port || port);
      database = parsed.pathname.replace(/^\//, '') || database;
      user = decodeURIComponent(parsed.username || user);
      password = decodeURIComponent(parsed.password || password);
    } catch {
      // Fallback to individual DB_* vars
    }
  }

  return { host, port, database, user, password };
}

function findPgBinDir() {
  const exeSuffix = process.platform === 'win32' ? '.exe' : '';
  const candidates = [];

  if (process.env.PG_BIN) candidates.push(process.env.PG_BIN);
  for (const dir of (process.env.PATH || '').split(path.delimiter)) {
    if (dir) candidates.push(dir);
  }
  if (process.platform === 'win32') {
    for (const ver of ['18', '17', '16', '15', '14']) {
      candidates.push(`C:\\Program Files\\PostgreSQL\\${ver}\\bin`);
    }
  } else {
    candidates.push('/usr/lib/postgresql/17/bin', '/usr/lib/postgresql/16/bin', '/opt/homebrew/opt/postgresql@17/bin');
  }

  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, `pg_ctl${exeSuffix}`)) && fs.existsSync(path.join(dir, `psql${exeSuffix}`))) {
      return dir;
    }
  }

  throw new Error(
    'Could not locate PostgreSQL binaries (pg_ctl, initdb, psql). Set PG_BIN or install PostgreSQL 15+.'
  );
}

function pgTool(binDir, name) {
  const ext = process.platform === 'win32' ? '.exe' : '';
  return path.join(binDir, `${name}${ext}`);
}

function isPgReady(binDir, host, port) {
  try {
    execFileSync(pgTool(binDir, 'pg_isready'), ['-h', host, '-p', String(port)], {
      stdio: 'ignore',
    });
    return true;
  } catch {
    return false;
  }
}

function runPsql(binDir, { host, port, user, password, database = 'postgres', sql }) {
  return execFileSync(
    pgTool(binDir, 'psql'),
    ['-h', host, '-p', String(port), '-U', user, '-d', database, '-tAc', sql],
    {
      encoding: 'utf8',
      env: { ...process.env, PGPASSWORD: password },
    }
  ).trim();
}

function ensureInitDb(binDir, { port }) {
  if (fs.existsSync(path.join(pgDataDir, 'PG_VERSION'))) {
    return;
  }

  fs.mkdirSync(pgDataDir, { recursive: true });
  const pwFile = path.join(os.tmpdir(), `tf-pg-pw-${process.pid}.txt`);
  fs.writeFileSync(pwFile, 'postgres\n', 'utf8');

  try {
    console.log(`[LocalDB] Initializing PostgreSQL cluster in ${pgDataDir}...`);
    execFileSync(
      pgTool(binDir, 'initdb'),
      ['-D', pgDataDir, '-U', 'postgres', '-E', 'UTF8', '--locale=C', '--auth=scram-sha-256', `--pwfile=${pwFile}`],
      { stdio: 'inherit' }
    );
  } finally {
    if (fs.existsSync(pwFile)) fs.unlinkSync(pwFile);
  }

  const confPath = path.join(pgDataDir, 'postgresql.conf');
  let conf = fs.readFileSync(confPath, 'utf8');
  conf += `\n# TicketFlow local development overrides\nlisten_addresses = 'localhost'\nport = ${port}\nmax_connections = 100\nlogging_collector = off\n`;
  fs.writeFileSync(confPath, conf, 'utf8');
}

function startLocalCluster(binDir, cfg) {
  if (!['localhost', '127.0.0.1', '::1'].includes(cfg.host)) {
    throw new Error(`Refusing to start local cluster when target host is non-local (${cfg.host}). Update backend/.env for local DB first.`);
  }

  if (isPgReady(binDir, cfg.host, cfg.port)) {
    console.log(`[LocalDB] PostgreSQL is already running at ${cfg.host}:${cfg.port}.`);
    ensureRoleAndDatabase(binDir, cfg);
    return;
  }

  ensureInitDb(binDir, cfg);

  // Remove any legacy postgres.log inside pgDataDir so crash-recovery SyncDataDirectory never hits a Windows sharing violation
  const legacyInternalLog = path.join(pgDataDir, 'postgres.log');
  if (fs.existsSync(legacyInternalLog)) {
    try {
      fs.unlinkSync(legacyInternalLog);
    } catch {
      // Ignore if currently held by another process
    }
  }

  const pidFile = path.join(pgDataDir, 'postmaster.pid');
  let alreadyRunning = false;
  if (fs.existsSync(pidFile)) {
    try {
      execFileSync(pgTool(binDir, 'pg_ctl'), ['-D', pgDataDir, 'status'], { stdio: 'ignore' });
      alreadyRunning = true;
    } catch {
      console.log('[LocalDB] Cleaning up stale postmaster.pid...');
      fs.unlinkSync(pidFile);
    }
  }

  if (alreadyRunning) {
    console.log(`[LocalDB] PostgreSQL is starting on ${cfg.host}:${cfg.port}; waiting until ready...`);
    const deadline = Date.now() + 30000;
    while (!isPgReady(binDir, cfg.host, cfg.port)) {
      if (Date.now() > deadline) {
        throw new Error(`Timed out waiting for PostgreSQL on ${cfg.host}:${cfg.port}`);
      }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 250);
    }
  } else {
    console.log(`[LocalDB] Starting PostgreSQL cluster on ${cfg.host}:${cfg.port}...`);
    execFileSync(
      pgTool(binDir, 'pg_ctl'),
      ['-D', pgDataDir, '-l', logFile, '-o', `-p ${cfg.port}`, '-w', 'start'],
      { stdio: 'inherit' }
    );
  }

  ensureRoleAndDatabase(binDir, cfg);
  console.log(`[LocalDB] Ready: postgresql://${cfg.user}:***@${cfg.host}:${cfg.port}/${cfg.database}`);
}

function ensureRoleAndDatabase(binDir, cfg) {
  const adminUser = 'postgres';
  const adminPass = cfg.user === 'postgres' ? cfg.password : (process.env.PGPASSWORD || 'postgres');
  const safeDb = cfg.database.replace(/"/g, '""');
  const safeUser = cfg.user.replace(/"/g, '""');
  const safePass = cfg.password.replace(/'/g, "''");

  if (cfg.user !== 'postgres') {
    const roleExists = runPsql(binDir, {
      host: cfg.host,
      port: cfg.port,
      user: adminUser,
      password: adminPass,
      sql: `SELECT 1 FROM pg_roles WHERE rolname = '${safeUser}';`,
    });
    if (roleExists !== '1') {
      runPsql(binDir, {
        host: cfg.host,
        port: cfg.port,
        user: adminUser,
        password: adminPass,
        sql: `CREATE ROLE "${safeUser}" WITH LOGIN SUPERUSER PASSWORD '${safePass}';`,
      });
    }
  }

  const dbExists = runPsql(binDir, {
    host: cfg.host,
    port: cfg.port,
    user: adminUser,
    password: adminPass,
    sql: `SELECT 1 FROM pg_database WHERE datname = '${safeDb}';`,
  });

  if (dbExists !== '1') {
    console.log(`[LocalDB] Creating database "${cfg.database}"...`);
    runPsql(binDir, {
      host: cfg.host,
      port: cfg.port,
      user: adminUser,
      password: adminPass,
      sql: `CREATE DATABASE "${safeDb}" OWNER "${safeUser}" ENCODING 'UTF8';`,
    });
  }
}

function stopLocalCluster(binDir) {
  if (!fs.existsSync(path.join(pgDataDir, 'PG_VERSION'))) {
    console.log('[LocalDB] No local cluster initialized in .pgdata.');
    return;
  }
  try {
    execFileSync(pgTool(binDir, 'pg_ctl'), ['-D', pgDataDir, '-m', 'fast', 'stop'], { stdio: 'inherit' });
  } catch {
    console.log('[LocalDB] Local cluster is not currently running.');
  }
}

function runLocalClusterForeground(binDir, cfg) {
  if (!['localhost', '127.0.0.1', '::1'].includes(cfg.host)) {
    throw new Error(`Refusing to start local cluster when target host is non-local (${cfg.host}). Update backend/.env for local DB first.`);
  }
  ensureInitDb(binDir, cfg);

  const pidFile = path.join(pgDataDir, 'postmaster.pid');
  if (fs.existsSync(pidFile)) {
    try {
      execFileSync(pgTool(binDir, 'pg_ctl'), ['-D', pgDataDir, 'status'], { stdio: 'ignore' });
      console.log(`[LocalDB] PostgreSQL is already running at ${cfg.host}:${cfg.port}.`);
      ensureRoleAndDatabase(binDir, cfg);
      return;
    } catch {
      console.log('[LocalDB] Cleaning up stale postmaster.pid...');
      fs.unlinkSync(pidFile);
    }
  }

  console.log(`[LocalDB] Running PostgreSQL foreground on ${cfg.host}:${cfg.port}...`);
  const pgToolExe = pgTool(binDir, 'postgres');
  execFileSync(pgToolExe, ['-D', pgDataDir, '-p', String(cfg.port)], {
    stdio: 'inherit',
  });
}

async function main() {
  const cmd = process.argv[2] || 'status';
  const binDir = findPgBinDir();
  const cfg = parseConnectionSettings();

  if (cmd === 'init') {
    ensureInitDb(binDir, cfg);
    return;
  }
  if (cmd === 'start') {
    startLocalCluster(binDir, cfg);
    return;
  }
  if (cmd === 'run') {
    runLocalClusterForeground(binDir, cfg);
    return;
  }
  if (cmd === 'stop') {
    stopLocalCluster(binDir);
    return;
  }
  if (cmd === 'status') {
    const ready = isPgReady(binDir, cfg.host, cfg.port);
    console.log(`[LocalDB] Target ${cfg.host}:${cfg.port}/${cfg.database} -> ${ready ? 'ONLINE' : 'OFFLINE'}`);
    process.exit(ready ? 0 : 1);
  }
  if (cmd === 'setup') {
    startLocalCluster(binDir, cfg);
    execFileSync(process.execPath, [path.resolve(__dirname, '../migrations/run-migrations.js')], {
      cwd: backendDir,
      stdio: 'inherit',
      env: process.env,
    });
    execFileSync(process.execPath, [path.resolve(__dirname, '../seeders/seed.js')], {
      cwd: backendDir,
      stdio: 'inherit',
      env: process.env,
    });
    return;
  }

  console.error(`Unknown command: ${cmd}. Use start | stop | status | init | setup`);
  process.exit(1);
}

main().catch((err) => {
  console.error('[LocalDB ERROR]', err.message);
  process.exit(1);
});
