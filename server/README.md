# Loopmart server — "the shop that never loses an order"

An order system for small sellers who take orders by chat.
The old React shop (in the repo root) and the old `backend/` stay as they are;
all new work happens here.

## Run it

```bash
cd server
npm install
npm test        # run the tests
npm run dev     # start on http://localhost:4000 (restarts on file changes)
```

Data lives in `loopmart.db` (a SQLite file, created on first start, not committed).
Delete it to start over with the demo products.

## What's here

| File | What it does |
|------|--------------|
| `src/db.js` | Opens the SQLite file, creates tables, adds demo products |
| `src/app.js` | The HTTP routes (Express) |
| `src/index.js` | Starts the server |
| `test/` | Tests, run with Node's built-in test runner |

Routes so far: `GET /health`, `GET /products`.

## Why these choices (simple version)

- **Express**: the same tool as the old backend, so nothing new to learn there.
- **SQLite**: a real SQL database in one file, no server or password needed.
  It has *transactions* ("do all of these steps or none of them"),
  which is what step 1 needs so the last item is never sold twice.
  We can move to Postgres later if we need to.
- **Prices in cents** (`price_cents`): whole numbers avoid rounding errors like 0.1 + 0.2.

## The plan

1. **Orders and stock**: placing an order takes stock in one transaction; the last item is never sold twice. ← next
2. **Idempotency**: the same chat message received twice makes one order.
3. **History**: every change to an order is recorded (an event log).
4. **Live seller board**: those events feed a page that updates live.
5. **Trending items and abandoned carts**, computed from the events.
6. **Chat to draft order**: an AI turns a chat message into a draft order.
7. **Chaos button and load test**: a simulated rush with duplicates and a crash loses no order and duplicates none.
