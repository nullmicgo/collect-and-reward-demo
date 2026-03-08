const { getDb } = require('../db');
const { generateCode } = require('../utils/code-generator');

const MAX_RETRIES = 3;

/**
 * Join an event — create a customer visit with a unique code.
 * @param {number} eventId - Event identifier.
 * @returns {{ id: number, event_id: number, customer_code: string, created_at: string }}
 */
function join(eventId) {
  const db = getDb();
  const stmt = db.prepare(
    'INSERT INTO customer_visits (event_id, customer_code) VALUES (?, ?)',
  );

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    const code = generateCode();
    try {
      const info = stmt.run(eventId, code);
      return db.prepare('SELECT * FROM customer_visits WHERE id = ?').get(info.lastInsertRowid);
    } catch (err) {
      if (err.code === 'SQLITE_CONSTRAINT_UNIQUE' && attempt < MAX_RETRIES - 1) {
        continue;
      }
      throw err;
    }
  }
}

/**
 * Get customer status for an event — stamp count, visited booths, redemption.
 * @param {number} eventId - Event identifier.
 * @param {string} customerCode - Customer's alphanumeric code.
 * @returns {object|undefined} Status object or undefined if not found.
 */
function getStatus(eventId, customerCode) {
  const db = getDb();

  const visit = db
    .prepare('SELECT * FROM customer_visits WHERE event_id = ? AND customer_code = ?')
    .get(eventId, customerCode);

  if (!visit) {
    return undefined;
  }

  const stamps = db
    .prepare(
      `SELECT s.booth_id, b.name AS booth_name, s.created_at AS stamped_at
       FROM stamps s
       JOIN booths b ON b.id = s.booth_id
       WHERE s.customer_visit_id = ?
       ORDER BY s.created_at`,
    )
    .all(visit.id);

  const redemption = db
    .prepare('SELECT * FROM redemptions WHERE customer_visit_id = ?')
    .get(visit.id);

  const stampCount = stamps.length;
  const stampsNeeded = Math.max(0, 4 - stampCount);

  const result = {
    customer_code: visit.customer_code,
    event_id: visit.event_id,
    stamp_count: stampCount,
    stamps_needed: stampsNeeded,
    redeemed: !!redemption,
    booths_visited: stamps,
  };

  if (redemption) {
    result.redeemed_at = redemption.created_at;
  }

  return result;
}

/**
 * Find a customer visit by event and code.
 * @param {number} eventId - Event identifier.
 * @param {string} customerCode - Customer code.
 * @returns {{ id: number, event_id: number, customer_code: string, created_at: string } | undefined}
 */
function findByEventAndCode(eventId, customerCode) {
  const db = getDb();
  return db
    .prepare('SELECT * FROM customer_visits WHERE event_id = ? AND customer_code = ?')
    .get(eventId, customerCode);
}

module.exports = { join, getStatus, findByEventAndCode };
