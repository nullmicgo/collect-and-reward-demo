const { getDb } = require('../db');

/**
 * Create a new booth for an event.
 * @param {number} eventId - Event identifier.
 * @param {string} name - Booth name.
 * @returns {{ id: number, event_id: number, name: string, created_at: string }}
 */
function create(eventId, name) {
  const db = getDb();
  const stmt = db.prepare('INSERT INTO booths (event_id, name) VALUES (?, ?)');
  const info = stmt.run(eventId, name);
  return db.prepare('SELECT * FROM booths WHERE id = ?').get(info.lastInsertRowid);
}

/**
 * List all booths for an event.
 * @param {number} eventId - Event identifier.
 * @returns {Array<{ id: number, event_id: number, name: string, created_at: string }>}
 */
function listByEvent(eventId) {
  const db = getDb();
  return db.prepare('SELECT * FROM booths WHERE event_id = ?').all(eventId);
}

/**
 * Find a booth by ID.
 * @param {number} id - Booth identifier.
 * @returns {{ id: number, event_id: number, name: string, created_at: string } | undefined}
 */
function findById(id) {
  const db = getDb();
  return db.prepare('SELECT * FROM booths WHERE id = ?').get(id);
}

module.exports = { create, listByEvent, findById };
