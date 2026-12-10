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
