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

Then, in a second terminal, start the old shop UI (it talks to the server):

```bash
npm start       # from the repo root: http://localhost:3000
```

Data lives in `loopmart.db` (a SQLite file, created on first start, not committed).
Delete it to start over with the demo products.

## What's here

| File | What it does |
|------|--------------|
| `src/db.js` | Opens the SQLite file, creates tables, adds demo products |
| `src/app.js` | The HTTP routes (Express) |
| `src/orders.js` | Placing an order: checks and takes stock in one transaction |
| `src/seed-products.json` | The old shop's sample products, with stock counts |
| `src/index.js` | Starts the server |
| `test/` | Tests, run with Node's built-in test runner |

Routes so far:

| Route | What it does |
|-------|--------------|
| `GET /health` | Is the server up? |
| `GET /products` | Products with their stock |
| `POST /orders` | Place an order: `{ "customerName": "Awa", "items": [{ "productId": 11, "qty": 1 }] }` |
| `GET /orders`, `GET /orders/:id` | List orders / one order with its items |

`POST /orders` answers `201` with the order, `409 out_of_stock` if there isn't enough
(and then **nothing** is taken), `400` for a bad request, `404` for an unknown product.

## Step 1: how "the last item is never sold twice" works

1. The whole order runs inside one **transaction**: either every step happens, or none does.
2. Stock is taken with one statement that checks and changes at the same time:
   `UPDATE products SET stock = stock - 1 WHERE id = 11 AND stock >= 1`.
   If it changed 0 rows, there wasn't enough: we stop and the transaction rolls back.
3. The table refuses negative stock (`CHECK (stock >= 0)`) as a last safety net.

The tests prove it: 20 buyers rushing the last item at once, and 4 separate server
processes sharing one database file, always give exactly one sale.

## Why these choices (simple version)

- **Express**: the same tool as the old backend, so nothing new to learn there.
- **SQLite**: a real SQL database in one file, no server or password needed.
  It has *transactions* ("do all of these steps or none of them"),
  which is what step 1 needs so the last item is never sold twice.
  We can move to Postgres later if we need to.
- **Prices in cents** (`price_cents`): whole numbers avoid rounding errors like 0.1 + 0.2.

## The plan

1. **Orders and stock**: placing an order takes stock in one transaction; the last item is never sold twice. ✅
2. **Idempotency**: the same chat message received twice makes one order. ← next
3. **History**: every change to an order is recorded (an event log).
4. **Live seller board**: those events feed a page that updates live.
5. **Trending items and abandoned carts**, computed from the events.
6. **Chat to draft order**: an AI turns a chat message into a draft order.
7. **Chaos button and load test**: a simulated rush with duplicates and a crash loses no order and duplicates none.
