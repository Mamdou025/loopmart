// Opens the SQLite database and creates the tables if they don't exist yet.
// SQLite keeps everything in one file (or in memory for tests): no server to run.
const Database = require('better-sqlite3');

function openDb(file = process.env.DB_FILE || 'loopmart.db') {
  const db = new Database(file);
  db.pragma('journal_mode = WAL'); // safer writes if the process crashes
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id          INTEGER PRIMARY KEY,
      title       TEXT    NOT NULL,
      price_cents INTEGER NOT NULL CHECK (price_cents >= 0),
      category    TEXT,
      image_url   TEXT,
      stock       INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0)
    );
  `);

  seedIfEmpty(db);
  return db;
}

// A few demo products so there is something to look at on day one.
function seedIfEmpty(db) {
  const { n } = db.prepare('SELECT COUNT(*) AS n FROM products').get();
  if (n > 0) return;
  const insert = db.prepare(
    'INSERT INTO products (title, price_cents, category, image_url, stock) VALUES (?, ?, ?, ?, ?)'
  );
  const demo = [
    ['Polaroid camera', 22000, 'electronics', 'https://images.unsplash.com/photo-1565622871630-8e453c4b6ed9?w=600', 3],
    ['Sunflower bouquet', 3400, 'garden', 'https://images.unsplash.com/photo-1538426455889-1311ea3dad57?w=600', 10],
    ['Handmade candle', 1500, 'home', 'https://images.unsplash.com/photo-1563529427727-cb7f13f3a756?w=600', 1],
  ];
  db.transaction(() => demo.forEach((row) => insert.run(...row)))();
}

module.exports = { openDb };
