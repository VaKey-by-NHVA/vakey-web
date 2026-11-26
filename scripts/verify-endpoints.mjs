import { load } from 'cheerio';

const base = (process.argv[2] ?? 'http://127.0.0.1:4173').replace(/\/$/, '');
const checks = [];
for (const path of ['/', '/about', '/contact', '/privacy']) {
  for (const accept of ['text/html', 'text/markdown']) checks.push({ path, accept, status: 200, type: accept });
}
for (const path of ['/index.md', '/about.md', '/contact.md', '/privacy.md']) checks.push({ path, accept: '*/*', status: 200, type: 'text/markdown' });
for (const accept of ['text/html', 'text/markdown']) checks.push({ path: '/__agent-readiness-missing', accept, status: 404, type: accept });
for (const [path, type] of [['/llms.txt', 'text/plain'], ['/robots.txt', 'text/plain'], ['/sitemap.xml', 'application/xml'], ['/og-image.png', 'image/png'], ['/favicon.svg', 'image/svg+xml'], ['/icons.svg', 'image/svg+xml']]) checks.push({ path, accept: '*/*', status: 200, type });
checks.push({ path: '/', accept: 'application/json', status: 406, type: 'text/plain' });
let failures = 0;
for (const check of checks) {
  try {
    const response = await fetch(base + check.path, { headers: { Accept: check.accept }, signal: AbortSignal.timeout(20000) });
    const body = Buffer.from(await response.arrayBuffer());
    const type = response.headers.get('content-type') ?? '';
    const vary = response.headers.get('vary') ?? '';
    const errors = [];
    if (response.status !== check.status) errors.push(`status ${response.status}, expected ${check.status}`);
    if (!type.startsWith(check.type)) errors.push(`type ${type}, expected ${check.type}`);
    if (!body.length) errors.push('empty body');
    if (check.accept !== '*/*' && !/\bAccept\b/i.test(vary)) errors.push('missing Vary: Accept');
    if (check.status === 404 && !body.toString().includes('/llms.txt')) errors.push('missing recovery link');
    if (check.status === 200 && check.type === 'text/html') {
      const $ = load(body.toString());
      if ($('main').text().trim().length < 500) errors.push('less than 500 characters in main');
      if (!$('link[rel=canonical]').length || !$('script[type="application/ld+json"]').length) errors.push('missing canonical/schema');
    }
    if (check.type === 'text/markdown' && !/^# /m.test(body.toString())) errors.push('missing Markdown heading');
    console.log(`${errors.length ? 'FAIL' : 'PASS'} ${check.path} [${check.accept}] → ${response.status} ${type}; Vary: ${vary || '(none)'}${errors.length ? ' — ' + errors.join('; ') : ''}`);
    if (errors.length) failures++;
  } catch (error) {
    failures++;
    console.log(`FAIL ${check.path}: ${error.message}`);
  }
}
console.log(`${checks.length - failures}/${checks.length} endpoint checks passed against ${base}`);
process.exitCode = failures ? 1 : 0;
