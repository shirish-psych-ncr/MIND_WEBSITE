import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { parse } from 'parse5';

const root = process.argv[2] ?? 'dist';
const origin = 'https://mindgracencr.in';
const sitemap = await readFile(join(root, 'sitemap.xml'), 'utf8');
const robots = await readFile(join(root, 'robots.txt'), 'utf8');
const { englishOnly = [] } = JSON.parse(await readFile(join(root, 'locale-manifest.json'), 'utf8'));
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
const published = new Set(urls);
const errors = [];
const valuesByLanguage = new Map();
const assert = (pass, route, message) => { if (!pass) errors.push(`${route}: ${message}`); };
const attr = (node, name) => node.attrs?.find(item => item.name === name)?.value;
function elements(node, result = []) {
  if (node.tagName) result.push(node);
  for (const child of node.childNodes ?? []) elements(child, result);
  return result;
}

assert(urls.length > 0 && urls.length === published.size, 'sitemap.xml', 'expected unique URLs');
assert(robots.includes(`Sitemap: ${origin}/sitemap.xml`), 'robots.txt', 'missing sitemap declaration');
for (const url of published) {
  const { origin: hostname, pathname } = new URL(url);
  assert(hostname === origin && !/^\/en(?:\/|$)/.test(pathname), url, 'expected a canonical production URL');
  const hindi = /^\/hi(?:\/|$)/.test(pathname);
  const language = hindi ? 'hi' : 'en';
  const route = hindi ? pathname.slice(3) || '/' : pathname;
  const html = await readFile(join(root, (pathname.slice(1) || 'index') + '.html'), 'utf8');
  const nodes = elements(parse(html));
  const byTag = tag => nodes.filter(node => node.tagName === tag);
  const meta = (attribute, value) => byTag('meta').filter(node => attr(node, attribute) === value).map(node => attr(node, 'content'));
  const link = (attribute, value) => byTag('link').filter(node => attr(node, attribute) === value).map(node => attr(node, 'href'));
  const single = (name, list, expected) => assert(
    list.length === 1 && (expected === undefined ? Boolean(list[0]?.trim()) : list[0] === expected),
    pathname, `invalid ${name}`
  );
  const titles = byTag('title').map(node => node.childNodes?.[0]?.value);
  const descriptions = meta('name', 'description');
  single('title', titles);
  single('description', descriptions);
  single('canonical', link('rel', 'canonical'), url);
  single('viewport', meta('name', 'viewport'));
  single('document language', byTag('html').map(node => attr(node, 'lang')), `${language}-IN`);
  single('Open Graph URL', meta('property', 'og:url'), url);
  single('Open Graph locale', meta('property', 'og:locale'), `${language}_IN`);
  assert(byTag('h1').length === 1, pathname, 'expected one h1');
  assert(!meta('name', 'robots').some(value => /\bnoindex\b/i.test(value)), pathname, 'indexing blocked by meta robots');
  const alternates = { en: route, hi: route === '/' ? '/hi' : '/hi' + route };
  for (const [locale, path] of Object.entries(alternates)) {
    const alternate = origin + path;
    if (locale === 'hi' && englishOnly.includes(route)) {
      assert(!hindi && !published.has(alternate) && !link('hreflang', 'hi-IN').length, pathname, 'English-only article advertises a Hindi counterpart');
      continue;
    }
    single(`hreflang ${locale}`, link('hreflang', `${locale}-IN`), alternate);
    assert(published.has(alternate), pathname, `sitemap missing alternate ${alternate}`);
  }
  single('hreflang x-default', link('hreflang', 'x-default'), origin + route);
  if (!hindi) {
    const alias = route === '/' ? 'en.html' : `en${route}.html`;
    const aliasHtml = await readFile(join(root, alias), 'utf8');
    assert(aliasHtml === html, pathname, `English alias ${alias} differs from its canonical page`);
  }
  for (const [label, list] of [['title', titles], ['description', descriptions]]) {
    const key = JSON.stringify([language, label, list[0]]);
    assert(!valuesByLanguage.has(key), pathname, `duplicate ${label} on ${valuesByLanguage.get(key)}`);
    valuesByLanguage.set(key, pathname);
  }
  for (const [attribute, key] of [['property', 'og:image'], ['name', 'twitter:image']]) {
    const images = meta(attribute, key);
    single(key, images);
    const image = URL.parse(images[0] ?? '');
    assert(image?.protocol === 'https:', pathname, `${key} needs an absolute HTTPS URL`);
    if (image?.origin === origin) {
      const file = await stat(join(root, decodeURIComponent(image.pathname).slice(1))).catch(() => null);
      assert(file?.isFile(), pathname, `${key} points to a missing file ${image.pathname}`);
    }
  }
}
if (errors.length) console.error(errors.join('\n'));
console.log(`Audited ${published.size} published sitemap URLs with ${errors.length} findings.`);
if (errors.length) process.exitCode = 1;
