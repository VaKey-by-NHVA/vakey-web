import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { load } from 'cheerio';
import sharp from 'sharp';
import { negotiate } from '../server/respond.mjs';
import { createSiteServer } from '../scripts/serve-built.mjs';
import handler from '../api/site.js';
import { site } from '../src/siteContent.js';

let server;
let base;
before(async () => {
  server = await createSiteServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => new Promise(resolve => server.close(resolve)));

const paths = ['/', '/about', '/contact', '/privacy'];
for (const path of paths) {
  test(`${path}: meaningful HTML, headings, metadata, and schema without JavaScript`, async () => {
    const response = await fetch(base + path, { headers: { Accept: 'text/html' } });
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /^text\/html/);
    assert.match(response.headers.get('vary'), /Accept/i);
    const $ = load(await response.text());
    assert.ok($('main').text().replace(/\s+/g, ' ').trim().length >= 500);
    assert.equal($('main h1').length, 1);
    let level = 0;
    $('main h1,main h2,main h3,main h4,main h5,main h6').each((_, node) => {
      const next = Number(node.tagName.slice(1));
      assert.ok(next <= level + 1, `heading jump ${level} to ${next}`);
      level = next;
    });
    assert.equal($('html').attr('lang'), 'en');
    assert.equal($('link[rel=canonical]').attr('href'), site.origin + path);
    assert.equal($('meta[property="og:type"]').attr('content'), 'website');
    assert.equal($('meta[property="og:image"]').attr('content'), `${site.origin}/og-image.png`);
    const graph = JSON.parse($('script[type="application/ld+json"]').text());
    assert.equal(graph['@context'], 'https://schema.org');
    assert.ok(graph['@graph'].every(entity => entity.name && entity['@type']));
    assert.equal(graph['@graph'].some(entity => entity['@type'] === 'Organization'), false, 'Do not invent organization details');
    if (path === '/') {
      const app = graph['@graph'].find(entity => entity['@type'] === 'SoftwareApplication');
      assert.equal(app.downloadUrl, site.download);
      assert.equal(app.offers.price, '0');
      assert.ok(app.keywords.includes('Vietnamese typing tool'));
      assert.match($('title').text(), /VaKey.*Vietnamese typing tool/);
      assert.match($('h1').text(), /Vietnamese typing tool/);
      assert.equal($('a[href="' + site.download + '"]').length, 3);
      assert.equal($('#typing-preview').text(), 'Xin chào, thế giới!');
      assert.equal($('#navigation').length, 1);
    }
    for (const link of $('script[src],link[rel=stylesheet]').toArray()) {
      const asset = $(link).attr('src') ?? $(link).attr('href');
      assert.equal((await fetch(base + asset)).status, 200);
    }
  });
  test(`${path}: negotiated and explicit Markdown agree`, async () => {
    const response = await fetch(base + path, { headers: { Accept: 'text/markdown' } });
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /^text\/markdown/);
    assert.match(response.headers.get('vary'), /Accept/);
    const body = await response.text();
    assert.match(body, /^# /);
    assert.ok(body.length > 500);
    assert.doesNotMatch(body, /<script|<svg|<div/);
    const explicit = await fetch(base + (path === '/' ? '/index.md' : path + '.md'));
    assert.equal(explicit.status, 200);
    assert.match(explicit.headers.get('content-type'), /^text\/markdown/);
    assert.equal(await explicit.text(), body);
  });
}

test('Accept negotiation honors weights, specificity, exclusions and tie preference', async () => {
  const cases = [
    [undefined, 'html'], ['*/*', 'html'], ['text/*', 'html'],
    ['text/html', 'html'], ['text/markdown', 'markdown'],
    ['text/html,text/markdown', 'markdown'],
    ['text/html;q=1,text/markdown;q=0.5', 'html'],
    ['text/html;q=0.2,text/markdown;q=0.9', 'markdown'],
    ['text/markdown;q=0,*/*;q=1', 'html'],
    ['text/html;q=0,text/*;q=0.8', 'markdown'],
    ['text/html;q=0,text/markdown;q=0,*/*', null],
    ['application/json', null], ['text/markdown;q=bogus', null],
    ['TEXT/MARKDOWN; charset=utf-8; q=1', 'markdown'],
    ['text/markdown;charset=iso-8859-1', null],
    ['text/html;level=1', null],
  ];
  for (const [accept, expected] of cases) assert.equal(negotiate(accept), expected, accept);
  const rejected = await fetch(base, { headers: { Accept: 'application/json' } });
  assert.equal(rejected.status, 406);
  assert.match(await rejected.text(), /text\/html and text\/markdown/);
  assert.equal((await fetch(base + '/index.md', { headers: { Accept: 'text/html' } })).status, 406);
});

test('unknown paths retain 404 and supply useful negotiated error bodies', async () => {
  for (const path of ['/missing-page', '/missing.md', '/assets/missing.js', '/__proto__']) {
    for (const accept of ['text/html', 'text/markdown']) {
      const response = await fetch(base + path, { headers: { Accept: accept } });
      assert.equal(response.status, 404);
      assert.ok(response.headers.get('content-type').startsWith(accept));
      assert.match(response.headers.get('vary'), /Accept/);
      assert.equal(response.headers.get('x-robots-tag'), 'noindex');
      const body = await response.text();
      assert.ok(body.length > 20);
      assert.match(body, /llms\.txt/);
      assert.match(body, /sitemap\.xml/);
      if (accept === 'text/markdown') assert.match(body, /^# 404/);
    }
  }
});

test('HEAD and unsupported methods have correct semantics', async () => {
  for (const path of ['/', '/about', '/missing']) {
    const response = await fetch(base + path, { method: 'HEAD', headers: { Accept: 'text/markdown' } });
    assert.equal(response.status, path === '/missing' ? 404 : 200);
    assert.match(response.headers.get('content-type'), /^text\/markdown/);
    assert.equal(await response.text(), '');
  }
  const response = await fetch(base, { method: 'POST' });
  assert.equal(response.status, 405);
  assert.equal(response.headers.get('allow'), 'GET, HEAD');
});

test('sitemap, robots, llms.txt and their local links are valid and accessible', async () => {
  const sitemap = await fetch(base + '/sitemap.xml');
  assert.match(sitemap.headers.get('content-type'), /application\/xml/);
  const xml = await sitemap.text();
  assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>/);
  const $ = load(xml, { xmlMode: true });
  assert.equal($('urlset').attr('xmlns'), 'http://www.sitemaps.org/schemas/sitemap/0.9');
  assert.deepEqual($('loc').map((_, n) => $(n).text()).get(), paths.map(path => site.origin + path));
  $('lastmod').each((_, n) => assert.equal($(n).text(), site.updated));
  const robots = await fetch(base + '/robots.txt');
  assert.equal(robots.status, 200);
  assert.match(await robots.text(), /User-agent: \*\nAllow: \/\n\nSitemap: https:\/\/vakey-web.vercel.app\/sitemap.xml/);
  const llms = await fetch(base + '/llms.txt');
  assert.equal(llms.status, 200);
  const text = await llms.text();
  assert.match(text, /^# VaKey\n\n> /);
  assert.match(text, /## When to use VaKey/);
  assert.match(text, /No API key or HTTP execution endpoint exists/);
  for (const section of text.split(/^## /m).slice(1)) {
    for (const line of section.split('\n').slice(1).filter(Boolean)) assert.match(line, /^- \[.+\]\(https:\/\/.+\): /);
  }
  for (const [, url] of text.matchAll(/\]\((https:\/\/vakey-web\.vercel\.app[^)]+)\)/g)) {
    assert.equal((await fetch(url.replace(site.origin, base))).status, 200, url);
  }
});

test('social image and existing icons are delivered as real assets', async () => {
  const response = await fetch(base + '/og-image.png');
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /image\/png/);
  const metadata = await sharp(Buffer.from(await response.arrayBuffer())).metadata();
  assert.equal(metadata.width, 1200);
  assert.equal(metadata.height, 630);
  for (const path of ['/favicon.svg', '/icons.svg']) assert.equal((await fetch(base + path)).status, 200);
});

test('Vercel routing dispatches page variants before static files and preserves unknown paths', async () => {
  const config = JSON.parse(await readFile('vercel.json', 'utf8'));
  assert.equal(config.functions['api/site.js'].includeFiles, 'server/generated.json');
  for (const path of [...paths, '/index.md', '/about.md', '/contact.md', '/privacy.md', '/not-found']) {
    const route = config.routes.find(r => r.src && new RegExp(`^${r.src}$`).test(path));
    const destination = path.replace(new RegExp(`^${route.src}$`), route.dest);
    const headers = {};
    let status;
    let body;
    handler({ url: destination, method: 'GET', headers: { accept: 'text/markdown' } }, {
      setHeader: (key, value) => { headers[key] = value; },
      set statusCode(value) { status = value; },
      end: value => { body = value; },
    });
    assert.equal(status, path === '/not-found' ? 404 : 200, path);
    assert.match(headers['Content-Type'], /text\/markdown/);
    assert.match(body, /^# /);
  }
});
