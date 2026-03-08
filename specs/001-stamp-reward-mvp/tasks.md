# Tasks: Stamp & Reward MVP

**Input**: Design documents from `/specs/001-stamp-reward-mvp/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/api.md, quickstart.md

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

- **Single project**: `src/`, `tests/`, `public/`, `migrations/` at repository root

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialisation, tooling, and skeleton files

- [x] T001 Initialise Node.js project with `npm init` and create package.json with scripts (start, test, lint, format:check) in package.json
- [x] T002 Install runtime dependencies (express, better-sqlite3) and dev dependencies (eslint, prettier, supertest) via npm
- [x] T003 [P] Create ESLint config in .eslintrc.json
- [x] T004 [P] Create Prettier config in .prettierrc
- [x] T005 [P] Create .gitignore with node_modules/, data/, *.db entries in .gitignore
- [x] T006 Create Express app skeleton with JSON parsing middleware and error handler in src/app.js
- [x] T007 Create HTTP server entry point that starts app on PORT (default 3000) in src/server.js

**Checkpoint**: `npm start` launches an Express server that responds 404 to any request.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Database layer and migration framework — MUST complete before any user story

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T008 Create database initialisation module with better-sqlite3, WAL mode, FK enforcement, and migration runner in src/db.js
- [x] T009 Create initial migration with all 6 tables (companies, events, booths, customer_visits, stamps, redemptions) in migrations/001_initial.sql
- [x] T010 [P] Create customer code generator utility using crypto.randomBytes and reduced charset in src/utils/code-generator.js

**Checkpoint**: Database file is created at startup with all tables. `node -e "require('./src/db')"` exits cleanly.

---

## Phase 3: User Story 1 — Event Setup (Priority: P1) 🎯 MVP

**Goal**: Companies register, create events, and add booths. Multi-tenant isolation ensures one company never sees another's data.

**Independent Test**: Register a company, create an event, add 4 booths. List event and verify 4 booths. Create a second company, verify it sees zero events.

### Implementation for User Story 1

- [x] T011 [P] [US1] Implement company-service with create function in src/services/company-service.js
- [x] T012 [P] [US1] Implement event-service with create and listByCompany functions in src/services/event-service.js
- [x] T013 [P] [US1] Implement booth-service with create and listByEvent functions in src/services/booth-service.js
- [x] T014 [US1] Implement companies router with POST /api/companies in src/routes/companies.js
- [x] T015 [US1] Implement events router with POST /api/companies/:companyId/events in src/routes/events.js
- [x] T016 [US1] Implement booths router with POST /api/events/:eventId/booths in src/routes/booths.js
- [x] T017 [US1] Mount US1 routers (companies, events, booths) in src/app.js
- [x] T018 [US1] Add input validation and 400/404 error responses for US1 endpoints in src/routes/companies.js, src/routes/events.js, src/routes/booths.js

**Checkpoint**: User Story 1 is fully functional. POST /api/companies, POST /api/companies/:id/events, POST /api/events/:id/booths all return 201. Invalid inputs return 400/404. Two companies cannot see each other's events.

---

## Phase 4: User Story 2 — Stamp Collection (Priority: P2)

**Goal**: Customers join an event (receive a code), staff award stamps at booths, customers view their status. One stamp per customer per booth enforced.

**Independent Test**: Create event with 4 booths, join customer, award 2 stamps, verify status shows count=2 and 2 booths. Re-stamp same booth → 409. Stamp with wrong-event booth → 409.

### Implementation for User Story 2

- [x] T019 [P] [US2] Implement customer-service with join (generates code with retry) and getStatus functions in src/services/customer-service.js
- [x] T020 [P] [US2] Implement stamp-service with awardStamp function (validates booth-event match, enforces uniqueness) in src/services/stamp-service.js
- [x] T021 [US2] Implement customers router with POST /api/events/:eventId/join and GET /api/events/:eventId/customers/:code in src/routes/customers.js
- [x] T022 [US2] Implement stamps router with POST /api/events/:eventId/stamps in src/routes/stamps.js
- [x] T023 [US2] Mount US2 routers (customers, stamps) in src/app.js
- [x] T024 [US2] Add input validation, 400/404/409 error responses, and booth-event scoping check for US2 endpoints in src/routes/customers.js, src/routes/stamps.js

**Checkpoint**: User Story 2 is fully functional. Customers join events and get codes. Stamps are awarded once per booth. Status endpoint returns stamp count and visited booths. Duplicate stamps return 409.

---

## Phase 5: User Story 3 — Reward Redemption (Priority: P3)

**Goal**: Customers with ≥ 4 stamps redeem once. Insufficient stamps show how many more are needed. Double redemption is rejected.

**Independent Test**: Create event/4 booths, join customer, award 4 stamps, redeem → 201. Second redeem → 409 "reward already redeemed". New customer with 2 stamps → 409 "2 more stamps needed".

### Implementation for User Story 3

- [x] T025 [US3] Implement redemption-service with redeem function (checks stamp count ≥ 4, enforces one-per-visit uniqueness) in src/services/redemption-service.js
- [x] T026 [US3] Implement redemptions router with POST /api/events/:eventId/redeem in src/routes/redemptions.js
- [x] T027 [US3] Mount US3 router (redemptions) in src/app.js
- [x] T028 [US3] Add input validation, 400/404/409 error responses for redemption endpoint in src/routes/redemptions.js
- [x] T029 [US3] Update customer-service getStatus to include redeemed flag and redeemed_at in src/services/customer-service.js

**Checkpoint**: All three user stories work end-to-end. Full happy path (register → event → booths → join → 4 stamps → redeem) completes in 10 requests. Redemption rules enforced.

---

## Phase 6: Frontend

**Purpose**: Static HTML/JS page with three tabs (Setup, Staff, Customer)

- [x] T030 [P] Create HTML page with 3-tab layout (Setup, Staff, Customer) in public/index.html
- [x] T031 [P] Create CSS styles for tabs, forms, status display in public/style.css
- [x] T032 Create vanilla JS for Setup tab — register company, create event, add booths in public/app.js
- [x] T033 Add Staff tab JS — select event, enter customer code + booth, award stamp in public/app.js
- [x] T034 Add Customer tab JS — enter code, view stamps, redeem button when eligible in public/app.js
- [x] T035 Mount express.static middleware for public/ directory in src/app.js

**Checkpoint**: Open http://localhost:3000 in browser, all 3 tabs work. Full journey completable via UI.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Code quality, tests, documentation, and final validation

- [x] T036 [P] Write unit tests for code-generator in tests/unit/code-generator.test.js
- [x] T037 [P] Write unit tests for company-service in tests/unit/company-service.test.js
- [x] T038 [P] Write unit tests for event-service in tests/unit/event-service.test.js
- [x] T039 [P] Write unit tests for booth-service in tests/unit/booth-service.test.js
- [x] T040 [P] Write unit tests for customer-service in tests/unit/customer-service.test.js
- [x] T041 [P] Write unit tests for stamp-service in tests/unit/stamp-service.test.js
- [x] T042 [P] Write unit tests for redemption-service in tests/unit/redemption-service.test.js
- [x] T043 Write integration tests for full happy-path and edge cases via supertest in tests/integration/api.test.js
- [x] T044 [P] Add JSDoc comments to all public functions across src/services/ and src/utils/
- [x] T045 Run ESLint and Prettier, fix all warnings in all src/ and tests/ files
- [x] T046 Run quickstart.md smoke test (curl commands) and verify all responses match contracts/api.md
- [x] T047 [P] Create README.md with project overview, setup instructions, and API summary in README.md

**Checkpoint**: `npm test` passes. `npm run lint` clean. Quickstart smoke test passes. README exists.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — can start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 (needs package.json and app.js skeleton)
- **User Story 1 (Phase 3)**: Depends on Phase 2 (needs db.js and migrations)
- **User Story 2 (Phase 4)**: Depends on Phase 2 (needs db.js); can run in parallel with US1 if desired, but logically follows it
- **User Story 3 (Phase 5)**: Depends on Phase 2; builds on customer-service from US2 (T029 updates getStatus)
- **Frontend (Phase 6)**: Depends on all US phases (needs all API endpoints working)
- **Polish (Phase 7)**: Depends on all US phases; can overlap with Frontend

### User Story Dependencies

- **User Story 1 (P1)**: Can start after Phase 2 — no dependencies on other stories
- **User Story 2 (P2)**: Can start after Phase 2 — independent of US1 at service/route level (uses same DB tables)
- **User Story 3 (P3)**: Can start after Phase 2 — depends on customer-service from US2 for status update (T029)

### Within Each User Story

- Services [P] before routes (routes import services)
- Routes before app.js mounting
- Validation after initial route implementation

### Parallel Opportunities

- Phase 1: T003, T004, T005 can run in parallel
- Phase 2: T009, T010 can run in parallel (T008 first)
- Phase 3: T011, T012, T013 (all services) can run in parallel; then T014, T015, T016 (routes)
- Phase 4: T019, T020 (services) in parallel; then T021, T022 (routes)
- Phase 6: T030, T031 in parallel (HTML + CSS)
- Phase 7: All unit tests T036–T042 can run in parallel

---

## Parallel Example: User Story 1

```text
# Phase 3 parallel execution:

# Batch 1 — services (all independent, different files):
T011: company-service.js
T012: event-service.js
T013: booth-service.js

# Batch 2 — routes (all independent, different files, depend on Batch 1):
T014: routes/companies.js
T015: routes/events.js
T016: routes/booths.js

# Batch 3 — wiring (depends on Batch 2):
T017: mount routers in app.js

# Batch 4 — validation (depends on Batch 3):
T018: add validation and error handling
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: POST companies, events, booths all work
5. Deploy/demo if ready — proves the data model and API structure

### Incremental Delivery

1. Setup + Foundational → Server starts, DB ready
2. User Story 1 → Companies/events/booths work → Demo: "Event organisers can set up"
3. User Story 2 → Customers join, get stamps → Demo: "Customers can collect stamps"
4. User Story 3 → Redemption works → Demo: "Full loop — stamp & redeem"
5. Frontend → Browser UI → Demo: "Non-technical users can interact"
6. Polish → Tests, docs, lint → Production-ready POC

### Parallel Team Strategy

With multiple developers:

1. Team completes Setup + Foundational together
2. Once Phase 2 is done:
   - Developer A: User Story 1 (T011–T018)
   - Developer B: User Story 2 (T019–T024)
3. After US1 + US2 done:
   - Developer A: User Story 3 (T025–T029)
   - Developer B: Frontend (T030–T035)
4. Both: Polish (T036–T047, all parallelizable)

---

## Notes

- [P] tasks = different files, no dependencies on incomplete tasks
- [Story] label maps each task to a specific user story for traceability
- Tests are in Phase 7 (not requested upfront) — can be pulled earlier if TDD is preferred
- Each user story has a checkpoint verifying independent testability
- Total: 47 tasks across 7 phases
- Commit after each task or logical batch
