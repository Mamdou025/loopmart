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
