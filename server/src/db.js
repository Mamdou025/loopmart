// Opens the SQLite database and creates the tables if they don't exist yet.
// SQLite keeps everything in one file (or in memory for tests): no server to run.
const Database = require('better-sqlite3');
const seedProducts = require('./seed-products.json');

function openDb(file = process.env.DB_FILE || 'loopmart.db') {
  const db = new Database(file);
  db.pragma('journal_mode = WAL'); // safer writes if the process crashes
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000'); // if another process is writing, wait instead of failing

  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id            INTEGER PRIMARY KEY,
      title         TEXT    NOT NULL,
      description   TEXT,
      price_cents   INTEGER NOT NULL CHECK (price_cents >= 0),
      category      TEXT,
      image_url     TEXT,
      seller        TEXT,
      seller_avatar TEXT,
      -- The database itself refuses negative stock: a last line of defence.
      stock         INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id            INTEGER PRIMARY KEY,
      customer_name TEXT    NOT NULL,
      status        TEXT    NOT NULL DEFAULT 'placed',
      total_cents   INTEGER NOT NULL,
      created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    -- One row per product in an order. The price is copied at order time,
    -- so changing a product's price later does not change old orders.
    CREATE TABLE IF NOT EXISTS order_items (
      order_id    INTEGER NOT NULL REFERENCES orders(id),
      product_id  INTEGER NOT NULL REFERENCES products(id),
      qty         INTEGER NOT NULL CHECK (qty > 0),
      price_cents INTEGER NOT NULL,
      PRIMARY KEY (order_id, product_id)
    );
  `);

  seedIfEmpty(db);
  return db;
}

// The old shop's sample products (src/data/images.js), now with a stock count.
function seedIfEmpty(db) {
  const { n } = db.prepare('SELECT COUNT(*) AS n FROM products').get();
  if (n > 0) return;
  const insert = db.prepare(`
    INSERT INTO products (title, description, price_cents, category, image_url, seller, seller_avatar, stock)
    VALUES (@title, @description, @price_cents, @category, @image_url, @seller, @seller_avatar, @stock)
  `);
  db.transaction(() => seedProducts.forEach((p) => insert.run(p)))();
}

module.exports = { openDb };
