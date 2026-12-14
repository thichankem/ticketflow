import pg from 'pg';
import './env.js';

const { Pool } = pg;

const isProduction = process.env.NODE_ENV === 'production';
const connectionString = process.env.DATABASE_URL;

const isLocalHost = Boolean(
  (connectionString &&
    (connectionString.includes('localhost') ||
      connectionString.includes('127.0.0.1') ||
      connectionString.includes('::1'))) ||
  (!connectionString &&
    (!process.env.DB_HOST ||
      ['localhost', '127.0.0.1', '::1'].includes(process.env.DB_HOST)))
);

// Supabase SSL handling:
// Supabase requires SSL encryption. Local Docker/dev (e.g. localhost/pgsql) typically does not.
const requiresSsl =
  process.env.DB_SSL === 'true' ||
  (connectionString &&
    (connectionString.includes('sslmode=require') ||
      connectionString.includes('supabase.co') ||
      connectionString.includes('supabase.com'))) ||
  (isProduction && !isLocalHost && process.env.DB_SSL !== 'false');

const workerCount = Math.max(1, parseInt(process.env.CLUSTER_WORKERS || '1', 10) || 1);
const defaultPoolMax = isProduction
  ? (workerCount > 1 ? String(Math.max(4, Math.floor(40 / workerCount))) : '10')
  : (workerCount > 1 ? String(Math.max(5, Math.floor(60 / workerCount))) : '25');
const configuredPoolMax = parseInt(process.env.DB_POOL_MAX || defaultPoolMax, 10);
const statementTimeoutMs = parseInt(process.env.DB_STATEMENT_TIMEOUT_MS || '15000', 10);

const poolConfig = connectionString
  ? {
      connectionString,
      ssl: requiresSsl ? { rejectUnauthorized: false } : false,
      max: configuredPoolMax,
      idleTimeoutMillis: parseInt(process.env.DB_IDLE_TIMEOUT || '30000', 10),
      connectionTimeoutMillis: parseInt(process.env.DB_CONNECTION_TIMEOUT || '15000', 10),
      statement_timeout: statementTimeoutMs,
      idle_in_transaction_session_timeout: statementTimeoutMs,
      keepAlive: true,
    }
  : {
      host: process.env.DB_HOST || '127.0.0.1',
      port: parseInt(process.env.DB_PORT || '5432', 10),
      database: process.env.DB_DATABASE || process.env.DB_NAME || 'ticketflow',
      user: process.env.DB_USERNAME || process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      ssl: requiresSsl ? { rejectUnauthorized: false } : false,
      max: configuredPoolMax,
      idleTimeoutMillis: parseInt(process.env.DB_IDLE_TIMEOUT || '30000', 10),
      connectionTimeoutMillis: parseInt(process.env.DB_CONNECTION_TIMEOUT || '15000', 10),
      statement_timeout: statementTimeoutMs,
      idle_in_transaction_session_timeout: statementTimeoutMs,
      keepAlive: true,
    };

export const pool = new Pool(poolConfig);

// Catch unexpected errors on idle pool clients to prevent process crash
pool.on('error', (err) => {
  console.error('[Database Pool Error] Unexpected error on idle client:', err.message);
});

/**
 * Custom error thrown when ticket inventory cannot satisfy the reservation request.
 * Carries HTTP status 409 Conflict.
 */
export class InventoryExhaustedError extends Error {
  constructor(tierId, requested, remaining = 0) {
    super(`Ticket tier ${tierId} has insufficient inventory (requested: ${requested}, remaining: ${remaining})`);
    this.name = 'InventoryExhaustedError';
    this.code = 'INVENTORY_EXHAUSTED';
    this.statusCode = 409;
    this.tierId = tierId;
    this.requested = requested;
    this.remaining = remaining;
  }
}

/**
 * Primary database query helper.
 * Executes parameterized SQL queries on the pool.
 *
 * SUPABASE PGBOUNCER COMPATIBILITY:
 * Explicitly strips the `name` property to ensure the extended query protocol executes
 * anonymous prepared statements (Parse ""), strictly avoiding "prepared statement does not exist"
 * errors in transaction pooling mode.
 *
 * @param {string|object} text - SQL query string or query config object
 * @param {Array} [params] - Parameterized values ($1, $2, ...)
 * @returns {Promise<{ rows: Array<any>, rowCount: number, fields: Array<any> }>}
 */
function sanitizePgQueryConfig(text, params, allowString = false) {
  if (typeof text === 'string') {
    return allowString && params === undefined ? text : { text, values: params };
  }
  if (text && typeof text === 'object') {
    const cfg = { ...text };
    if (params !== undefined) cfg.values = params;
    delete cfg.name;
    return cfg;
  }
  return null;
}

export const query = async (text, params) => {
  const queryConfig = sanitizePgQueryConfig(text, params, false);
  if (!queryConfig) {
    throw new TypeError('Invalid query parameter: text must be a string or query object');
  }
  return await pool.query(queryConfig);
};

export const getClient = async () => {
  const client = await pool.connect();
  if (!client._originalQuery) {
    client._originalQuery = client.query;
  }

  client.query = function (text, values, cb) {
    const callback = typeof values === 'function' ? values : cb;
    const params = typeof values === 'function' ? undefined : values;
    const queryConfig = sanitizePgQueryConfig(text, params, true);
    if (!queryConfig) {
      return client._originalQuery.apply(this, arguments);
    }
    return typeof callback === 'function'
      ? client._originalQuery.call(this, queryConfig, callback)
      : client._originalQuery.call(this, queryConfig);
  };

  return client;
};

/**
 * High-level atomic transaction wrapper.
 * Manages checkout, BEGIN, COMMIT, ROLLBACK, and client release.
 *
 * @template T
 * @param {(client: import('pg').PoolClient) => Promise<T>} callback
 * @returns {Promise<T>}
 */
export const withTransaction = async (callback) => {
  const client = await getClient();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    try {
      await client.query('ROLLBACK');
    } catch (rollbackError) {
      console.error('[Database Transaction Error] Rollback failed:', rollbackError.message);
    }
    throw error;
  } finally {
    client.release();
  }
};

/**
 * Atomically reserves ticket quantities across multiple tiers within an active transaction.
 *
 * Anti-Overbooking Mechanism:
 * Uses `UPDATE ticket_tiers SET remaining_quantity = remaining_quantity - $1 WHERE id = $2 AND remaining_quantity >= $1 RETURNING id, remaining_quantity;`
 * If remaining_quantity < quantity, rowCount === 0 and an InventoryExhaustedError (409) is thrown.
 *
 * Deadlock Prevention:
 * Ticket items are sorted by ticket_tier_id ascending before acquiring row locks, ensuring
 * uniform global lock acquisition order across concurrent checkout requests.
 *
 * @param {import('pg').PoolClient} client - Dedicated PostgreSQL client in an active transaction
 * @param {Array<{ ticket_tier_id: number|string, quantity: number }>} items - Ticket items to reserve
 * @returns {Promise<Array<{ id: number|string, remaining_quantity: number }>>} Updated tier rows
 * @throws {InventoryExhaustedError} When any tier cannot satisfy the requested quantity
 */
export const reserveTickets = async (client, items) => {
  if (!items || !Array.isArray(items) || items.length === 0) {
    return [];
  }

  // Sort items by ticket_tier_id ascending to prevent database deadlocks
  const sortedItems = [...items].sort((a, b) => {
    const idA = Number(a.ticket_tier_id);
    const idB = Number(b.ticket_tier_id);
    if (!isNaN(idA) && !isNaN(idB)) return idA - idB;
    return String(a.ticket_tier_id).localeCompare(String(b.ticket_tier_id));
  });

  const reservedTiers = [];

  for (const item of sortedItems) {
    const quantity = parseInt(item.quantity, 10);
    const tierId = item.ticket_tier_id;

    if (isNaN(quantity) || quantity <= 0) {
      continue;
    }

    const updateSql = `
      UPDATE ticket_tiers
      SET remaining_quantity = remaining_quantity - $1
      WHERE id = $2 AND remaining_quantity >= $1
      RETURNING id, remaining_quantity;
    `;

    const result = await client.query(updateSql, [quantity, tierId]);

    if (result.rowCount === 0) {
      // Remaining stock lookup: fetch current remaining quantity for clear error reporting
      const checkSql = 'SELECT remaining_quantity FROM ticket_tiers WHERE id = $1';
      const checkResult = await client.query(checkSql, [tierId]);
      const currentRemaining = checkResult.rowCount > 0 ? checkResult.rows[0].remaining_quantity : 0;

      throw new InventoryExhaustedError(tierId, quantity, currentRemaining);
    }

    reservedTiers.push(result.rows[0]);
  }

  return reservedTiers;
};

/**
 * Restores remaining_quantity for ticket tiers when an order or ticket reservation expires/cancels.
 *
 * @param {import('pg').PoolClient|import('pg').Pool} client - Database client or pool
 * @param {Array<{ ticket_tier_id: number|string, quantity: number }>} items - Ticket items to restore
 * @returns {Promise<Array<{ id: number|string, remaining_quantity: number }>>}
 */
export const releaseTickets = async (client, items) => {
  if (!items || !Array.isArray(items) || items.length === 0) {
    return [];
  }

  const releasedTiers = [];

  for (const item of items) {
    const quantity = parseInt(item.quantity, 10);
    const tierId = item.ticket_tier_id;

    if (isNaN(quantity) || quantity <= 0) {
      continue;
    }

    const restoreSql = `
      UPDATE ticket_tiers
      SET remaining_quantity = LEAST(initial_quantity, remaining_quantity + $1)
      WHERE id = $2
      RETURNING id, remaining_quantity;
    `;

    const result = client
      ? await client.query(restoreSql, [quantity, tierId])
      : await query(restoreSql, [quantity, tierId]);

    if (result.rowCount > 0) {
      releasedTiers.push(result.rows[0]);
    }
  }

  return releasedTiers;
};

/**
 * Checks PostgreSQL connectivity for load-balancer readiness probes.
 */
export const pingDb = async () => {
  const started = Date.now();
  await pool.query('SELECT 1 AS ok');
  return { ok: true, latencyMs: Date.now() - started };
};

/**
 * Returns lightweight connection pool utilization stats.
 */
export const getPoolStats = () => ({
  totalCount: pool.totalCount,
  idleCount: pool.idleCount,
  waitingCount: pool.waitingCount,
  max: configuredPoolMax,
});

/**
 * Closes all connections in the pool and tears down resident recommender workers.
 */
export const closePool = async () => {
  await import('../services/python-recommender.client.js')
    .then((mod) => mod.default?.shutdown?.())
    .catch(() => {});
  await pool.end();
};
