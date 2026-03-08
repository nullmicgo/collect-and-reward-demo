const Database = require('better-sqlite3');
const fs = require('node:fs');
const path = require('node:path');

const DB_PATH = process.env.DATABASE_PATH || path.join(__dirname, '..', 'data', 'collect_and_reward.db');

/**
 * Initialise the database: create directory, enable WAL + FK, run migrations.
 * @param {string} [dbPath] - Override path (use ':memory:' for tests).
 * @returns {import('better-sqlite3').Database}
 */
function initDb(dbPath = DB_PATH) {
  if (dbPath !== ':memory:') {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = new Database(dbPath);

  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  runMigrations(db);

  return db;
}

/**
 * Run all pending SQL migrations from the migrations/ directory.
 * @param {import('better-sqlite3').Database} db
 */
function runMigrations(db) {
  db.exec(
    `CREATE TABLE IF NOT EXISTS _migrations (
      id         INTEGER PRIMARY KEY,
      name       TEXT    NOT NULL,
      applied_at TEXT    DEFAULT (datetime('now'))
    )`,
  );

  const applied = new Set(
    db
      .prepare('SELECT name FROM _migrations')
      .all()
      .map((r) => r.name),
  );

  const migrationsDir = path.join(__dirname, '..', 'migrations');
  if (!fs.existsSync(migrationsDir)) {
    return;
  }

  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const migrate = db.transaction(() => {
    for (const f of files) {
      if (!applied.has(f)) {
        const sql = fs.readFileSync(path.join(migrationsDir, f), 'utf8');
        db.exec(sql);
        db.prepare('INSERT INTO _migrations (name) VALUES (?)').run(f);
      }
    }
  });

  migrate();
}

// Singleton for the app (tests override via initDb(':memory:'))
let _db;

/**
 * Get the singleton database instance. Initialises on first call.
 * @returns {import('better-sqlite3').Database}
 */
function getDb() {
  if (!_db) {
    _db = initDb();
  }
  return _db;
}

/**
 * Close the singleton database connection.
 */
function closeDb() {
  if (_db) {
    _db.close();
    _db = null;
  }
}

module.exports = { initDb, getDb, closeDb };
