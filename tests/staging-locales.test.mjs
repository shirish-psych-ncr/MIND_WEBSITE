import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright';
import { parse } from 'parse5';
import wcagContrast from 'wcag-contrast';

const origin = process.env.STAGING_ORIGIN ?? 'http://127.0.0.1:8766';

function elements(node, collected = []) {
  if (node.tagName) collected.push(node);
  for (const child of node.childNodes ?? []) elements(child, collected);
  return collected;
}

const attr = (element, name) => element.attrs.find(attribute => attribute.name === name)?.value;

test('the journal advertises its RSS feed and both footers link to Google Favorites', async () => {
  const favoriteUrl = 'https://www.google.com/preferences/favorites?q=mindgracencr.in';
  for (const locale of ['en', 'hi']) {
    const html = await fetch(origin + '/' + locale + '/blog').then(response => response.text());
    const nodes = elements(parse(html));
    assert.equal(nodes.some(node => node.tagName === 'a' && attr(node, 'href') === favoriteUrl), true);
    assert.equal(nodes.some(node => node.tagName === 'link' && attr(node, 'type') === 'application/rss+xml' && attr(node, 'href') === '/feed.xml'), true);
  }
  const response = await fetch(origin + '/feed.xml');
  assert.equal(response.status, 200);
  assert.match(await response.text(), /<rss version="2.0">[\s\S]*<item>/);
});

function untranslatedText(node, found = []) {
  if (['script', 'style', 'svg', 'code', 'pre'].includes(node.tagName)
    || node.attrs?.some(attribute => (attribute.name === 'lang' && attribute.value.startsWith('en'))
      || (attribute.name === 'translate' && attribute.value === 'no'))) return found;
  if (node.nodeName === '#text') {
    const value = node.value.trim();
    if (value.length > 4 && /[a-z]{2}/i.test(value) && !/[\u0900-\u097f]/u.test(value)
      && !/^(?:[\w.+-]+@[\w.-]+\.[a-z]{2,}|[A-Z]{2,}\d+)$/i.test(value)) found.push(value);
  }
  for (const child of node.childNodes ?? []) untranslatedText(child, found);
  if (node.content) untranslatedText(node.content, found);
  return found;
}

test('staging serves every published language version and redirects old links', async () => {
  const { routes, aliases, englishOnly = [] } = await fetch(origin + '/locale-manifest.json').then(response => response.json());
  const known = new Set(routes);
  const assets = new Set();
  assert.equal(routes.length, new Set(routes).size);
  const english = routes.filter(route => route.startsWith('/en/')).sort();
  const hindi = routes.filter(route => route.startsWith('/hi/')).sort();
  assert.deepEqual(english.filter(route => !englishOnly.includes(route.slice(3))).map(route => route.replace(/^\/en/, '/hi')), hindi);
  for (let start = 0; start < routes.length; start += 12) {
    await Promise.all(routes.slice(start, start + 12).map(async route => {
      const response = await fetch(origin + route, { redirect: 'manual' });
      assert.equal(response.status, 200, route);
      assert.match(response.headers.get('x-robots-tag'), /noindex/);
      const locale = route.split('/')[1];
      const tree = parse(await response.text(), { scriptingEnabled: false });
      const nodes = elements(tree);
      if (locale === 'hi') assert.deepEqual(untranslatedText(tree), [], route);
      const alternate = locale === 'en' ? 'hi' : 'en';
      const singleLanguage = englishOnly.includes(route.slice(3));
      assert.equal(attr(nodes.find(node => node.tagName === 'html'), 'lang'), locale + '-IN', route);
      const canonical = nodes.filter(node => node.tagName === 'link' && attr(node, 'rel') === 'canonical');
      assert.equal(canonical.length, 1, route);
      assert.equal(new URL(attr(canonical[0], 'href')).pathname, route);
      for (const language of ['en', 'hi']) {
        const translation = nodes.find(node => node.tagName === 'link' && attr(node, 'hreflang') === language + '-IN');
        if (singleLanguage && language === 'hi') {
          assert.equal(translation, undefined, route);
          continue;
        }
        assert.ok(translation, `${route} missing ${language} alternate`);
        assert.equal(new URL(attr(translation, 'href')).pathname, route.replace(/^\/(en|hi)\//, `/${language}/`));
      }
      const switcher = nodes.find(node => attr(node, 'data-locale-switch') !== undefined);
      assert.equal(switcher && attr(switcher, 'href'), singleLanguage ? undefined : route.replace(/^\/(en|hi)\//, `/${alternate}/`));
      for (const node of nodes) {
        const src = attr(node, 'src') ?? (node.tagName === 'link' ? attr(node, 'href') : undefined);
        if (src && /^\/(?:_astro|assets|vendor)\//.test(src)) assets.add(src.split('?')[0]);
        if (node.tagName === 'script' && attr(node, 'type') === 'application/ld+json') {
          assert.doesNotThrow(() => JSON.parse(node.childNodes[0].value), route);
        }
        const href = node.tagName === 'a' && attr(node, 'href');
        if (href && /^\/(?:en|hi)\//.test(href)) assert.ok(known.has(new URL(href, origin).pathname), `${route}: ${href}`);
      }
    }));
  }
  const checks = [
    ...Object.entries(aliases).map(([path, target]) => [path, 301, target]),
    ['/book.html?from=test', 301, '/en/book?from=test'],
    ...[...assets].map(path => [path, 200, null]),
  ];
  for (let start = 0; start < checks.length; start += 16) {
    await Promise.all(checks.slice(start, start + 16).map(async ([path, status, location]) => {
      const response = await fetch(origin + path, { method: 'HEAD', redirect: 'manual' });
      assert.equal(response.status, status, path);
      assert.equal(response.headers.get('location'), location, path);
    }));
  }
});

test('the Hindi footer remains readable in every theme at the reported viewport', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 427, height: 461 } });
    const rgb = color => color.match(/\d+(?:\.\d+)?/g).slice(0, 3).map(Number);
    for (const path of ['/en/', '/hi/', '/hi/aasha']) {
      await page.goto(origin + path);
      for (const theme of ['light', 'dark', 'contrast', 'forced']) {
        await page.emulateMedia({ colorScheme: theme === 'dark' ? 'dark' : 'light', forcedColors: theme === 'forced' ? 'active' : 'none' });
        await page.evaluate(value => {
          document.documentElement.dataset.theme = value === 'dark' ? 'dark' : 'light';
          document.documentElement.classList.toggle('a11y-contrast', value === 'contrast');
        }, theme);
        const colors = await page.locator('.site-footer[data-shared-shell]').evaluate(footer => ({
          background: getComputedStyle(footer).backgroundColor,
          foregrounds: [...footer.querySelectorAll('p, a, h2, address, strong')].map(element => getComputedStyle(element).color),
        }));
        for (const foreground of colors.foregrounds) {
          assert.ok(wcagContrast.rgb(rgb(colors.background), rgb(foreground)) >= 4.5, `${path} ${theme} ${foreground} on ${colors.background}`);
        }
        const link = page.locator('.site-footer[data-shared-shell] a').first();
        await link.hover();
        const hovered = await link.evaluate(element => getComputedStyle(element).color);
        assert.ok(wcagContrast.rgb(rgb(colors.background), rgb(hovered)) >= 4.5, `${path} ${theme} hover`);
        await page.mouse.move(0, 0);
      }
    }
  } finally {
    await browser.close();
  }
});

test('Hindi article feedback, gallery transitions and breathing cues stay localized', async () => {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ serviceWorkers: 'block', reducedMotion: 'reduce' });
    await context.route('**/*', route => route.request().url().startsWith(origin + '/') ? route.continue() : route.abort());
    const page = await context.newPage();
    await page.goto(origin + '/hi/blog/pages/adult/overthinking-vs-anxiety');
    await page.locator('[data-article-feedback="clearer"]').click();
    await page.waitForFunction(() => /[\u0900-\u097f]/u.test(document.querySelector('.article-feedback-status').textContent));
    await page.goto(origin + '/hi/gallery');
    await page.locator('.gallery-thumb').nth(1).click();
    await page.waitForFunction(() => /[\u0900-\u097f]/u.test(document.querySelector('#stage-caption').textContent));
    await page.goto(origin + '/hi/tools/guided-breathing');
    await page.locator('#start-btn').click();
    assert.match(await page.locator('#label').textContent(), /[\u0900-\u097f]/u);
    await page.locator('#stop-btn').click();
  } finally {
    await browser.close();
  }
});

test('Hindi language switch, Aasha palette, and booking consent work on mobile', async () => {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
    const googleFormRequests = [];
    await context.route('**/*', route => {
      const url = route.request().url();
      if (url.startsWith(origin + '/')) return route.continue();
      if (url.startsWith('https://docs.google.com/forms/')) {
        googleFormRequests.push(url);
        return route.fulfill({ contentType: 'text/html', body: '<main>Mock appointment form</main>' });
      }
      return route.abort();
    });
    const page = await context.newPage();
    await page.goto(origin + '/');
    await page.getByText('हिन्दी', { exact: true }).click();
    assert.equal(new URL(page.url()).pathname, '/hi/');
    assert.match(await page.locator('h1').textContent(), /[\u0900-\u097F]/u);

    await page.goto(origin + '/hi/aasha');
    await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; });
    assert.equal(await page.locator('html').evaluate(element => getComputedStyle(element).getPropertyValue('--mg-link').trim()), '#a51d24');
    await page.locator('#burgerMenuBtn').click();
    await page.waitForFunction(() => /[\u0900-\u097F]/u.test(document.querySelector('.mobile-nav-panel h2')?.textContent ?? ''));
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#burgerMenuBtn').getAttribute('aria-expanded'), 'false');

    await page.goto(origin + '/hi/book');
    await page.locator('#heroStartBooking').click();
    await page.locator('[data-open-embedded-booking]').click();
    assert.equal(googleFormRequests.length, 0);
    assert.equal(await page.locator('[data-booking-iframe]').getAttribute('src'), null);
    await page.locator('#booking-consent').check();
    await page.locator('[data-open-embedded-booking]').click();
    await page.frameLocator('[data-booking-iframe]').getByText('Mock appointment form').waitFor();
    assert.equal(googleFormRequests.length, 1);
    assert.equal(new URL(googleFormRequests[0]).searchParams.get('hl'), 'hi');
  } finally {
    await browser.close();
  }
});

test('the Hindi check-in keeps question and answer controls localized', async () => {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ serviceWorkers: 'block' });
    await context.route('**/*', route => route.request().url().startsWith(origin + '/') ? route.continue() : route.abort());
    const page = await context.newPage();
    await page.goto(origin + '/hi/aasha/developmental-check-in');
    await page.locator('input[name="years"]').fill('4');
    await page.locator('#check-begin').click();
    assert.match(await page.locator('#check-prompt').textContent(), /[\u0900-\u097F]/u);
    assert.match(await page.locator('#check-options label').first().textContent(), /[\u0900-\u097F]/u);
    assert.equal(await page.locator('#check-options input').first().getAttribute('value'), 'yes');
    assert.equal(await page.evaluate(() => localStorage.getItem('aasha-check-in-v1')), null);
  } finally {
    await browser.close();
  }
});

test('Hindi fallback navigation works without JavaScript', async () => {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 427, height: 461 } });
    const page = await context.newPage();
    await page.goto(origin + '/hi/');
    const fallback = page.locator('.no-script-nav');
    await fallback.waitFor();
    assert.match(await fallback.getAttribute('aria-label'), /[\u0900-\u097f]/u);
    assert.equal(await fallback.locator('a[href="/hi/book"]').count(), 1);
    assert.match(await fallback.locator('a[href="/hi/book"]').textContent(), /[\u0900-\u097f]/u);
  } finally {
    await browser.close();
  }
});

test('mobile page hierarchy keeps booking, clinician photos and directions usable', async () => {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', serviceWorkers: 'block' });
    await context.route('**/*', route => route.request().url().startsWith(origin + '/') ? route.continue() : route.abort());
    const page = await context.newPage();
    await page.goto(origin + '/en/services');
    assert.equal(await page.locator('.header-actions [data-locale-switch]').count(), 1);
    const button = await page.locator('.services-hero .btn-primary').boundingBox();
    assert.ok(button.height >= 44 && button.height < 88);

    await page.goto(origin + '/en/book');
    const title = await page.locator('h1').boundingBox();
    const aasha = await page.locator('main .aasha-care').boundingBox();
    assert.ok(title.y < aasha.y);
    assert.equal(await page.locator('.mobile-sticky-cta').isVisible(), false);

    await page.goto(origin + '/en/doctors');
    const photo = page.locator('img[src$="dr-sana-firdous-personal-photo.webp"]');
    await photo.scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('img[src$="dr-sana-firdous-personal-photo.webp"]').naturalWidth > 0);
    assert.ok((await photo.boundingBox()).width > 200);

    const leafletRequests = [];
    page.on('request', request => {
      if (request.url().includes('/leaflet@')) leafletRequests.push(request.url());
    });
    await page.goto(origin + '/en/location');
    assert.equal(leafletRequests.length, 0);
    assert.equal(await page.locator('#leaflet-map').isVisible(), false);
    assert.equal(await page.locator('#clinic-map-fallback a').isVisible(), true);
    await page.locator('#clinic-map-load').press('Enter');
    await page.locator('#clinic-map-status span').waitFor({ state: 'visible' });
    assert.ok(leafletRequests.length > 0);
    assert.equal(await page.locator('#clinic-map-load').getAttribute('aria-expanded'), 'false');
    assert.equal(await page.locator('#clinic-map-fallback a').isVisible(), true);
    assert.ok((await page.locator('.location-approach-photos img').first().boundingBox()).height <= 225);
  } finally {
    await browser.close();
  }
});

test('the Butterfly Tapper and wide reading tables stay usable at a narrow width', async () => {
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: 'reduce', serviceWorkers: 'block' });
    await context.route('**/*', route => route.request().url().startsWith(origin + '/') ? route.continue() : route.abort());
    const page = await context.newPage();
    for (const locale of ['en', 'hi']) {
      await page.goto(origin + '/' + locale + '/tools/butterfly-tapper');
      await page.locator('#L').tap();
      await page.locator('.core.ready').waitFor();
      const stage = await page.locator('.tapper-container').boundingBox();
      const canvas = await page.locator('#ui-canvas').boundingBox();
      assert.ok(Math.abs(stage.width - canvas.width) < 1 && Math.abs(stage.height - canvas.height) < 1);
      await page.locator('.footer-bottom a').first().scrollIntoViewIfNeeded();
      assert.ok(await page.evaluate(() => scrollY > 0));

      await page.goto(origin + '/' + locale + '/aasha/resources/daily-comfort-diary');
      await page.waitForFunction(() => document.querySelector('.comparison-scroll').tabIndex === 0);
      assert.equal(await page.locator('.table-hint').first().isVisible(), true);
      await page.locator('.comparison-scroll').first().focus();
      await page.keyboard.press('ArrowRight');
      await page.waitForFunction(() => document.querySelector('.comparison-scroll').scrollLeft > 0);

      await page.goto(origin + '/' + locale + '/tools/leaf-on-stream');
      const toggle = page.locator('#ui-trigger');
      const toggleBounds = await toggle.boundingBox();
      const fullscreenBounds = await page.locator('[data-tool-view="fullscreen"]').boundingBox();
      assert.ok(toggleBounds.y >= fullscreenBounds.y + fullscreenBounds.height);
      await toggle.tap();
      assert.equal(await page.locator('#ui').evaluate(element => element.inert), true);
      await toggle.tap();
      assert.equal(await page.locator('#worryInput').evaluate(element => document.activeElement === element), true);
    }
  } finally {
    await browser.close();
  }
});

test('every staging route renders on mobile and desktop in Chromium', { timeout: 480000, skip: !process.env.STAGING_FULL_SWEEP }, async () => {
  const { routes } = await fetch(origin + '/locale-manifest.json').then(response => response.json());
  const views = [390, 1366].flatMap(width => routes.map(route => ({ route, width })));
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ serviceWorkers: 'block', reducedMotion: 'reduce' });
    await context.route('**/*', route => {
      const request = route.request();
      // Media availability is covered by the HTTP test. Skip these payloads
      // here to keep the all-route runtime sweep practical.
      return request.url().startsWith(origin + '/') && !['image', 'media', 'font'].includes(request.resourceType())
        ? route.continue()
        : route.abort();
    });
    const issues = [];
    let next = 0;
    await Promise.all(Array.from({ length: 6 }, async () => {
      const page = await context.newPage();
      let errors = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('response', response => {
        if (response.status() >= 400 && response.url().startsWith(origin + '/')) {
          errors.push(`${response.status()} ${new URL(response.url()).pathname}`);
        }
      });
      while (next < views.length) {
        const { route, width } = views[next++];
        errors = [];
        try {
          await page.setViewportSize({ width, height: 800 });
          const response = await page.goto(origin + route, { waitUntil: 'domcontentloaded', timeout: 20000 });
          if (response.status() !== 200) errors.push(`navigation status ${response.status()}`);
          if (!(await page.locator('main').count())) errors.push('missing main landmark');
          if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) errors.push('horizontal overflow');
        } catch (error) {
          errors.push(error.message.split('\n')[0]);
        }
        if (errors.length) issues.push([route, width, ...new Set(errors)]);
      }
      await page.close();
    }));
    assert.deepEqual(issues, [], JSON.stringify(issues, null, 2));
  } finally {
    await browser.close();
  }
});
