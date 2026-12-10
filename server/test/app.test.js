const test = require('node:test');
const assert = require('node:assert');
const { start } = require('./helpers');

test('health check answers', async () => {
  const app = await start();
  const res = await fetch(`${app.base}/health`);
  assert.deepStrictEqual(await res.json(), { ok: true });
  await app.close();
});

test("the old shop's products are listed with their stock", async () => {
  const app = await start();
  const products = await (await fetch(`${app.base}/products`)).json();
  assert.strictEqual(products.length, 15);
  assert.ok(products.every((p) => Number.isInteger(p.stock)));
  await app.close();
});

test('a seller can add a product with its stock', async () => {
  const app = await start();
  const res = await app.post('/products', { title: 'Shea butter', price_cents: 1200, category: 'beauty', stock: 4 });
  assert.strictEqual(res.status, 201);
  const p = await res.json();
  assert.strictEqual(p.stock, 4);
  assert.strictEqual((await app.post('/products', { title: '', price_cents: 1, stock: 1 })).status, 400);
  assert.strictEqual((await app.post('/products', { title: 'x', price_cents: 1.5, stock: 1 })).status, 400);
  await app.close();
});
