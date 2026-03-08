CREATE TABLE IF NOT EXISTS companies (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT    NOT NULL,
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS events (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  company_id INTEGER NOT NULL REFERENCES companies(id),
  title      TEXT    NOT NULL,
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS booths (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id   INTEGER NOT NULL REFERENCES events(id),
  name       TEXT    NOT NULL,
  created_at TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS customer_visits (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id      INTEGER NOT NULL REFERENCES events(id),
  customer_code TEXT    NOT NULL,
  created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
  UNIQUE(event_id, customer_code)
);

CREATE TABLE IF NOT EXISTS stamps (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_visit_id INTEGER NOT NULL REFERENCES customer_visits(id),
  booth_id          INTEGER NOT NULL REFERENCES booths(id),
  created_at        TEXT    NOT NULL DEFAULT (datetime('now')),
  UNIQUE(customer_visit_id, booth_id)
);

CREATE TABLE IF NOT EXISTS redemptions (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_visit_id INTEGER NOT NULL UNIQUE REFERENCES customer_visits(id),
  created_at        TEXT    NOT NULL DEFAULT (datetime('now'))
);
