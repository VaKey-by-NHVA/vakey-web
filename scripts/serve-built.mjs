import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { respond } from '../server/respond.mjs';
import download from '../api/download.js';

const types = { '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain' };
export async function createSiteServer() {
  const pages = JSON.parse(await readFile('server/generated.json', 'utf8'));
  const root = resolve('dist');
  return createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/api/download') return download(req, res);
    const file = resolve(root, '.' + decodeURIComponent(url.pathname));
    if (file.startsWith(root + sep) && types[extname(file)] && ['GET', 'HEAD'].includes(req.method)) {
      try {
        const content = await readFile(file);
        res.setHeader('Content-Type', `${types[extname(file)]}${extname(file) === '.png' ? '' : '; charset=utf-8'}`);
        res.end(req.method === 'HEAD' ? '' : content);
        return;
      } catch { /* Unknown assets use the same negotiated 404 as pages. */ }
    }
    const result = respond({ path: url.pathname, accept: req.headers.accept, method: req.method }, pages);
    res.writeHead(result.status, result.headers);
    res.end(result.body);
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const server = await createSiteServer();
  server.listen(4173, '127.0.0.1', () => console.log('Built site: http://127.0.0.1:4173'));
}
