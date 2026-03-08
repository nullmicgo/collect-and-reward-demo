const { getDb } = require('../db');

/**
 * Redeem a reward for a customer visit.
 * Checks stamp count >= 4 and enforces one-per-visit uniqueness.
 * @param {number} customerVisitId - Customer visit identifier.
 * @param {string} customerCode - Customer code (for response).
 * @returns {{ id: number, customer_visit_id: number, customer_code: string, redeemed_at: string }}
 * @throws {Object} Error with statusCode and message.
 */
function redeem(customerVisitId, customerCode) {
  const db = getDb();

  // Check stamp count
  const stampCount = db
    .prepare('SELECT COUNT(*) AS cnt FROM stamps WHERE customer_visit_id = ?')
    .get(customerVisitId).cnt;

  if (stampCount < 4) {
    const needed = 4 - stampCount;
    const error = new Error(`${needed} more stamps needed`);
    error.statusCode = 409;
    throw error;
  }

  // Check if already redeemed
  const existing = db
    .prepare('SELECT * FROM redemptions WHERE customer_visit_id = ?')
    .get(customerVisitId);

  if (existing) {
    const error = new Error('reward already redeemed');
    error.statusCode = 409;
    throw error;
  }

  // Insert redemption
  const stmt = db.prepare('INSERT INTO redemptions (customer_visit_id) VALUES (?)');
  const info = stmt.run(customerVisitId);
  const redemption = db.prepare('SELECT * FROM redemptions WHERE id = ?').get(info.lastInsertRowid);

  return {
    id: redemption.id,
    customer_visit_id: redemption.customer_visit_id,
    customer_code: customerCode,
    redeemed_at: redemption.created_at,
  };
}

module.exports = { redeem };
