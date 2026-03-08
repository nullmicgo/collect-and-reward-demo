# Quickstart: Stamp & Reward MVP

**Feature**: 001-stamp-reward-mvp

## Prerequisites

- Node.js 20 LTS (or later)
- npm

## Setup

```bash
# Clone and enter the project
git clone <repo-url>
cd collect-and-reward
git checkout 001-stamp-reward-mvp

# Install dependencies
npm install

# Start the server
npm start
```

The server starts at `http://localhost:3000`.
The database file is created automatically at `./data/collect_and_reward.db`.

To use a custom database path:

```bash
DATABASE_PATH=./my-data/app.db npm start
```

## Quick Smoke Test (Happy Path)

Run these commands in order to exercise the full journey:

```bash
# 1. Register a company
curl -s -X POST http://localhost:3000/api/companies \
  -H 'Content-Type: application/json' \
  -d '{"name": "FunCo"}' | jq .

# 2. Create an event (use company id from step 1)
curl -s -X POST http://localhost:3000/api/companies/1/events \
  -H 'Content-Type: application/json' \
  -d '{"title": "Summer Fest"}' | jq .

# 3. Add 4 booths (use event id from step 2)
curl -s -X POST http://localhost:3000/api/events/1/booths \
  -H 'Content-Type: application/json' -d '{"name": "Ring Toss"}' | jq .

curl -s -X POST http://localhost:3000/api/events/1/booths \
  -H 'Content-Type: application/json' -d '{"name": "Dunk Tank"}' | jq .

curl -s -X POST http://localhost:3000/api/events/1/booths \
  -H 'Content-Type: application/json' -d '{"name": "Face Paint"}' | jq .

curl -s -X POST http://localhost:3000/api/events/1/booths \
  -H 'Content-Type: application/json' -d '{"name": "Bean Bag"}' | jq .

# 4. Customer joins the event
curl -s -X POST http://localhost:3000/api/events/1/join \
  -H 'Content-Type: application/json' | jq .
# Note the customer_code from the response (e.g., "A7X3K2")

# 5. Award stamps at each booth (replace A7X3K2 with actual code)
curl -s -X POST http://localhost:3000/api/events/1/stamps \
  -H 'Content-Type: application/json' \
  -d '{"customer_code": "A7X3K2", "booth_id": 1}' | jq .

curl -s -X POST http://localhost:3000/api/events/1/stamps \
  -H 'Content-Type: application/json' \
  -d '{"customer_code": "A7X3K2", "booth_id": 2}' | jq .

curl -s -X POST http://localhost:3000/api/events/1/stamps \
  -H 'Content-Type: application/json' \
  -d '{"customer_code": "A7X3K2", "booth_id": 3}' | jq .

curl -s -X POST http://localhost:3000/api/events/1/stamps \
  -H 'Content-Type: application/json' \
  -d '{"customer_code": "A7X3K2", "booth_id": 4}' | jq .

# 6. Check customer status (should show 4 stamps, redeemed: false)
curl -s http://localhost:3000/api/events/1/customers/A7X3K2 | jq .

# 7. Redeem reward
curl -s -X POST http://localhost:3000/api/events/1/redeem \
  -H 'Content-Type: application/json' \
  -d '{"customer_code": "A7X3K2"}' | jq .

# 8. Verify: check status again (redeemed: true)
curl -s http://localhost:3000/api/events/1/customers/A7X3K2 | jq .

# 9. Verify: second redemption fails
curl -s -X POST http://localhost:3000/api/events/1/redeem \
  -H 'Content-Type: application/json' \
  -d '{"customer_code": "A7X3K2"}' | jq .
# Expected: {"error": "reward already redeemed"}
```

## Frontend

Open `http://localhost:3000` in a browser. The single page has three tabs:

1. **Setup** — Register a company, create events, add booths.
2. **Staff** — Select an event and booth, enter a customer code to award a stamp.
3. **Customer** — Enter your customer code to view stamps and redeem when eligible.

## Running Tests

```bash
# All tests
npm test

# Unit tests only
node --test 'tests/unit/**/*.test.js'

# Integration tests only
node --test 'tests/integration/**/*.test.js'
```

## Lint & Format

```bash
npm run lint
npm run format:check
```

## Project Commands Summary

| Command             | Purpose                          |
|---------------------|----------------------------------|
| `npm start`         | Start the server on port 3000   |
| `npm test`          | Run all tests                   |
| `npm run lint`      | Run ESLint                      |
| `npm run format:check` | Check Prettier formatting    |
