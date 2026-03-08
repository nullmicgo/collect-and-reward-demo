const path = require('node:path');
const ROOT = path.join(__dirname, '..');
const { initDb } = require(path.join(ROOT, 'src', 'db'));

/**
 * Set up an in-memory test database. Call in before() or beforeEach().
 * Returns the db instance and a cleanup function.
 */
function setupTestDb() {
  const db = initDb(':memory:');
  const dbModule = require(path.join(ROOT, 'src', 'db'));
  dbModule.getDb = () => db;
  return {
    db,
    cleanup() {
      db.close();
    },
  };
}

module.exports = { setupTestDb };
