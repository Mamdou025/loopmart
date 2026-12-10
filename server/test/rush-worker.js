// Helper for multiprocess.test.js (not a test itself): starts a server on the
// given database file, fires 10 orders for the last item, reports the statuses.
const { start } = require('./helpers');

(async () => {
  const app = await start(process.argv[2]);
  const results = await Promise.all(
    Array.from({ length: 10 }, () => app.post('/orders', { customerName: 'rush', items: [{ productId: 11, qty: 1 }] }))
  );
  process.send(results.map((r) => r.status));
  await app.close();
  app.db.close();
  process.exit(0);
})();
