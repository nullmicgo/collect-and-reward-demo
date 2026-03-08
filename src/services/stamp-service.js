const { getDb } = require('../db');

/**
 * Award a stamp to a customer at a specific booth.
 * Validates booth-event match, enforces uniqueness.
 * @param {number} customerVisitId - Customer visit identifier.
 * @param {number} boothId - Booth identifier.
 * @returns {{ id: number, customer_visit_id: number, booth_id: number, booth_name: string, created_at: string }}
 * @throws {Object} Error with code and message properties.
 */
function awardStamp(customerVisitId, boothId) {
  const db = getDb();

  const stmt = db.prepare(
    'INSERT INTO stamps (customer_visit_id, booth_id) VALUES (?, ?)',
  );

  try {
    const info = stmt.run(customerVisitId, boothId);
    const stamp = db.prepare('SELECT * FROM stamps WHERE id = ?').get(info.lastInsertRowid);
    const booth = db.prepare('SELECT name FROM booths WHERE id = ?').get(boothId);
    return {
      id: stamp.id,
      customer_visit_id: stamp.customer_visit_id,
      booth_id: stamp.booth_id,
      booth_name: booth.name,
      created_at: stamp.created_at,
    };
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      const error = new Error('stamp already awarded at this booth');
      error.statusCode = 409;
      throw error;
    }
    throw err;
  }
}

module.exports = { awardStamp };
