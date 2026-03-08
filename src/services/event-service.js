const { getDb } = require('../db');

/**
 * Create a new event under a company.
 * @param {number} companyId - Company identifier.
 * @param {string} title - Event title.
 * @returns {{ id: number, company_id: number, title: string, created_at: string }}
 */
function create(companyId, title) {
  const db = getDb();
  const stmt = db.prepare('INSERT INTO events (company_id, title) VALUES (?, ?)');
  const info = stmt.run(companyId, title);
  return db.prepare('SELECT * FROM events WHERE id = ?').get(info.lastInsertRowid);
}

/**
 * List all events for a company.
 * @param {number} companyId - Company identifier.
 * @returns {Array<{ id: number, company_id: number, title: string, created_at: string }>}
 */
function listByCompany(companyId) {
  const db = getDb();
  return db.prepare('SELECT * FROM events WHERE company_id = ?').all(companyId);
}

/**
 * Find an event by ID.
 * @param {number} id - Event identifier.
 * @returns {{ id: number, company_id: number, title: string, created_at: string } | undefined}
 */
function findById(id) {
  const db = getDb();
  return db.prepare('SELECT * FROM events WHERE id = ?').get(id);
}

module.exports = { create, listByCompany, findById };
