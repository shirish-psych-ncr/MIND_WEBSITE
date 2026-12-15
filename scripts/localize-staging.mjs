import { cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve, sep } from 'node:path';
import { parse, parseFragment, serialize } from 'parse5';
import ts from 'typescript';

const publish = process.argv.includes('--publish');
const [input = 'dist', output = publish ? input : 'output/staging'] = process.argv.slice(2).filter(arg => !arg.startsWith('--'));
if (publish ? resolve(output) !== resolve(input) : resolve(output) === resolve(input) || resolve(output).startsWith(resolve(input) + sep)) {
  throw new Error(publish ? 'Publishing must use the production build directory.' : 'Staging must be written outside the production build directory.');
}
const origin = 'https://mindgracencr.in';
const parseHtml = html => parse(html, { scriptingEnabled: false });
const localePath = (locale, route) => {
  if (publish && locale === 'en') return route;
  return '/' + locale + (publish && route === '/' ? '' : route);
};
const textAttributes = new Set(['alt', 'title', 'placeholder', 'aria-label', 'aria-description', 'aria-valuetext', 'data-alt', 'data-caption']);
const excluded = new Set(['script', 'style', 'svg', 'code', 'pre', 'math']);
const hasWords = text => /[A-Za-z]{2}/.test(text) && !/^(?:https?:\/\/|www\.|[^\s]+@[^\s]+$)/i.test(text);
const key = text => text.trim().replace(/\s+/g, ' ');
const journalCount = /^Showing (\d+) of (\d+) journal articles$/;
const attr = (node, name) => node.attrs?.find(item => item.name === name)?.value;
const set = (node, name, value) => {
  const existing = node.attrs.find(item => item.name === name);
  if (existing) existing.value = value;
  else node.attrs.push({ name, value });
};
function walk(node, visit) {
  if (visit(node) === false) return;
  for (const child of [...(node.childNodes ?? [])]) walk(child, visit);
  if (node.content) walk(node.content, visit);
}
function textSlots(tree, visit) {
  walk(tree, node => {
    if (excluded.has(node.tagName) || attr(node, 'translate') === 'no') return false;
    if (node.tagName === 'option' && attr(node, 'value') === undefined) {
      set(node, 'value', node.childNodes.map(child => child.value ?? '').join('').trim());
    }
    if (node.nodeName === '#text' && hasWords(key(node.value))) visit(node.value, value => { node.value = value; });
    for (const item of node.attrs ?? []) {
      const meta = attr(node, 'name') ?? attr(node, 'property') ?? '';
      if (textAttributes.has(item.name) || (node.tagName === 'input' && item.name === 'value' && /^(?:submit|reset|button)$/i.test(attr(node, 'type') ?? '')) ||
          (node.tagName === 'meta' && item.name === 'content' && /^(?:description|blog-(?:title|description)|(?:og|twitter):(?:title|description|image:alt|site_name))$/.test(meta))) {
        if (hasWords(key(item.value))) visit(item.value, value => { item.value = value; });
      }
    }
  });
}

async function htmlFiles(folder, prefix = '') {
  const results = [];
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const name = prefix + entry.name;
    if (entry.isDirectory() && !prefix && !['assets', 'vendor'].includes(entry.name)) {
      results.push(...await htmlFiles(join(folder, entry.name), name + '/'));
    } else if (entry.isDirectory() && prefix) {
      results.push(...await htmlFiles(join(folder, entry.name), name + '/'));
    } else if (entry.name.endsWith('.html')) results.push(name);
  }
  return results;
}
const paths = await htmlFiles(input);
if (publish && paths.some(path => /^(?:en|hi)(?:\.html$|\/)/.test(path))) {
  throw new Error('Build a fresh production directory before publishing localized pages.');
}
const routeFor = file => '/' + file.replace(/(?:^|\/)index\.html$/, '').replace(/\.html$/, '');
const known = new Set(paths.map(routeFor));
const pages = await Promise.all(paths.sort().map(async file => [file, await readFile(join(input, file), 'utf8')]));
const englishOnly = new Set(pages.filter(([, source]) => /<meta name="blog-language" content="en-IN"/.test(source)).map(([file]) => routeFor(file)));
const languagesFor = route => englishOnly.has(route) ? ['en'] : ['en', 'hi'];
const sourceManifest = JSON.parse(await readFile(join(input, 'route-manifest.json'), 'utf8'));
const stagedRoutes = [...known].flatMap(route => languagesFor(route).map(locale => localePath(locale, route)));
const aliasTarget = route => '/en' + (publish && route === '/' ? '' : route);
const stagedAliases = Object.fromEntries([...known].map(route => [route, aliasTarget(route)]));
for (const [from, to] of Object.entries(sourceManifest.aliases)) {
  if (known.has(to)) stagedAliases[from] = aliasTarget(to);
}
if (publish) for (const route of known) stagedAliases[aliasTarget(route)] = aliasTarget(route);
const strings = new Set();
function markEnglishLinks(tree) {
  walk(tree, node => {
    const href = node.tagName === 'a' && attr(node, 'href');
    if (href?.startsWith?.('/') && englishOnly.has(new URL(href, origin).pathname)) {
      set(node, 'lang', 'en-IN');
      set(node, 'translate', 'no');
    }
  });
}
for (const [file, source] of pages) {
  if (englishOnly.has(routeFor(file))) continue;
  const tree = parseHtml(source);
  markEnglishLinks(tree);
  textSlots(tree, text => strings.add(key(text)));
}

async function codeDraftKeys() {
  const questionFile = await readFile('src/data/developmental-check-in.ts', 'utf8');
  const component = await readFile('src/components/DevelopmentalCheckIn.astro', 'utf8');
  const files = [questionFile, component.match(/<script>([\s\S]+)<\/script>/)[1]];
  const selected = new Set(['Yes', 'No', 'Not sure', 'Does not apply', 'Your child',
    ...[...component.matchAll(/<option>([^<]+)<\/option>/g)].map(match => match[1])]);
  function visit(node) {
    if (ts.isCallExpression(node) && node.expression.getText() === 'q') {
      for (const index of [1, 4, 5]) if (node.arguments[index] && ts.isStringLiteral(node.arguments[index])) selected.add(node.arguments[index].text);
    }
    if (ts.isCallExpression(node) && node.expression.getText() === 'translate') {
      function visitText(part) {
        if (ts.isStringLiteral(part)) selected.add(part.text);
        ts.forEachChild(part, visitText);
      }
      for (const argument of node.arguments) visitText(argument);
    }
    if (ts.isReturnStatement(node) && node.expression && ts.isStringLiteral(node.expression)) selected.add(node.expression.text);
    ts.forEachChild(node, visit);
  }
  for (const source of files) visit(ts.createSourceFile('source.ts', source, ts.ScriptTarget.Latest, true));
  return [...selected].filter(text => hasWords(key(text)));
}
const checkInStrings = await codeDraftKeys();
const shellSource = (await readFile('assets/js/visitor-friendly.js', 'utf8')).split('const themeKey')[0];
const runtimeStrings = new Set([
  ...[...shellSource.matchAll(/"([^"\n]+)"/g)].map(match => match[1]).filter(text => /^[A-Z]/.test(text)),
  'Mobile navigation', 'Find your next step', 'Close navigation menu', 'Open navigation menu',
  'Choose a section, then open a branch to see the pages inside it.', 'Book an appointment',
  'Accessibility options', 'Close accessibility options', 'Larger text', 'High contrast', 'Reduce motion',
  'Reset', 'Use dark theme', 'Use light theme', 'Dark theme', 'Light theme', 'Mind Grace',
  'Skip to main content', 'Care guides', 'Image unavailable', 'The guides are temporarily unavailable. Please try again or contact the clinic.',
  'Read article', 'All guides', 'Not sure where to start?', '2-minute reads', 'Most searched',
  'A clear, practical guide from Mind Grace Clinic.', 'Contents', 'Section', 'Home', 'Blog', 'Find the clinic',
  'Therapeutic tool', 'Image', 'Clinic photograph', 'Mind Grace Clinic photograph', 'A photograph from Mind Grace Clinic.',
  'You are offline. Some features may be unavailable.', 'Offline', 'Paused', 'Hold', 'Tap left', 'Tap right',
  'Pause butterfly tapper', 'Resume butterfly tapper', 'Inhale', 'Exhale', 'HAPTIC: ON', 'HAPTIC: OFF',
  'Thank you. You can keep reading or book when ready.',
  'That is okay. Bring your question to a consultation or contact the clinic.', 'Search by a concern, topic, or phrase.',
]);
const uiScripts = [
  'article-enhancements', 'blog-discovery', 'crisis-banner', 'gallery-data', 'gallery',
  'main', 'tools-butterfly', 'tools-leaf', 'tools-shell', 'visitor-friendly',
];
for (const script of uiScripts) {
  const source = await readFile(`assets/js/${script}.js`, 'utf8');
  const ast = ts.createSourceFile(script + '.js', source, ts.ScriptTarget.Latest, true);
  const add = value => {
    const text = key(value);
    if (/^[A-Z]/.test(text) && /\s/.test(text) && hasWords(text) && !/[<>{}`$=]/.test(text)) runtimeStrings.add(text);
  };
  const collectMarkup = value => {
    if (/<[a-z][^>]*>/i.test(value)) textSlots(parseFragment(value), text => {
      const normalized = key(text);
      if (hasWords(normalized) && !normalized.includes('MGVAR') && !/[<>{}`$=]/.test(normalized)) runtimeStrings.add(normalized);
    });
  };
  function visit(node) {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      add(node.text);
      collectMarkup(node.text);
    } else if (ts.isTemplateExpression(node)) {
      collectMarkup(node.head.text + node.templateSpans.map(part => 'MGVAR' + part.literal.text).join(''));
    }
    ts.forEachChild(node, visit);
  }
  visit(ast);
}
const tagLabel = tag => tag.trim().split('-').map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(' ');
for (const group of ['adult', 'child']) {
  const manifest = JSON.parse(await readFile(join(input, `blog/pages/${group}/manifest.json`), 'utf8'));
  for (const tag of manifest.symptoms ?? []) runtimeStrings.add(tagLabel(tag));
  for (const cluster of manifest.clusters ?? []) runtimeStrings.add(cluster.label);
}
for (const [, source] of pages) walk(parseHtml(source), node => {
  if (node.tagName !== 'meta' || attr(node, 'name') !== 'blog-tags') return;
  const tags = (attr(node, 'content') ?? '').split(',');
  for (const tag of tags) if (hasWords(tag)) runtimeStrings.add(tagLabel(tag.toLowerCase()));
});
for (const text of [...checkInStrings, ...runtimeStrings]) strings.add(key(text));

if (process.argv.includes('--extract')) {
  console.log(JSON.stringify([...strings].sort()));
  process.exit(0);
}

const dictionary = new Map(Object.entries(JSON.parse(await readFile('src/data/hindi-drafts.json', 'utf8'))));
const articleTranslations = JSON.parse(await readFile('src/data/wellbeing-hindi.json', 'utf8'));
for (const [source, translation] of Object.entries(articleTranslations)) dictionary.set(source, translation);
const missing = [...strings].filter(text => !dictionary.has(text) && !journalCount.test(text));
if (missing.length) throw new Error(`Hindi drafts missing for ${missing.length} strings. First: ${missing.slice(0, 4).join(' / ')}`);

function localLink(raw, locale, route, preserveOrigin = true) {
  if (!raw || raw.startsWith('#') || /^(?:mailto:|tel:|data:|javascript:)/i.test(raw)) return raw;
  const url = new URL(raw, origin + route);
  if (url.origin !== origin) return raw;
  const path = sourceManifest.aliases[url.pathname]
    ?? (url.pathname.replace(/(?:^|\/)index\.html$/, '').replace(/\.html$/, '').replace(/\/$/, '') || '/');
  if (!known.has(path)) return raw;
  const local = localePath(englishOnly.has(path) ? 'en' : locale, path) + url.search + url.hash;
  return preserveOrigin && raw.startsWith('https://') ? origin + local : local;
}

function localizeSchema(record, locale, route) {
  if (!record || typeof record !== 'object') return;
  for (const [name, value] of Object.entries(record)) {
    if (typeof value !== 'string') {
      localizeSchema(value, locale, route);
    } else if (['url', 'item', 'mainEntityOfPage', '@id'].includes(name) && value.startsWith(origin + '/')) {
      // Root-fragment identifiers name shared organisations and people.
      if (name !== '@id' || !value.startsWith(origin + '/#')) record[name] = localLink(value, locale, route);
    } else if (name === 'inLanguage') {
      record[name] = locale + '-IN';
    } else if (locale === 'hi' && ['name', 'headline', 'description'].includes(name)) {
      record[name] = dictionary.get(key(value)) ?? value;
    }
  }
}

async function put(path, contents) {
  const target = join(output, path);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, contents, 'utf8');
}

function append(parent, html) {
  for (const child of parseFragment(html).childNodes) {
    child.parentNode = parent;
    parent.childNodes.push(child);
  }
}

function stagingOnly(tree) {
  walk(tree, node => {
    const src = attr(node, 'src') ?? '';
    const code = node.tagName === 'script' ? node.childNodes?.[0]?.value ?? '' : '';
    const clarityPanel = node.tagName === 'details' && node.childNodes.some(child => attr(child, 'id') === 'clarity-start');
    if (/googletagmanager\.com|google-analytics\.com|clarity\.ms|\/node_modules\/web-vitals\//i.test(src + code) || clarityPanel) {
      node.parentNode.childNodes = node.parentNode.childNodes.filter(child => child !== node);
      return false;
    }
  });
}

for (const [file, source] of pages) {
  const route = routeFor(file);
  for (const locale of languagesFor(route)) {
    const tree = parseHtml(source);
    if (!publish) stagingOnly(tree);
    if (locale === 'hi') {
      markEnglishLinks(tree);
      textSlots(tree, (text, replace) => {
        const normalized = key(text);
        const count = normalized.match(journalCount);
        const translated = count ? `${count[2]} जर्नल लेखों में से ${count[1]} दिखाए गए हैं` : dictionary.get(normalized);
        if (translated) replace(text.replace(/\S[\s\S]*\S|\S/u, () => translated));
      });
    }
    let head;
    let body;
    let header;
    let canonical = false;
    walk(tree, node => {
      if (node.tagName === 'html') {
        set(node, 'lang', locale + '-IN');
        if (/^\/aasha(?:\/|$)/.test(route)) set(node, 'data-brand', 'aasha');
      }
      if (node.tagName === 'head') head = node;
      if (node.tagName === 'body') body = node;
      if (node.tagName === 'header' && attr(node, 'data-shared-shell') !== undefined) header = node;
      if (node.tagName === 'link' && attr(node, 'rel') === 'canonical') {
        canonical = true;
        set(node, 'href', origin + localePath(locale, route));
      } else if (node.tagName === 'link' && attr(node, 'hreflang')) {
        node.parentNode.childNodes = node.parentNode.childNodes.filter(child => child !== node);
      } else if (['a', 'area'].includes(node.tagName) && attr(node, 'href')) {
        set(node, 'href', localLink(attr(node, 'href'), locale, route, false));
      } else if (node.tagName === 'meta' && attr(node, 'property') === 'og:url') {
        set(node, 'content', origin + localePath(locale, route));
      } else if (node.tagName === 'meta' && /^og:locale(?::alternate)?$/.test(attr(node, 'property') ?? '')) {
        node.parentNode.childNodes = node.parentNode.childNodes.filter(child => child !== node);
      } else if (!publish && node.tagName === 'meta' && attr(node, 'name') === 'robots') {
        node.parentNode.childNodes = node.parentNode.childNodes.filter(child => child !== node);
      } else if (locale === 'hi' && node.tagName === 'iframe' && attr(node, 'data-booking-iframe') !== undefined) {
        const provider = new URL(attr(node, 'data-src'));
        provider.searchParams.set('hl', 'hi');
        set(node, 'data-src', provider.href);
      } else if (node.tagName === 'script' && attr(node, 'type') === 'application/ld+json') {
        const text = node.childNodes[0];
        const record = JSON.parse(text.value);
        localizeSchema(record, locale, route);
        text.value = JSON.stringify(record).replaceAll('<', '\\u003c');
      }
    });
    if (!canonical) append(head, `<link rel="canonical" href="${origin + localePath(locale, route)}">`);
    const alternate = locale === 'en' ? 'hi' : 'en';
    append(head, `<meta property="og:locale" content="${locale}_IN">`);
    if (!englishOnly.has(route)) append(head, `<meta property="og:locale:alternate" content="${alternate}_IN">`);
    for (const language of languagesFor(route)) append(head, `<link rel="alternate" hreflang="${language}-IN" href="${origin + localePath(language, route)}">`);
    append(head, `<link rel="alternate" hreflang="x-default" href="${origin + localePath('en', route)}">`);
    append(head, (publish ? '' : '<meta name="robots" content="noindex, nofollow">') + '<link rel="stylesheet" href="/assets/css/staging-locales.css"><script src="/assets/js/staging-locales.js" defer></script>');
    let headerActions;
    if (header) walk(header, node => {
      if (attr(node, 'class')?.split(/\s+/).includes('header-actions')) headerActions = node;
    });
    if (!englishOnly.has(route)) append(headerActions ?? header ?? body, `<a class="locale-switch" data-locale-switch href="${localePath(alternate, route)}" lang="${alternate}-IN" hreflang="${alternate}-IN">${locale === 'en' ? 'हिन्दी' : 'English'}</a>`);
    if (locale === 'hi' && route === '/aasha/developmental-check-in') {
      const messages = Object.fromEntries(checkInStrings.map(text => [text, dictionary.get(key(text))]));
      append(head, `<script type="application/json" id="check-in-hindi-drafts">${JSON.stringify(messages).replaceAll('<', '\\u003c')}</script>`);
    }
    const html = serialize(tree);
    await put(publish && route === '/' ? locale + '.html' : join(locale, file), html);
    if (publish && locale === 'en') await put(file, html);
  }
}
if (!publish) {
  await Promise.all(['_astro', 'assets', 'vendor', 'site.webmanifest', 'favicon.ico', 'feed.xml'].map(name => cp(join(input, name), join(output, name), { recursive: true })));
}
await put('assets/css/staging-locales.css', await readFile('scripts/staging/locales.css', 'utf8'));
await put('assets/js/staging-locales.js', await readFile('scripts/staging/locales.js', 'utf8'));
if (!publish) await put('sw.js', await readFile('scripts/staging/sw.js', 'utf8'));
for (const group of ['adult', 'child']) {
  const manifest = `blog/pages/${group}/manifest.json`;
  await put(manifest, await readFile(join(input, manifest), 'utf8'));
}
await put('locale-manifest.json', JSON.stringify({ aliases: stagedAliases, routes: stagedRoutes, englishOnly: [...englishOnly], englishPrefix: publish ? '' : '/en' }, null, 2));
await put('hindi-ui.json', JSON.stringify(Object.fromEntries([...runtimeStrings].map(text => [text, dictionary.get(key(text))]))));
if (!publish) {
  await put('robots.txt', 'User-agent: *\nDisallow: /\n');
  await put('_redirects', Object.entries(stagedAliases).map(([from, to]) => `${from} ${to} 301`).join('\n') + '\n');
}
if (publish) {
  const sitemap = await readFile(join(input, 'sitemap.xml'), 'utf8');
  await put('sitemap.xml', sitemap.replace(/<url>\s*<loc>([^<]+)<\/loc>[\s\S]*?<\/url>/g, (entry, url) =>
    languagesFor(new URL(url).pathname).map(locale => entry.replace(`<loc>${url}</loc>`, `<loc>${localLink(url, locale, '/')}</loc>`)).join('\n')));
  const feed = await readFile(join(input, 'feed.xml'), 'utf8');
  await put('feed.xml', feed.replace(/<(link|guid)([^>]*)>(https:\/\/mindgracencr\.in\/[^<]*)<\/\1>/g,
    (_, tag, attributes, url) => `<${tag}${attributes}>${localLink(url, 'en', '/')}<\/${tag}>`));
} else {
  const sitemap = stagedRoutes.filter(route => !/\/(?:404|offline|thank-you)$/.test(route));
  await put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sitemap.map(route => `<url><loc>${origin}${route}</loc></url>`).join('')}</urlset>\n`);
}
console.log(`Rendered ${pages.length} route pairs with ${strings.size} translated source strings.`);
