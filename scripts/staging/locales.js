(() => {
  const locale = document.documentElement.lang.split('-')[0];
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
  const switchLink = document.querySelector('[data-locale-switch]');
  if (switchLink && location.hash) switchLink.hash = location.hash;
  window.addEventListener('hashchange', () => {
    if (switchLink) switchLink.hash = location.hash;
  });
  // Existing client widgets generate some same-site links after the static build.
  // Keep those links in the active language and leave assets and external links alone.
  fetch('/locale-manifest.json').then(response => response.json()).then(({ aliases, englishOnly = [], englishPrefix = '/en' }) => {
    const prefix = locale === 'en' ? englishPrefix : '/hi';
    const englishRoutes = new Set(englishOnly);
    const selector = 'a[href^="/"]:not([data-locale-switch])';
    const updateLink = link => {
      const url = new URL(link.href);
      if (url.origin !== location.origin || !Object.hasOwn(aliases, url.pathname)) return;
      const source = aliases[url.pathname];
      const destinationPrefix = englishRoutes.has(source.replace(/^\/en(?=\/|$)/, '')) ? englishPrefix : prefix;
      const path = source.replace(/^\/en(?=\/|$)/, destinationPrefix) || '/';
      const href = path + url.search + url.hash;
      if (link.getAttribute('href') !== href) link.setAttribute('href', href);
    };
    document.querySelectorAll(selector).forEach(updateLink);
    new MutationObserver(records => {
      for (const record of records) for (const node of record.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        if (node.matches(selector)) updateLink(node);
        node.querySelectorAll(selector).forEach(updateLink);
      }
    }).observe(document.body, { childList: true, subtree: true });
  }).catch(() => {});
  if (locale !== 'hi') return;
  fetch('/hindi-ui.json').then(response => response.json()).then(drafts => {
    const lookup = text => {
      const normalized = text.trim().replace(/\s+/g, ' ');
      if (Object.hasOwn(drafts, normalized)) return drafts[normalized];
      if (/^\d+\s*min read$/i.test(normalized)) return normalized.replace(/\s*min read$/i, ' मिनट का लेख');
      if (/^View /i.test(normalized)) return `${lookup(normalized.slice(5))} देखें`;
      if (/^By /i.test(normalized)) return `लेखक: ${normalized.slice(3)}`;
      if (normalized.startsWith('Clinic address: ')) return `क्लिनिक का पता: ${normalized.slice(16)}`;
      if (/^(?:Cycle|Data table|Content section) \d+$/.test(normalized)) {
        return normalized.replace(/Cycle|Data table|Content section/, part => ({ Cycle: 'चक्र', 'Data table': 'तालिका', 'Content section': 'सामग्री खंड' })[part]);
      }
      if (normalized.endsWith(' (opens in a new tab)')) return `${lookup(normalized.slice(0, -21))} (नए टैब में खुलता है)`;
      return text;
    };
    const surfaces = [
      '.mobile-nav-panel', '.accessibility-panel', '#theme-toggle', '#burgerMenuBtn',
      '.skip-link', '.site-footer', '.network-status', '.emergency-banner',
      '.article-meta-bar', '.article-toc', '.article-next-step', '.article-feedback', '.article-related',
      '.breadcrumbs', '.content-pathway', '.tool-related-reading', '.tool-viewbar',
      '.error-message', '[data-copy-text]', 'a[target="_blank"]',
      '#media-stage', '.stage-overlay', '.gallery-meta', '.gallery-thumb', '.section-title-text', '[data-active-state]', '[data-search-state]',
      '[data-pinned-grid]', '[data-feed-grid]', '[data-beginner-grid]', '[data-loop-grid]',
      '[data-discovery-controls]', '[data-cluster-grid]', '[data-symptom-grid]',
      '#breath-text', '#butterfly-body #label', '#gear-btn', '#haptic-toggle',
    ].join(',');
    let pendingTranslation = false;
    const translateInterface = () => {
      pendingTranslation = false;
      for (const panel of document.querySelectorAll(surfaces)) {
        const nodes = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT);
        for (let node = nodes.nextNode(); node; node = nodes.nextNode()) {
          if (node.parentElement.closest('[lang="en-IN"], [translate="no"], [contenteditable], textarea, input, code')) continue;
          const text = node.nodeValue.trim();
          const translated = lookup(text);
          if (translated !== text) node.nodeValue = node.nodeValue.replace(text, () => translated);
        }
        for (const control of [panel, ...panel.querySelectorAll('[aria-label], [alt], [title]')]) {
          const original = control.getAttribute('aria-label');
          if (original) {
            const label = control.dataset.navLabel;
            const translated = label
              ? `${lookup(label)} के विकल्प ${control.getAttribute('aria-expanded') === 'true' ? 'छिपाएँ' : 'दिखाएँ'}`
              : lookup(original);
            if (original !== translated) control.setAttribute('aria-label', translated);
          }
          for (const name of ['alt', 'title']) {
            const value = control.getAttribute(name);
            if (value && value !== lookup(value)) control.setAttribute(name, lookup(value));
          }
        }
      }
    };
    translateInterface();
    new MutationObserver(() => {
      if (pendingTranslation) return;
      pendingTranslation = true;
      requestAnimationFrame(translateInterface);
    }).observe(document.body, {
      childList: true, subtree: true, attributes: true, attributeFilter: ['aria-label', 'aria-expanded', 'alt', 'title'],
    });
  }).catch(() => {});
})();
