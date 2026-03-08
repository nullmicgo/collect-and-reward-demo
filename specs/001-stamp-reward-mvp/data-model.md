# Data Model: Stamp & Reward MVP

**Feature**: 001-stamp-reward-mvp
**Date**: 2026-03-08

## Entity-Relationship Overview

```text
Company 1──* Event 1──* Booth
                 │
                 └──* CustomerVisit 1──* Stamp (unique per visit + booth)
                          │
                          └──0..1 Redemption (one per visit)
```

## Entities

### Company

| Field       | Type              | Constraints                     |
|-------------|-------------------|---------------------------------|
| id          | INTEGER           | PRIMARY KEY, AUTOINCREMENT      |
| name        | TEXT              | NOT NULL                        |
| created_at  | TEXT              | NOT NULL, DEFAULT datetime('now') |

- Owns zero or more Events.
- No authentication — company ID is passed explicitly in API calls.

---

### Event

| Field       | Type              | Constraints                     |
|-------------|-------------------|---------------------------------|
| id          | INTEGER           | PRIMARY KEY, AUTOINCREMENT      |
| company_id  | INTEGER           | NOT NULL, FK → Company(id)      |
| title       | TEXT              | NOT NULL                        |
| created_at  | TEXT              | NOT NULL, DEFAULT datetime('now') |

- Belongs to exactly one Company.
- Titles are NOT unique (multiple events can share a title).
- Contains zero or more Booths.
- Customers join a specific Event via CustomerVisit.

---

### Booth

| Field       | Type              | Constraints                     |
|-------------|-------------------|---------------------------------|
| id          | INTEGER           | PRIMARY KEY, AUTOINCREMENT      |
| event_id    | INTEGER           | NOT NULL, FK → Event(id)        |
| name        | TEXT              | NOT NULL                        |
| created_at  | TEXT              | NOT NULL, DEFAULT datetime('now') |

- Belongs to exactly one Event.
- Names are NOT unique within an event (display-only).
- Referenced by Stamps.

---

### CustomerVisit

Represents a customer's participation in a specific event. This is the "customer" entity from the spec — scoped to one event.

| Field          | Type              | Constraints                          |
|----------------|-------------------|--------------------------------------|
| id             | INTEGER           | PRIMARY KEY, AUTOINCREMENT           |
| event_id       | INTEGER           | NOT NULL, FK → Event(id)             |
| customer_code  | TEXT              | NOT NULL, 6 chars, uppercase alphanumeric |
| created_at     | TEXT              | NOT NULL, DEFAULT datetime('now')    |

- **UNIQUE(event_id, customer_code)**: A code is unique within an event.
- The same code MAY appear in different events.
- `customer_code` is system-generated (see research.md §3).

---

### Stamp

Records that a customer completed a booth's game.

| Field              | Type    | Constraints                             |
|--------------------|---------|-----------------------------------------|
| id                 | INTEGER | PRIMARY KEY, AUTOINCREMENT              |
| customer_visit_id  | INTEGER | NOT NULL, FK → CustomerVisit(id)        |
| booth_id           | INTEGER | NOT NULL, FK → Booth(id)                |
| created_at         | TEXT    | NOT NULL, DEFAULT datetime('now')       |

- **UNIQUE(customer_visit_id, booth_id)**: At most one stamp per customer per booth.
- The booth MUST belong to the same event as the customer visit (enforced at application level).

---

### Redemption

Records that a customer has claimed their reward for an event.

| Field              | Type    | Constraints                             |
|--------------------|---------|-----------------------------------------|
| id                 | INTEGER | PRIMARY KEY, AUTOINCREMENT              |
| customer_visit_id  | INTEGER | NOT NULL, FK → CustomerVisit(id), UNIQUE |
| created_at         | TEXT    | NOT NULL, DEFAULT datetime('now')       |

- **UNIQUE(customer_visit_id)**: At most one redemption per customer visit (i.e., per customer per event).
- Application logic checks stamp count ≥ 4 before allowing insertion.

## Validation Rules

| Rule | Entity | Enforcement |
|------|--------|-------------|
| Company name required | Company | NOT NULL constraint + API validation |
| Event title required | Event | NOT NULL constraint + API validation |
| Booth name required | Booth | NOT NULL constraint + API validation |
| Customer code unique per event | CustomerVisit | UNIQUE(event_id, customer_code) DB constraint |
| One stamp per customer per booth | Stamp | UNIQUE(customer_visit_id, booth_id) DB constraint |
| Booth must belong to same event as customer | Stamp | Application-level check in stamp-service |
| ≥ 4 stamps required for redemption | Redemption | Application-level check in redemption-service |
| One redemption per customer per event | Redemption | UNIQUE(customer_visit_id) DB constraint |

## State Transitions

### Customer Visit Lifecycle

```text
[Joined] ──stamp──> [Collecting] ──stamp──> ... ──stamp (4th)──> [Eligible]
                                                                      │
                                                                   redeem
                                                                      │
                                                                      v
                                                                 [Redeemed]
```

- **Joined**: CustomerVisit created, 0 stamps.
- **Collecting**: 1–3 stamps.
- **Eligible**: ≥ 4 stamps, no redemption yet.
- **Redeemed**: Redemption record exists. Terminal state. Further stamps may still be collected but cannot change redemption status.

Note: State is derived (not stored). The status is computed from stamp count and redemption existence.

## Migration SQL

File: `migrations/001_initial.sql`

```sql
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
```

## Design Decisions

1. **No `rewards` table**: The user mentioned a `rewards` table with `required_stamps`. For this POC the threshold is fixed at 4 (spec assumption). Adding a configurable `rewards` table would violate Principle III (YAGNI). If per-event thresholds are needed later, a `rewards` table can be added via migration `002_rewards.sql`.

2. **`customer_visits` instead of `customers`**: The spec scopes customers to events. A "customer" is really a "visit" — the same person at two events gets two codes. The name `customer_visits` makes this explicit.

3. **Derived state**: Customer status (joined/collecting/eligible/redeemed) is computed from stamp count and redemption existence rather than stored. This avoids state synchronisation bugs.

4. **No foreign key enforcement at DB level for cross-table event scoping**: SQLite foreign keys ensure referential integrity (booth exists, customer_visit exists), but the constraint "booth must belong to the same event as the customer visit" is enforced in application code. This avoids a composite foreign key that would complicate the schema for minimal benefit in a POC.
