// Builds the Express app. Kept separate from index.js so tests can start it
// with a throwaway in-memory database.
const express = require('express');

function createApp(db) {
  const app = express();
  app.use(express.json());

  app.get('/health', (req, res) => res.json({ ok: true }));

  app.get('/products', (req, res) => {
    res.json(db.prepare('SELECT * FROM products ORDER BY id').all());
  });

  return app;
}

module.exports = { createApp };
