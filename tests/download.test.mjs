import { test } from 'node:test';
import assert from 'node:assert/strict';
import download from '../api/download.js';

test('download redirects to the latest Windows ZIP', async () => {
  const originalFetch = globalThis.fetch;
  const url = 'https://github.com/VaKey-by-NHVA/vakey-app/releases/download/v3/VaKey-3-win-x64.zip';
  globalThis.fetch = async () => ({ ok: true, json: async () => ({ assets: [{ name: 'VaKey-3-win-x64.zip', browser_download_url: url }] }) });
  const headers = {};
  const res = { setHeader: (name, value) => { headers[name] = value; }, end() {} };
  try {
    await download({ method: 'GET' }, res);
    assert.equal(res.statusCode, 302);
    assert.equal(headers.Location, url);
  } finally { globalThis.fetch = originalFetch; }
});

test('download fails clearly when the release has no ZIP', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => ({ ok: true, json: async () => ({ assets: [] }) });
  const res = { setHeader() {}, end(body) { this.body = body; } };
  try {
    await download({ method: 'GET' }, res);
    assert.equal(res.statusCode, 503);
    assert.match(res.body, /unavailable/);
  } finally { globalThis.fetch = originalFetch; }
});
