const { openDb } = require('../src/db');
const { createApp } = require('../src/app');

// Start the app on a random free port with a fresh database (in memory by default).
async function start(file = ':memory:') {
  const db = openDb(file);
  const server = createApp(db).listen(0);
  await new Promise((r) => server.once('listening', r));
  const base = `http://localhost:${server.address().port}`;
  const post = (path, body) =>
    fetch(base + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const stockOf = (id) => db.prepare('SELECT stock FROM products WHERE id = ?').get(id).stock;
  return { base, db, post, stockOf, close: () => new Promise((r) => server.close(r)) };
}

module.exports = { start };
