import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { respond } from '../server/respond.mjs';

const pages = JSON.parse(readFileSync(join(process.cwd(), 'server/generated.json'), 'utf8'));

export default function handler(req, res) {
  const url = new URL(req.url, 'https://vakey-web.vercel.app');
  // Vercel routes supply the original pathname, including for unknown URLs.
  const path = url.searchParams.get('__route') ?? url.pathname;
  const response = respond({ path, accept: req.headers.accept, method: req.method }, pages);
  for (const [key, value] of Object.entries(response.headers)) res.setHeader(key, value);
  res.statusCode = response.status;
  res.end(response.body);
}
