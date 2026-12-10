// Builds the Express app. Kept separate from index.js so tests can start it
// with a throwaway in-memory database.
const express = require('express');
const { createOrderService, OrderError } = require('./orders');

function createApp(db) {
  const app = express();
  const orders = createOrderService(db);
  app.use(express.json());

  // CORS: lets the shop UI (a different address, e.g. localhost:3000) call this server.
  app.use((req, res, next) => {
    res.set('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || '*');
    res.set('Access-Control-Allow-Headers', 'Content-Type');
    res.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });

  app.get('/health', (req, res) => res.json({ ok: true }));

  app.get('/products', (req, res) => {
    res.json(db.prepare('SELECT * FROM products ORDER BY id').all());
  });

  // Add a product (the "Sell" page). Prices arrive in cents.
  app.post('/products', (req, res) => {
    const b = req.body || {};
    const title = typeof b.title === 'string' ? b.title.trim() : '';
    const price = Number(b.price_cents);
    const stock = Number(b.stock);
    if (!title) return res.status(400).json({ error: 'bad_request', message: 'title is required' });
    if (!Number.isInteger(price) || price < 0) {
      return res.status(400).json({ error: 'bad_request', message: 'price_cents must be a whole number of 0 or more' });
    }
    if (!Number.isInteger(stock) || stock < 0) {
      return res.status(400).json({ error: 'bad_request', message: 'stock must be a whole number of 0 or more' });
    }
    const text = (v) => (typeof v === 'string' && v.trim() ? v.trim() : null);
    const { lastInsertRowid } = db
      .prepare(
        `INSERT INTO products (title, description, price_cents, category, image_url, seller, seller_avatar, stock)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(title, text(b.description), price, text(b.category), text(b.image_url), text(b.seller), text(b.seller_avatar), stock);
    res.status(201).json(db.prepare('SELECT * FROM products WHERE id = ?').get(lastInsertRowid));
  });

  // Place an order: { customerName: "Awa", items: [{ productId: 11, qty: 1 }] }
  app.post('/orders', (req, res) => {
    res.status(201).json(orders.placeOrder(req.body));
  });

  app.get('/orders', (req, res) => res.json(orders.listOrders()));

  app.get('/orders/:id', (req, res) => {
    const order = orders.getOrder(Number(req.params.id));
    if (!order) return res.status(404).json({ error: 'not_found' });
    res.json(order);
  });

  // Turns an OrderError into a clear JSON answer (e.g. 409 out_of_stock).
  app.use((err, req, res, next) => {
    if (err instanceof OrderError) {
      return res.status(err.status).json({ error: err.code, message: err.message, ...err.details });
    }
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'bad_request', message: 'Body is not valid JSON' });
    }
    console.error(err);
    res.status(500).json({ error: 'internal' });
  });

  return app;
}

module.exports = { createApp };
