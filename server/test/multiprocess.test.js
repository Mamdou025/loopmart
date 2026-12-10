// The strongest check: several separate server processes share ONE database
// file (like running the app on several machines), and all rush the last item.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { fork } = require('node:child_process');

const WORKER = path.join(__dirname, 'rush-worker.js');

test('4 processes x 10 buyers on the same file: the last item is sold once', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'loopmart-'));
  const file = path.join(dir, 'shop.db');
  require('../src/db').openDb(file).close(); // create and seed it once

  const runs = Array.from({ length: 4 }, () =>
    new Promise((resolve, reject) => {
      const child = fork(WORKER, [file]);
      child.on('message', resolve);
      child.on('error', reject);
    })
  );
  const statuses = (await Promise.all(runs)).flat();

  assert.strictEqual(statuses.length, 40);
  assert.strictEqual(statuses.filter((s) => s === 201).length, 1);
  assert.strictEqual(statuses.filter((s) => s === 409).length, 39);
  fs.rmSync(dir, { recursive: true, force: true });
});
