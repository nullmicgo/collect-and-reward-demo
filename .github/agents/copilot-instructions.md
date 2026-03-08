# collect-and-reward Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-03-08

## Active Technologies

- Node.js 20 LTS (JavaScript, ES2022+) (001-stamp-reward-mvp)
- Express 4.x (001-stamp-reward-mvp)
- better-sqlite3 11.x (001-stamp-reward-mvp)
- Vanilla HTML/CSS/JS frontend (001-stamp-reward-mvp)

## Project Structure

```text
src/
├── app.js            # Express app setup, middleware, route mounting
├── server.js         # Entry point — starts HTTP listener
├── db.js             # Database initialisation, migration runner
├── routes/           # Express routers (one per resource)
├── services/         # Business logic (one per resource)
└── utils/            # Helpers (code-generator)
migrations/           # Versioned SQL migration files
public/               # Static HTML/CSS/JS frontend
tests/
├── unit/             # Service-level tests
└── integration/      # HTTP-level tests via supertest
```

## Commands

```bash
npm start             # Start server on port 3000
npm test              # Run all tests (node --test)
npm run lint          # Run ESLint
npm run format:check  # Check Prettier formatting
```

## Code Style

JavaScript: Follow ESLint + Prettier conventions. JSDoc on all public functions. Max 40-line function bodies. Use `require()` (CommonJS).

## Recent Changes

- 001-stamp-reward-mvp: Added Node.js + Express + better-sqlite3 stack; 7 REST endpoints; static frontend with 3 tabs

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
