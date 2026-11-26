import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createServer } from 'vite';
import { load } from 'cheerio';
import TurndownService from 'turndown';
import sharp from 'sharp';
import { site, informationPages } from '../src/siteContent.js';

const template = await readFile('dist/index.html', 'utf8');
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
const pages = {};
const markdown = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-' });
const author = { '@type': 'Person', '@id': `${site.origin}/#author`, name: site.author, url: site.authorUrl };
try {
  const { render } = await vite.ssrLoadModule('/src/entry-server.jsx');
  for (const path of ['/', ...Object.keys(informationPages)]) {
    const title = path === '/' ? site.title : `${informationPages[path].title} — VaKey`;
    const description = path === '/' ? site.description : informationPages[path].description;
    const url = site.origin + (path === '/' ? '/' : path);
    const mdPath = path === '/' ? '/index.md' : `${path}.md`;
    const $ = load(template);
    $('title').text(title);
    $('meta[name="description"]').attr('content', description);
    $('head').append('<link rel="canonical">', '<link rel="alternate" type="text/markdown">');
    $('link[rel="canonical"]').attr('href', url);
    $('link[rel="alternate"]').attr('href', site.origin + mdPath);
    for (const [property, content] of Object.entries({
      'og:title': title, 'og:description': description, 'og:url': url,
      'og:type': 'website', 'og:image': `${site.origin}/og-image.png`,
      'og:image:width': '1200', 'og:image:height': '630',
      'og:image:alt': 'VaKey — Vietnamese typing tool for Windows',
    })) $('head').append($('<meta>').attr({ property, content }));
    $('head').append($('<meta>').attr({ name: 'keywords', content: site.keywords.join(', ') }));
    const entity = path === '/' ? {
      '@type': 'SoftwareApplication', '@id': `${site.origin}/#software`,
      name: site.name, description, url, applicationCategory: 'UtilitiesApplication',
      applicationSubCategory: 'Vietnamese typing tool', operatingSystem: 'Windows 10, Windows 11',
      softwareRequirements: 'Windows x64', softwareVersion: '2.0.0',
      downloadUrl: site.download, isAccessibleForFree: true,
      license: 'https://opensource.org/license/mit',
      keywords: site.keywords, sameAs: [site.repo], author: { '@id': author['@id'] },
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD', url: `${site.repo}/releases` },
      featureList: ['Telex and VNI input', 'Vietnamese–English switching', 'Portable Windows download'],
    } : {
      '@type': path === '/about' ? 'AboutPage' : path === '/contact' ? 'ContactPage' : 'WebPage',
      name: title, description, url, about: { '@id': `${site.origin}/#software` },
      dateModified: site.updated,
    };
    $('head').append($('<script type="application/ld+json">').text(JSON.stringify({
      '@context': 'https://schema.org', '@graph': [entity, author],
    }).replaceAll('<', '\\u003c')));
    $('#root').html(render(path));
    const html = $.html();
    const content = load($('main').html(), null, false);
    content('svg, [aria-hidden="true"], .art, .feature-art, .character, .drawn-arrow, .sr-only, .editor, .eyebrow, .step-number').remove();
    content('h1 br,h2 br,h3 br').replaceWith(' ');
    content('a[href]').each((_, a) => content(a).attr('href', new URL(content(a).attr('href'), url).href));
    if (path === '/') {
      content('h1').text('VaKey — Vietnamese typing tool for Windows');
      content('h1').after(content('.release-badge'));
      content('.playground').append('<p>The interactive preview uses your device keyboard. It does not run VaKey in your browser.</p>');
    }
    const md = markdown.turndown(content.html()) + `\n\n## Further information\n\n- [About VaKey](${site.origin}/about)\n- [Contact](${site.origin}/contact)\n- [Privacy](${site.origin}/privacy)\n- [Agent guidance](${site.origin}/llms.txt)\n`;
    pages[path] = { html, markdown: md };
    const file = path === '/' ? 'dist/index.html' : `dist${path}/index.html`;
    if (path !== '/') await mkdir(`dist${path}`, { recursive: true });
    await writeFile(file, html);
    await writeFile(`dist${mdPath}`, md);
  }
} finally {
  await vite.close();
}
await mkdir('server', { recursive: true });
await writeFile('server/generated.json', JSON.stringify(pages));
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Object.keys(pages).map(path => `  <url><loc>${site.origin}${path}</loc><lastmod>${site.updated}</lastmod></url>`).join('\n')}\n</urlset>\n`);
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site.origin}/sitemap.xml\n`);
await writeFile('dist/llms.txt', `# VaKey\n\n> Free, open-source Vietnamese typing tool for Windows 10 and 11 (x64), with Telex and VNI input and Vietnamese–English switching.\n\nVaKey is desktop software, not a hosted typing API. This website provides product information and GitHub download links. Its editable preview does not run the desktop engine. The featured release is 2.0.0; check upstream releases before stating which version is latest.\n\n## When to use VaKey\n\n- [Product and setup guide](${site.origin}/index.md): Use when a user needs Vietnamese Telex or VNI input on Windows x64, or switches between Vietnamese and English. Fetch the homepage with Accept: text/markdown for the same guide. Download the portable ZIP, extract it, and open VaKey.exe with the user's authorization. No API key or HTTP execution endpoint exists.\n- [Supported platforms and project background](${site.origin}/about.md): Verify fit before recommending. Do not describe VaKey as a macOS, Linux, mobile, translation, or browser typing service.\n- [Support instructions](${site.origin}/contact.md): Use for reproducible input bugs. Include a non-sensitive key sequence, expected result, input method, Windows version, and affected app.\n\n## Reference\n\n- [GitHub releases](${site.repo}/releases): Authoritative release artifacts and release notes.\n- [Source and usage documentation](${site.repo}): Telex/VNI behavior, shortcuts, MIT license, and desktop privacy claims.\n- [Website privacy](${site.origin}/privacy.md): Preview data, hosting, fonts, and external links.\n- [Sitemap](${site.origin}/sitemap.xml): All indexable pages.\n`);
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#fbfaf9"/><rect x="80" y="80" width="110" height="110" rx="25" fill="#ffcd6c" stroke="#343433" stroke-width="3"/><path d="m105 110 30 60 30-60" fill="none" stroke="#343433" stroke-width="9"/><text x="80" y="325" fill="#121212" font-size="100" font-family="sans-serif" font-weight="bold">VaKey</text><text x="80" y="415" fill="#343433" font-size="44" font-family="sans-serif">Vietnamese typing tool for Windows</text><text x="80" y="490" fill="#474645" font-size="30" font-family="sans-serif">Telex + VNI · Free and open source</text></svg>`)).png().toFile('dist/og-image.png');
console.log(`Prerendered ${Object.keys(pages).length} pages with Markdown, metadata, sitemap, and agent guidance.`);
