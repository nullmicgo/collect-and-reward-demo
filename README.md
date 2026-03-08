# Collect & Reward

Stamp collection and reward redemption platform — MVP POC.

Companies create events with booths. Customers join events, collect stamps at booths, and redeem rewards after visiting enough booths (≥ 4).

## Video Walkthrough

[![Video Walkthrough](https://img.youtube.com/vi/HVqnsHRFUHM/maxresdefault.jpg)](https://www.youtube.com/watch?v=HVqnsHRFUHM)

## Tech Stack

- **Runtime**: Node.js 20 LTS
- **Framework**: Express 4.x
- **Database**: SQLite via better-sqlite3 (WAL mode, FK enforcement)
- **Frontend**: Static HTML / CSS / vanilla JavaScript (no build step)
- **Testing**: Node.js built-in test runner + supertest

## Quick Start

```bash
npm install
npm start
# Server at http://localhost:3000
```

Open `http://localhost:3000` in a browser for the UI, or use the API directly.

## API Endpoints

| Method | Endpoint                               | Description          |
|--------|----------------------------------------|----------------------|
| POST   | `/api/companies`                       | Register a company   |
| POST   | `/api/companies/:companyId/events`     | Create an event      |
| POST   | `/api/events/:eventId/booths`          | Add a booth          |
| POST   | `/api/events/:eventId/join`            | Customer joins event |
| GET    | `/api/events/:eventId/customers/:code` | Get customer status  |
| POST   | `/api/events/:eventId/stamps`          | Award a stamp        |
| POST   | `/api/events/:eventId/redeem`          | Redeem reward        |

All endpoints accept/return JSON. Errors use `{ "error": "<message>" }`.

## Scripts

```bash
npm start          # Start the server (PORT defaults to 3000)
npm test           # Run unit + integration tests
npm run lint       # ESLint check
npm run format:check  # Prettier check
```

## Project Structure

```
src/
├── app.js                  # Express app (routes, middleware)
├── server.js               # HTTP server entry point
├── db.js                   # Database init + migration runner
├── routes/                 # Route handlers
│   ├── companies.js
│   ├── events.js
│   ├── booths.js
│   ├── customers.js
│   ├── stamps.js
│   └── redemptions.js
├── services/               # Business logic
│   ├── company-service.js
│   ├── event-service.js
│   ├── booth-service.js
│   ├── customer-service.js
│   ├── stamp-service.js
│   └── redemption-service.js
└── utils/
    └── code-generator.js   # Customer code generation

public/                     # Static frontend
├── index.html
├── style.css
└── app.js

migrations/
└── 001_initial.sql         # Database schema

tests/
├── helpers.js
├── unit/                   # Service unit tests
└── integration/            # API integration tests
```

## Environment Variables

| Variable        | Default                             | Description         |
|-----------------|-------------------------------------|---------------------|
| `PORT`          | `3000`                              | Server port         |
| `DATABASE_PATH` | `./data/collect_and_reward.db`      | SQLite database path|

## License

ISC
