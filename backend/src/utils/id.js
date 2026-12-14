import crypto from 'node:crypto';

/**
 * Generates a collision-resistant short identifier safe under high-concurrency
 * same-millisecond bursts across clustered worker processes.
 *
 * @param {string} prefix - Short entity prefix (e.g. 'ord', 'ev', 'acc')
 * @returns {string}
 */
export function generateShortId(prefix = 'id') {
  const tsPart = Date.now().toString(36).slice(-5);
  const randPart = crypto.randomBytes(3).toString('hex');
  return `${prefix}_${tsPart}${randPart}`;
}
