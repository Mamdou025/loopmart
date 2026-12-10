// Step 1 tests: orders take stock, and the last item is never sold twice.
const test = require('node:test');
const assert = require('node:assert');
const { start } = require('./helpers');

const LAST_ONE = 11; // "maiores" starts with stock 1

test('an order takes stock and is saved with its items', async () => {
  const app = await start();
  const before = app.stockOf(1);
  const res = await app.post('/orders', { customerName: 'Awa', items: [{ productId: 1, qty: 2 }] });
  assert.strictEqual(res.status, 201);
  const order = await res.json();
  assert.strictEqual(order.customer_name, 'Awa');
  assert.strictEqual(order.items.length, 1);
  assert.strictEqual(order.total_cents, 2 * 30000);
  assert.strictEqual(app.stockOf(1), before - 2);

  const again = await (await fetch(`${app.base}/orders/${order.id}`)).json();
  assert.strictEqual(again.id, order.id);
  await app.close();
});

test('ordering more than is in stock is refused with 409', async () => {
  const app = await start();
  const res = await app.post('/orders', { customerName: 'Awa', items: [{ productId: LAST_ONE, qty: 2 }] });
  assert.strictEqual(res.status, 409);
  const body = await res.json();
  assert.strictEqual(body.error, 'out_of_stock');
  assert.strictEqual(body.available, 1);
  assert.strictEqual(app.stockOf(LAST_ONE), 1); // nothing taken
  await app.close();
});

test('all or nothing: if one item is short, no stock is taken for the others', async () => {
  const app = await start();
  const before = app.stockOf(1);
  const res = await app.post('/orders', {
    customerName: 'Awa',
    items: [{ productId: 1, qty: 1 }, { productId: LAST_ONE, qty: 5 }],
  });
  assert.strictEqual(res.status, 409);
  assert.strictEqual(app.stockOf(1), before); // the first item was given back (rolled back)
  const orders = await (await fetch(`${app.base}/orders`)).json();
  assert.strictEqual(orders.length, 0);
  await app.close();
});

test('20 buyers rush the last item at once: exactly one gets it', async () => {
  const app = await start();
  const results = await Promise.all(
    Array.from({ length: 20 }, (_, i) =>
      app.post('/orders', { customerName: `buyer ${i}`, items: [{ productId: LAST_ONE, qty: 1 }] })
    )
  );
  const statuses = results.map((r) => r.status);
  assert.strictEqual(statuses.filter((s) => s === 201).length, 1);
  assert.strictEqual(statuses.filter((s) => s === 409).length, 19);
  assert.strictEqual(app.stockOf(LAST_ONE), 0);
  await app.close();
});

test('bad requests get a clear 400 or 404', async () => {
  const app = await start();
  const cases = [
    [{ items: [{ productId: 1, qty: 1 }] }, 400], // no name
    [{ customerName: 'Awa', items: [] }, 400], // no items
    [{ customerName: 'Awa', items: [{ productId: 1, qty: 0 }] }, 400], // qty 0
    [{ customerName: 'Awa', items: [{ productId: 999, qty: 1 }] }, 404], // no such product
  ];
  for (const [body, status] of cases) {
    assert.strictEqual((await app.post('/orders', body)).status, status, JSON.stringify(body));
  }
  await app.close();
});
