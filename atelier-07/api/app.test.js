const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('./app');
let server, base;
const log = { info() {}, error() {} };
before(async () => {
  server = createApp({ log }).listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { await new Promise(resolve => server.close(resolve)); });
test('health endpoint returns 200', async () => {
  const res = await fetch(`${base}/api/health`);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).status, 'ok');
});
test('intentional error returns 500 and metrics increment', async () => {
  const res = await fetch(`${base}/error`);
  assert.equal(res.status, 500);
  await res.text();
  await new Promise(resolve => setImmediate(resolve));
  const metrics = await (await fetch(`${base}/metrics`)).text();
  assert.match(metrics, /^http_errors_total 1$/m);
  assert.match(metrics, /http_requests_total\{[^\n]*status="500"/);
  assert.match(metrics, /process_resident_memory_bytes/);
});
test('database not configured returns 503', async () => {
  const res = await fetch(`${base}/api/db`);
  assert.equal(res.status, 503);
  await res.text();
});
