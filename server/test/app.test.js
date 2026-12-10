// Run with: npm test   (uses Node's built-in test runner, nothing to install)
const test = require('node:test');
const assert = require('node:assert');
const { openDb } = require('../src/db');
const { createApp } = require('../src/app');

// Start the app on a random free port with a fresh in-memory database.
async function start() {
  const server = createApp(openDb(':memory:')).listen(0);
  await new Promise((r) => server.once('listening', r));
  const base = `http://localhost:${server.address().port}`;
  return { base, close: () => server.close() };
}

test('health check answers', async () => {
  const { base, close } = await start();
  const res = await fetch(`${base}/health`);
  assert.deepStrictEqual(await res.json(), { ok: true });
  close();
});

test('demo products are listed with their stock', async () => {
  const { base, close } = await start();
  const products = await (await fetch(`${base}/products`)).json();
  assert.strictEqual(products.length, 3);
  assert.ok(products.every((p) => Number.isInteger(p.stock)));
  close();
});
