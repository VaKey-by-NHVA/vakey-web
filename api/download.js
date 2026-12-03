const apiUrl = 'https://api.github.com/repos/VaKey-by-NHVA/vakey-app/releases/latest';

export default async function handler(req, res) {
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.setHeader('Allow', 'GET, HEAD');
    res.statusCode = 405;
    return res.end();
  }

  try {
    const response = await fetch(apiUrl, { headers: { 'User-Agent': 'VaKey-website', Accept: 'application/vnd.github+json' }, signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error('GitHub release unavailable');
    const release = await response.json();
    const assets = Array.isArray(release.assets) ? release.assets : [];
    const zip = assets.find(asset => /win.*x64.*\.zip$/i.test(asset.name))
      ?? assets.find(asset => /\.zip$/i.test(asset.name));
    const url = new URL(zip?.browser_download_url);
    if (url.protocol !== 'https:' || url.hostname !== 'github.com' || !url.pathname.startsWith('/VaKey-by-NHVA/vakey-app/releases/download/')) throw new Error('Invalid release asset');
    res.setHeader('Location', url.href);
    res.setHeader('Cache-Control', 'public, s-maxage=300');
    res.statusCode = 302;
    return res.end();
  } catch {
    res.statusCode = 503;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return res.end('The latest Windows ZIP is unavailable. Please check https://github.com/VaKey-by-NHVA/vakey-app/releases/latest');
  }
}
