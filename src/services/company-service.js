const { getDb } = require('../db');

/**
 * Create a new company.
 * @param {string} name - Company name.
 * @returns {{ id: number, name: string, created_at: string }}
 */
function create(name) {
  const db = getDb();
  const stmt = db.prepare('INSERT INTO companies (name) VALUES (?)');
  const info = stmt.run(name);
  return db.prepare('SELECT * FROM companies WHERE id = ?').get(info.lastInsertRowid);
}

module.exports = { create };
