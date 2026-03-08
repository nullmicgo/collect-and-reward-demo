<!--
  Sync Impact Report
  ==================
  Version change: 0.0.0 (blank template) → 1.0.0
  Bump rationale: MAJOR — initial adoption of project constitution.

  Modified principles:
    - [PRINCIPLE_1_NAME] → I. Code Quality First
    - [PRINCIPLE_2_NAME] → II. Plain JSON APIs
    - [PRINCIPLE_3_NAME] → III. Minimal POC (YAGNI)
    - [PRINCIPLE_4_NAME] → IV. SQLite-Only Storage
    - [PRINCIPLE_5_NAME] → V. No Authentication (Demo Scope)

  Added sections:
    - Technology Constraints
    - Development Workflow

  Removed sections: (none)

  Templates requiring updates:
    - .specify/templates/plan-template.md        ✅ no changes needed
    - .specify/templates/spec-template.md         ✅ no changes needed
    - .specify/templates/tasks-template.md        ✅ no changes needed
    - .specify/templates/checklist-template.md    ✅ no changes needed
    - .specify/templates/agent-file-template.md   ✅ no changes needed

  Follow-up TODOs: (none)
-->

# Collect and Reward Constitution

## Core Principles

### I. Code Quality First

- Every source file MUST be formatted, linted, and free of
  warnings before it is committed.
- Functions MUST do one thing. Maximum function body: 40 lines
  (excluding comments and blank lines). Violations MUST be
  justified in a code comment.
- Public interfaces MUST have doc-comments describing purpose,
  parameters, return values, and error conditions.
- Unit tests MUST accompany every non-trivial module. Aim for
  ≥ 80 % line coverage on business logic; infrastructure glue
  may be excluded with justification.
- Readability trumps cleverness: prefer explicit code over
  abstractions that obscure intent.

**Rationale**: A demo/POC that ships with clean, well-tested
code earns trust and is cheaper to extend later.

### II. Plain JSON APIs

- All HTTP endpoints MUST accept and return
  `application/json` exclusively.
- Request and response shapes MUST be documented with example
  payloads in the contract files under `specs/`.
- Error responses MUST use a consistent envelope:
  `{ "error": "<message>" }` with an appropriate HTTP status
  code (400, 404, 409, 500).
- No GraphQL, gRPC, or custom binary protocols.
- URL paths MUST follow RESTful conventions
  (`/resources`, `/resources/:id`).

**Rationale**: Plain JSON keeps the barrier to entry low for
any consumer and eliminates serialisation complexity in a POC.

### III. Minimal POC (YAGNI)

- Do NOT implement features that are not explicitly requested.
- No premature optimisation: simple, correct code first.
- Prefer flat project structures; add directories only when
  a folder would contain ≥ 3 related files.
- External dependencies MUST be justified. Every added library
  incurs maintenance cost; prefer the standard library when
  the gap is small.
- If a design decision can be deferred without blocking the
  current user story, it MUST be deferred.

**Rationale**: A POC exists to validate an idea fast.
Over-engineering wastes that window.

### IV. SQLite-Only Storage

- SQLite MUST be the sole data store. No external database
  servers, no Redis, no message queues.
- The database file MUST live at a configurable path
  (environment variable or CLI flag), defaulting to
  `./data/collect_and_reward.db`.
- Schema changes MUST be expressed as versioned SQL migration
  files (`migrations/001_initial.sql`, etc.) applied at
  application start-up.
- Raw SQL is acceptable; an ORM is allowed only if it does not
  violate Principle III (YAGNI).

**Rationale**: SQLite is zero-config, single-file, and more
than sufficient for a demo workload.

### V. No Authentication (Demo Scope)

- The application MUST NOT implement authentication or
  authorisation for this POC.
- No API keys, tokens, sessions, or user-login flows.
- If a future scope requires auth, it MUST be introduced via a
  constitution amendment and a new principle—never silently
  added.

**Rationale**: Auth adds significant surface area. Excluding
it keeps the POC focused on core business logic.

## Technology Constraints

- **Runtime**: Node.js (LTS) or Python 3.11+ — choose one per
  feature and document in `plan.md`.
- **Database**: SQLite 3 only (see Principle IV).
- **API style**: JSON over HTTP (see Principle II).
- **Auth**: None (see Principle V).
- **Containerisation**: Optional; not required for the POC but
  MUST NOT be a prerequisite to run locally.
- **CI**: Linting + tests MUST pass before merge. A single
  `make check` (or equivalent) command MUST reproduce the CI
  gate locally.

## Development Workflow

1. **Branch per feature**: Create a branch from `main` matching
   the pattern `###-feature-name`.
2. **Spec before code**: A feature spec (`spec.md`) and plan
   (`plan.md`) MUST exist before implementation begins.
3. **Small commits**: Each commit SHOULD represent a single
   logical change that passes all tests.
4. **Review gate**: All changes MUST be reviewed (self-review
   acceptable for solo work) against this constitution's
   principles before merge.
5. **Quality gate**: `make check` (lint + test + format-check)
   MUST pass on every PR. Broken builds MUST be fixed before
   new work begins.

## Governance

- This constitution supersedes all other process documents
  when there is a conflict.
- Amendments require: (1) a documented rationale, (2) a
  version bump following SemVer, and (3) an update to the
  Sync Impact Report at the top of this file.
- All PRs and reviews MUST verify compliance with these
  principles. Non-compliance MUST be flagged and resolved
  before merge.
- Complexity beyond what the principles allow MUST be
  justified in writing (inline code comment or PR
  description).

**Version**: 1.0.0 | **Ratified**: 2026-03-08 | **Last Amended**: 2026-03-08
