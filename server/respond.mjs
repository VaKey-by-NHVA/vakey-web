// Explicit media ranges override wildcards; q=0 excludes a representation.
export function negotiate(accept = '*/*', markdownOnly = false) {
  const ranges = accept.toLowerCase().split(',').map(item => {
    const [type, ...parameters] = item.trim().split(';').map(part => part.trim());
    const qParam = parameters.find(parameter => parameter.startsWith('q='));
    const qIndex = parameters.findIndex(parameter => parameter.startsWith('q='));
    const mediaParameters = qIndex < 0 ? parameters : parameters.slice(0, qIndex);
    const supported = mediaParameters.every(parameter => /^charset\s*=\s*(?:utf-8|"utf-8")$/.test(parameter));
    const raw = qParam?.slice(2);
    const q = raw === undefined ? 1 : /^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?)$/.test(raw) ? Number(raw) : 0;
    return { type, q, supported };
  });
  function quality(type) {
    for (const candidate of [type, 'text/*', '*/*']) {
      const matches = ranges.filter(range => range.type === candidate && range.supported);
      if (matches.length) return Math.max(...matches.map(range => range.q));
    }
    return 0;
  }
  const html = markdownOnly ? 0 : quality('text/html');
  const markdown = quality('text/markdown');
  if (!html && !markdown) return null;
  // A wildcard-only request stays HTML; an explicit equal preference selects Markdown.
  return markdown > html || (markdown === html && ranges.some(r => r.type === 'text/markdown' && r.q > 0)) ? 'markdown' : 'html';
}

export function respond({ path, accept, method = 'GET' }, pages) {
  const headers = { Vary: 'Accept', 'Cache-Control': 'private, no-cache', 'X-Content-Type-Options': 'nosniff' };
  if (!['GET', 'HEAD'].includes(method)) return {
    status: 405, headers: { ...headers, Allow: 'GET, HEAD', 'Content-Type': 'text/plain; charset=utf-8' }, body: 'Method not allowed. Use GET or HEAD.\n',
  };
  const normalized = path.replace(/\/$/, '') || '/';
  const mdPath = normalized === '/index.md' ? '/' : normalized.endsWith('.md') ? normalized.slice(0, -3) : null;
  const page = Object.hasOwn(pages, mdPath ?? normalized) ? pages[mdPath ?? normalized] : null;
  const format = negotiate(accept, Boolean(mdPath && page));
  if (!format) return {
    status: 406, headers: { ...headers, 'Content-Type': 'text/plain; charset=utf-8' },
    body: method === 'HEAD' ? '' : 'Not acceptable. Available representations: text/html and text/markdown.\n',
  };
  const representation = mdPath && page ? 'markdown' : format;
  headers['Content-Type'] = representation === 'markdown' ? 'text/markdown; charset=utf-8' : 'text/html; charset=utf-8';
  if (page) {
    headers.Link = `<${normalized === '/' ? '/index.md' : (mdPath ? normalized : normalized + '.md')}>; rel="alternate"; type="text/markdown"`;
    return { status: 200, headers, body: method === 'HEAD' ? '' : page[representation] };
  }
  headers['X-Robots-Tag'] = 'noindex';
  const body = representation === 'markdown'
    ? '# 404 — Page not found\n\nThe requested VaKey page does not exist. Visit the [homepage](/), [agent guide](/llms.txt), or [sitemap](/sitemap.xml) to find available information.\n'
    : '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found — VaKey</title></head><body><main><h1>404 — Page not found</h1><p>The requested VaKey page does not exist.</p><p>Visit the <a href="/">homepage</a>, <a href="/llms.txt">agent guide</a>, or <a href="/sitemap.xml">sitemap</a>.</p></main></body></html>';
  return { status: 404, headers, body: method === 'HEAD' ? '' : body };
}
