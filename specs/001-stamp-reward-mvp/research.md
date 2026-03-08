# Research: Stamp & Reward MVP

**Feature**: 001-stamp-reward-mvp
**Date**: 2026-03-08

## 1. SQLite Migration Pattern (better-sqlite3)

**Decision**: Read numbered `.sql` files from `migrations/`, track applied versions in a `_migrations` meta table, run unapplied ones in order at startup inside a transaction.

**Rationale**: better-sqlite3 is synchronous — a simple `readdirSync` + `exec()` loop is ~20 lines. No migration library needed. `db.transaction()` ensures a bad migration rolls back cleanly.

**Alternatives considered**:
- **knex / umzug**: Adds a heavyweight dependency with async complexity; violates Principle III (YAGNI).
- **Inline CREATE TABLE in code**: No versioning; impossible to evolve schema incrementally.

**Key pattern**:
```js
db.exec(`CREATE TABLE IF NOT EXISTS _migrations (id INTEGER PRIMARY KEY, name TEXT NOT NULL, applied_at TEXT DEFAULT (datetime('now')))`);
const applied = new Set(db.prepare('SELECT name FROM _migrations').all().map(r => r.name));
const files = fs.readdirSync('./migrations').filter(f => f.endsWith('.sql')).sort();
const migrate = db.transaction(() => {
  for (const f of files) {
    if (!applied.has(f)) {
      db.exec(fs.readFileSync(`./migrations/${f}`, 'utf8'));
      db.prepare('INSERT INTO _migrations (name) VALUES (?)').run(f);
    }
  }
});
migrate();
```

**Notes**: Use zero-padded filenames (`001_initial.sql`). Call `db.pragma('journal_mode = WAL')` before migrations.

---

## 2. Express Project Structure

**Decision**: Flat single-level structure with `src/routes/`, `src/services/`, and a top-level `src/app.js`. Error handling in a dedicated middleware export.

**Rationale**: For ~7 endpoints, one layer of separation (routes ↔ services) is sufficient. Deeper nesting would add cognitive overhead for no benefit (Principle III).

**Alternatives considered**:
- **Controllers + repositories + services**: Over-engineered for a POC with 6 tables.
- **Single file**: Unreadable past ~200 lines; violates Principle I (Code Quality).

**Key pattern**:
```js
// routes/companies.js
const router = require('express').Router();
router.post('/', (req, res) => { /* delegate to service */ });
module.exports = router;

// app.js
app.use('/api/companies', require('./routes/companies'));
```

---

## 3. Customer Code Generation

**Decision**: Use `crypto.randomBytes` with a reduced charset of 30 characters (A-Z minus O/I, 0-9 minus 0/1) to avoid ambiguous characters. 6-character codes. Rely on a DB UNIQUE constraint + retry loop for collision handling.

**Rationale**: `crypto.randomBytes` is unbiased and available in Node.js core. 30^6 ≈ 729 million possible codes — collisions in demo scope are negligible. Removing ambiguous characters (O/0, I/1) improves manual-entry usability.

**Alternatives considered**:
- **Math.random()**: Not cryptographically random; bias patterns possible.
- **UUID / nanoid**: Longer strings; adds a dependency or produces non-alphanumeric output.
- **Sequential codes**: Guessable; poor demo UX.

**Collision strategy**: `UNIQUE(event_id, customer_code)` constraint on the table. On `SQLITE_CONSTRAINT_UNIQUE`, regenerate and retry up to 3 times.

**Key pattern**:
```js
const crypto = require('node:crypto');
const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function generateCode(length = 6) {
  return Array.from(crypto.randomBytes(length), b => CHARS[b % CHARS.length]).join('');
}
```

---

## 4. Testing Strategy

**Decision**: Node.js 20 built-in test runner (`node --test`) with `describe`/`it` and `node:assert/strict`. Integration tests use `supertest` (1 dev dependency) against the exported Express `app`.

**Rationale**: Built-in test runner avoids Jest/Mocha dependency. `supertest` is minimal and avoids hand-rolling HTTP plumbing. Unit tests import services with an in-memory DB (`new Database(':memory:')`).

**Alternatives considered**:
- **Jest**: Heavy, slow startup, transform pipeline unnecessary for vanilla JS.
- **Mocha + Chai**: Two more dependencies; built-in runner covers the same ground.
- **No integration tests**: Misses route-level bugs (middleware ordering, status codes).

**Key pattern**:
```js
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../src/app');

describe('POST /api/companies', () => {
  it('creates a company', async () => {
    const res = await request(app).post('/api/companies').send({ name: 'FunCo' });
    assert.equal(res.status, 201);
  });
});
```

**Run command**: `node --test 'tests/**/*.test.js'`

**Important**: Export the Express `app` from `src/app.js` separately from `src/server.js` (which calls `.listen()`). Tests import `app` without starting a server.

---

## 5. Static File Serving

**Decision**: `express.static('public')` mounted *after* API routes. Serves `index.html` automatically at `/`.

**Rationale**: Mounting API routes first ensures `/api/*` never hits the static middleware. `express.static` defaults to serving `index.html` for `/`.

**Alternatives considered**:
- **Separate static server (e.g., nginx)**: Unnecessary for a POC; violates single-command startup.
- **Template engine (EJS/Pug)**: Adds a dependency; vanilla HTML is sufficient.

**Gotcha**: `express.static('public')` resolves relative to `process.cwd()`. Use `path.join(__dirname, '..', 'public')` from within `src/app.js` for robustness.

**Key pattern**:
```js
const path = require('node:path');
app.use('/api/companies', companiesRouter);  // API first
app.use(express.static(path.join(__dirname, '..', 'public'))); // static second
```
