import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const root = resolve(process.argv[2] ?? 'output/staging');
const port = Number(process.env.STAGING_PORT ?? 8766);
const { aliases, routes } = JSON.parse(await readFile(resolve(root, 'locale-manifest.json'), 'utf8'));
const known = new Set(routes);
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.ico': 'image/x-icon',
  '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8',
};

async function fileAt(path) {
  const file = resolve(root, '.' + path);
  if (!file.startsWith(root + sep) || !(await stat(file).catch(() => null))?.isFile()) return null;
  return file;
}

createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    const path = decodeURIComponent(url.pathname);
    const clean = path.replace(/(?:\/index)?\.html$/, '').replace(/\/+$/, '') || '/';
    const canonical = clean === '/en' || clean === '/hi' ? clean + '/' : clean;
    const destination = Object.hasOwn(aliases, path) ? aliases[path] : clean !== path && known.has(canonical) ? canonical : null;
    const headers = { 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store' };
    if (destination && destination !== path) {
      response.writeHead(301, { ...headers, Location: destination + url.search });
      response.end();
      return;
    }
    const file = await fileAt(path) ?? await fileAt(clean + '.html') ?? await fileAt(clean + '/index.html');
    const fallback = path.startsWith('/hi/') ? '/hi/404.html' : '/en/404.html';
    const selected = file ?? await fileAt(fallback);
    const contentType = file && clean === '/feed.xml' ? 'application/rss+xml; charset=utf-8' : types[extname(selected ?? '')] ?? 'application/octet-stream';
    response.writeHead(file ? 200 : 404, { ...headers, 'Content-Type': contentType });
    response.end(request.method === 'HEAD' || !selected ? undefined : await readFile(selected));
  } catch {
    response.writeHead(400);
    response.end('Invalid request');
  }
}).listen(port, '127.0.0.1', () => console.log(`Staging preview at http://127.0.0.1:${port}/`));
