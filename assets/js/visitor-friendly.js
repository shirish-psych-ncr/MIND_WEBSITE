/* Shared visitor-friendly shell for every Mind Grace route. */
(() => {
  "use strict";

  const navigation = [
    ["Home", "/"],
    ["Care", "/services"],
    ["Explore", "/resources"],
    ["Training", "/academic-training"],
    ["Contact", "/contact"]
  ];
  const mobileNavigation = [
    {
      label: "Start here",
      icon: "compass",
      children: [
        ["Home", "/"],
        ["About the clinic", "/about"],
        ["Our care team", "/doctors"],
        ["What to expect", "/process"]
      ]
    },
    {
      label: "Patient care",
      icon: "heart-handshake",
      children: [
        ["Services", "/services"],
        ["Psychiatry", "/psychiatry"],
        ["Psychology and counselling", "/psychology-counselling"],
        ["Aasha child development", "/child-development"],
        ["Assessments", "/assessments"],
        ["Therapy and psychotherapy", "/therapy"],
        ["Teleconsultation", "/teleconsultation"],
        ["Fees and payments", "/fees"],
        {
          label: "Who we support",
          icon: "users-round",
          children: [
            ["Adult mental health", "/conditions"],
            ["Depression and anxiety", "/depression-anxiety"],
            ["ADHD and autism assessment", "/adhd-autism-assessment"],
            ["Aasha Early Intervention Centre", "/aasha"],
            ["Our care approach", "/approach"]
          ]
        }
      ]
    },
    {
      label: "Academic training",
      icon: "book-open",
      children: [
        ["Academic training hub", "/academic-training"],
        ["Student programs & workshops", "/academic-training"],
        ["Internship enquiries", "/clinical-psychology-internship"],
        ["Internship guides by institute", "/student-internship-guides"],
        ["Research and learning", "/blog"]
      ]
    },
    {
      label: "Explore articles and resources",
      icon: "book-open",
      children: [
        ["All articles", "/blog"],
        ["Adult mental health guides", "/blog/adult"],
        ["Child development guides", "/blog/children"],
        ["Resources and self-help tools", "/resources"],
        ["Frequently asked questions", "/faq"]
      ]
    },
    {
      label: "Self-help tools",
      icon: "sparkles",
      href: "/resources#tools",
      children: [
        ["Guided breathing", "/tools/guided-breathing"],
        ["Eye movement grounding", "/tools/eye-movement"],
        ["Butterfly tapper", "/tools/butterfly-tapper"],
        ["See all tools", "/resources#tools"]
      ]
    },
    {
      label: "Contact and safety",
      icon: "map-pin",
      children: [
        ["Contact", "/contact"],
        ["Find the clinic", "/location"],
        ["Emergency help", "/emergency"]
      ]
    }
  ];
  const themeKey = "mindgrace-theme";
  // Desktop header dropdown groups (mirror Shell.astro's patientLinks /
  // academicLinks so runtime-built headers match the pre-rendered shell).
  const patientLinks = [
    ["Aasha child care", "/aasha"],
    ["Psychiatry", "/psychiatry"],
    ["Therapy and counselling", "/therapy"],
    ["Conditions", "/conditions"],
    ["Assessments", "/assessments"],
    ["Teleconsultation", "/teleconsultation"]
  ];
  const academicLinks = [
    ["Academic training hub", "/academic-training"],
    ["Academic programs & workshops", "/academic-training"],
    ["Internship enquiries", "/clinical-psychology-internship"],
    ["Internship guides by institute", "/student-internship-guides"]
  ];
  const exploreLinks = [
    ["Mental health articles", "/blog"],
    ["Adult mental health guides", "/blog/adult"],
    ["Child development guides", "/blog/children"],
    ["Resources and self-help tools", "/resources"],
    ["Frequently asked questions", "/faq"]
  ];
  // Privacy settings and embedded browsers may deny storage access.
  const preferences = {
    get(key) { try { return localStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, value); } catch {} },
    remove(key) { try { localStorage.removeItem(key); } catch {} }
  };
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  function currentFile() {
    const parts = window.location.pathname.replace(/\\/g, "/").split("/").filter(Boolean);
    // Clean directory URLs end with a slash; fall back to index.html (root).
    return parts.at(-1) || "index.html";
  }

  // Normalize any legacy "page.html" key to its clean directory slug so the
  // label/page maps below work under both /about/ and /about.html URLs.
  const pageKey = (value) => value.replace(/\.html$/i, "") || "index";

  function isLocalLink(href) {
    return href && !/^(?:#|https?:|mailto:|tel:|sms:|javascript:|data:)/i.test(href);
  }

  function linkMarkup(items = navigation) {
    return items.map(([label, href]) => `<li><a href="${href}">${label}</a></li>`).join("");
  }

  const CHEVRON_SVG = '<svg class="nav-funnel-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';

  // FIX (dropdown menu bar): desktop group headers used to be plain <span>s —
  // not focusable or clickable, so touch devices and keyboard users could never
  // open the "Patient care" / "Academic training" submenus on any page
  // (including /book). Upgrade every funnel trigger to a real <button> (legacy
  // markup is converted in place), then wire click-to-toggle with
  // Escape/outside-click closing and aria-expanded state. Hover still works
  // via CSS; this makes the dropdowns usable everywhere.
  function funnelMenuMarkup(id, label, links) {
    return `<li class="nav-funnel"><button type="button" class="nav-funnel-trigger" id="${id}-trigger" aria-expanded="false" aria-haspopup="true" aria-controls="${id}">${label}${CHEVRON_SVG}</button><ul class="nav-funnel-menu" id="${id}" hidden>${links.map(([linkLabel, href]) => `<li><a href="${href}">${linkLabel}</a></li>`).join("")}</ul></li>`;
  }

  function desktopNavMarkup() {
    return `${navigation.slice(0, 2).map(([label, href]) => `<li><a href="${href}">${label}</a></li>`).join("")}`
      + funnelMenuMarkup("nav-patient-care", "Patient care", patientLinks)
      + funnelMenuMarkup("nav-explore", "Explore", exploreLinks)
      + funnelMenuMarkup("nav-academic-training", "Training", academicLinks)
      + `<li><a href="/contact">Contact</a></li><li><a class="btn btn--primary" href="/book">Book an appointment</a></li>`;
  }

  function upgradeFunnelTriggers(root) {
    $$(".nav-funnel > span:not(.visually-hidden)", root).forEach((span) => {
      const funnel = span.parentElement;
      const menu = funnel.querySelector(".nav-funnel-menu");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "nav-funnel-trigger";
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-haspopup", "true");
      if (!menu.id) menu.id = `nav-funnel-${pageKey(currentFile()).replace(/[^a-z0-9]+/gi, "-") || "menu"}`;
      button.setAttribute("aria-controls", menu.id);
      button.textContent = span.textContent;
      button.insertAdjacentHTML("beforeend", CHEVRON_SVG);
      span.replaceWith(button);
      menu.hidden = true;
    });
  }

  function bindDesktopDropdowns(header) {
    if (header.dataset.funnelsBound === "true") return;
    header.dataset.funnelsBound = "true";
    upgradeFunnelTriggers(header);
    const funnels = $$(".nav-funnel", header);
    const setOpen = (funnel, open) => {
      const trigger = funnel.querySelector(".nav-funnel-trigger");
      const menu = funnel.querySelector(".nav-funnel-menu");
      if (!trigger || !menu) return;
      trigger.setAttribute("aria-expanded", String(open));
      menu.hidden = !open;
      funnel.classList.toggle("is-open", open);
    };
    funnels.forEach((funnel) => {
      const trigger = funnel.querySelector(".nav-funnel-trigger");
      if (!trigger) return;
      trigger.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        const willOpen = trigger.getAttribute("aria-expanded") !== "true";
        funnels.forEach((other) => { if (other !== funnel) setOpen(other, false); });
        setOpen(funnel, willOpen);
      });
    });
    document.addEventListener("click", (event) => {
      if (!event.target.closest(".nav-funnel")) funnels.forEach((funnel) => setOpen(funnel, false));
    });
    header.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      const funnel = event.target.closest(".nav-funnel");
      if (!funnel) return;
      setOpen(funnel, false);
      funnel.querySelector(".nav-funnel-trigger")?.focus();
    });
    // Close an open dropdown when its branch loses focus entirely (keyboard).
    funnels.forEach((funnel) => {
      funnel.addEventListener("focusout", () => {
        requestAnimationFrame(() => {
          if (!funnel.contains(document.activeElement)) setOpen(funnel, false);
        });
      });
    });
  }

  function mobileTreeMarkup(items, level = 0, parentId = "mobile-nav") {
    const listClass = level === 0 ? "mobile-nav-tree" : "mobile-nav-children";
    const listId = level === 0 ? "" : ` id="${parentId}"`;
    const hidden = level === 0 ? "" : " hidden";
    return `<ul class="${listClass}"${listId}${hidden}>${items.map((item, index) => {
      if (Array.isArray(item)) return `<li class="mobile-nav-tree-item"><a class="mobile-nav-tree-link" href="${item[1]}">${item[0]}</a></li>`;
      const branchId = `${parentId}-branch-${level}-${index}`;
      const parentLink = item.href
        ? `<a class="mobile-nav-tree-link" href="${item.href}">${item.label}</a>`
        : `<button type="button" class="mobile-nav-tree-parent" data-nav-label="${item.label}" aria-label="Show ${item.label} options" aria-controls="${branchId}" aria-expanded="false"><i data-lucide="${item.icon || "folder"}" aria-hidden="true"></i><span>${item.label}</span><i data-lucide="chevron-right" class="mobile-nav-branch-chevron" aria-hidden="true"></i></button>`;
      const disclosure = item.href
        ? `<button type="button" class="mobile-nav-disclosure" data-nav-label="${item.label}" aria-label="Show ${item.label} options" aria-controls="${branchId}" aria-expanded="false"><i data-lucide="chevron-right" aria-hidden="true"></i></button>`
        : "";
      return `<li class="mobile-nav-tree-item mobile-nav-tree-item--branch"><div class="mobile-nav-tree-row">${parentLink}${disclosure}</div>${mobileTreeMarkup(item.children || [], level + 1, branchId)}</li>`;
    }).join("")}</ul>`;
  }

  function selectedTheme() {
    const saved = preferences.get(themeKey);
    if (saved === "light" || saved === "dark") return saved;
    return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function refreshIcons() {
    if (window.IconInit?.refresh) { window.IconInit.refresh(); return; }
    if (window.lucide?.createIcons) {
      try { window.lucide.createIcons(); } catch (_) { /* icon rendering is non-blocking */ }
    }
  }

  function normalizeSafetyNotice() {
    // This hidden legacy announcement repeats the visible shared notice.
    $$("body > .visually-hidden").filter((element) => /In a crisis\?|24\/7 Crisis Support Available|24\/7 crisis support resources/i.test(element.textContent || "")).forEach((element) => element.remove());
    if ($(".emergency-banner--static")) { $$(".crisis-banner, .emergency-banner:not(.emergency-banner--static)").forEach((node) => node.remove()); return; }
    $$(".emergency-banner, .crisis-banner").forEach((banner) => banner.remove());
    $$(".visually-hidden").filter((element) => /In a crisis\?|24\/7 Crisis Support Available|24\/7 crisis support resources/i.test(element.textContent || "")).forEach((element) => element.remove());
    const notice = document.createElement("aside");
    notice.className = "emergency-banner emergency-banner--static";
    notice.style.display = "block";
    notice.setAttribute("aria-labelledby", "emergency-notice-title");
    notice.innerHTML = `<div class="emergency-banner__content"><span id="emergency-notice-title">Not an emergency service.</span><span>Immediate danger? Call <a href="tel:112">112</a>.</span><a href="/emergency">Emergency resources</a></div>`;
    document.body.prepend(notice);
  }

  function normalizePublicContactDetails() {
    const replaceText = (root) => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach((node) => {
        node.nodeValue = node.nodeValue.replace(/dranitasharma86@gmail\.com/gi, "contact@mindgracencr.in");
      });
    };
    replaceText(document.body);
    $$('a[href^="mailto:"]').forEach((link) => {
      if (/dranitasharma86@gmail\.com/i.test(link.href)) link.href = "mailto:contact@mindgracencr.in";
    });
  }

  function setTheme(theme, persist = true) {
    const requested = theme === "dark" ? "dark" : "light";
    // High contrast has one coherent light palette. Keep the saved theme so
    // turning it off restores the visitor's choice; an explicit theme choice
    // exits high contrast instead of mixing two competing color schemes.
    if (persist && document.documentElement.classList.contains('a11y-contrast')) {
      document.documentElement.classList.remove('a11y-contrast');
      preferences.remove('mindgrace-a11y-contrast');
      document.querySelector('[data-accessibility="contrast"]')?.setAttribute('aria-pressed', 'false');
    }
    const value = document.documentElement.classList.contains('a11y-contrast') ? 'light' : requested;
    document.documentElement.dataset.theme = value;
    document.documentElement.style.colorScheme = value === "light" ? "only light" : "dark";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", value === "dark" ? "#21151b" : "#fffaf9");
    if (persist) preferences.set(themeKey, requested);
    const toggle = $("#theme-toggle");
    if (toggle) {
      const dark = value === "dark";
      toggle.setAttribute("aria-pressed", String(dark));
      toggle.setAttribute("aria-label", dark ? "Use light theme" : "Use dark theme");
      toggle.innerHTML = `<i data-lucide="${dark ? "sun" : "moon"}" aria-hidden="true"></i><span class="visually-hidden">${dark ? "Light theme" : "Dark theme"}</span>`;
      refreshIcons();
    }
  }

  function ensureIcons() {
    if (!document.querySelector("[data-lucide]")) return;
    if (window.lucide?.createIcons) { refreshIcons(); return; }
    if (document.querySelector("script[data-mindgrace-lucide]")) return;
    const script = document.createElement("script");
    script.src = "/assets/js/lib/lucide.min.js";
    script.defer = true;
    script.dataset.mindgraceLucide = "true";
    script.addEventListener("load", refreshIcons, { once: true });
    document.head.appendChild(script);
  }

  function ensureFinalStyles() {
    const placeLast = () => {
      const parent = document.body || document.head;
      [
        document.querySelector("link[data-mindgrace-final-foundation]"),
        document.querySelector("link[data-mindgrace-final-tool-overrides]"),
        document.querySelector("link[data-mindgrace-final-tool-shell]")
      ].filter(Boolean).forEach((link) => parent.appendChild(link));
    };
    if (document.querySelector("link[data-mindgrace-final-foundation]")) {
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", placeLast, { once: true });
      else placeLast();
      return;
    }
    const appendStylesheet = (href, marker) => {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      link.dataset[marker] = "true";
      document.head.appendChild(link);
    };
    appendStylesheet("/assets/css/min/site-foundation.min.css?v=responsive18", "mindgraceFinalFoundation");
    if (window.location.pathname.replace(/\\/g, "/").includes("/tools")) {
      appendStylesheet("/assets/css/tool-overrides.css?v=tools5", "mindgraceFinalToolOverrides");
      appendStylesheet("/assets/css/tools-shell.css?v=quiet7", "mindgraceFinalToolShell");
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", placeLast, { once: true });
    else placeLast();
  }

  function buildHeader() {
    const header = document.createElement("header");
    header.className = "site-header";
    header.innerHTML = `<div class="header-inner">
      <a class="logo-link" href="/">
        <img class="logo-img" src="/assets/images/mind-grace-clinic-logo-pink.svg" alt="Mind Grace Neuropsychiatric Clinic" width="180" height="60" loading="eager" decoding="async">
        <span class="logo-copy"><span class="logo-text" id="site-logo-name">Mind Grace</span><span class="logo-tagline">Neuropsychiatric Clinic | Where You Come First</span></span>
      </a>
      <nav class="desktop-nav" aria-label="Main navigation"><ul>${desktopNavMarkup()}</ul></nav>
      <div class="header-actions">
        <button type="button" class="accessibility-toggle" id="accessibility-toggle" aria-expanded="false" aria-controls="accessibility-panel">Accessibility</button>
        <button type="button" class="theme-toggle" id="theme-toggle" aria-pressed="false" aria-label="Use dark theme"><i data-lucide="moon" aria-hidden="true"></i><span class="visually-hidden">Dark theme</span></button>
        <button type="button" class="mobile-nav-trigger" id="burgerMenuBtn" aria-label="Open navigation menu" aria-expanded="false" aria-controls="mobile-nav-panel"><i data-lucide="menu" aria-hidden="true"></i></button>
        <a class="mobile-book-btn" href="/book" aria-label="Book an appointment"><i data-lucide="calendar-days" aria-hidden="true"></i><span class="mobile-book-label">Book</span><span class="visually-hidden">Book an appointment</span></a>
      </div>
    </div>`;
    return header;
  }

  function buildFooter() {
    const footer = document.createElement("footer");
    footer.className = "site-footer";
    footer.innerHTML = `<div class="footer-container">
      <div class="footer-brand"><img class="footer-logo" src="/assets/images/mind-grace-clinic-logo-pink.svg" alt="" width="180" height="60" loading="lazy"><p class="footer-tagline">Where You Come First</p><p class="footer-description">Neuropsychiatric care in Greater Noida. All child-related care is provided through Aasha Early Intervention Centre.</p><a class="footer-phone" href="tel:+919667863295">Call +91 96678 63295</a></div>
      <nav class="footer-links" aria-label="Footer navigation"><div><h2>Patient care</h2><ul><li><a href="/book">Book an appointment</a></li><li><a href="/services">Care and services</a></li><li><a href="/process">What to expect</a></li><li><a href="/location">Find us</a></li></ul></div><div><h2>Explore</h2><ul><li><a href="/academic-training">Academic training</a></li><li><a href="/clinical-psychology-internship">Internship enquiries</a></li><li><a href="/student-internship-guides">Internship guides by institute</a></li><li><a href="/blog">Mental health guides</a></li><li><a href="/blog/children">Parent guides</a></li><li><a href="/resources#tools">Self-help tools</a></li><li><a href="/contact">Contact</a></li></ul></div></nav>
      <address class="footer-contact"><h2>Visit or call</h2><p>Mind Grace Neuropsychiatric Clinic<br>J123, Gamma II, Greater Noida, 201310</p><p><a href="tel:+919667863295">+91 96678 63295</a><br><a href="mailto:contact@mindgracencr.in">contact@mindgracencr.in</a></p></address>
    </div><div class="footer-bottom"><p>&copy; <span id="year"></span> Mind Grace Neuropsychiatric Clinic. Educational information only.</p><div><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/disclaimer">Disclaimer</a><a href="/consent">Consent</a></div></div>`;
    return footer;
  }

  function enhanceFooterLinks(footer) {
    const nav = footer?.querySelector(".footer-links");
    if (!nav || nav.querySelector("[data-seo-footer-links]")) return;
    const group = document.createElement("div");
    group.dataset.seoFooterLinks = "true";
    group.innerHTML = `<h2>Care guides</h2><ul>
      <li><a href="/psychiatry">Psychiatry</a></li>
      <li><a href="/psychology-counselling">Psychology and counselling</a></li>
      <li><a href="/child-development">Child development</a></li>
      <li><a href="/assessments">Assessments</a></li>
      <li><a href="/conditions">Conditions</a></li>
    </ul>`;
    nav.appendChild(group);
  }

  function preserveMain() {
    let main = $("main");
    if (!main) {
      main = document.createElement("main");
      main.id = "main-content";
      [...document.body.children].forEach((child) => {
        if (!child.matches("header, footer, .site-header, .mobile-nav-panel, .mobile-nav-overlay, script, link, .skip-link, .network-status")) main.appendChild(child);
      });
      document.body.appendChild(main);
    }
    main.id ||= "main-content";
    main.removeAttribute("role");
    main.setAttribute("tabindex", "-1");
    return main;
  }

  function normalizeSkipLink() {
    const links = $$(".skip-link");
    const skip = links[0] || document.createElement("a");
    skip.className = "skip-link";
    skip.href = "#main-content";
    skip.textContent = "Skip to main content";
    if (!skip.parentElement) document.body.prepend(skip);
    links.slice(1).forEach((link) => link.remove());
    return skip;
  }

  function bindMenu(header, mobileNav, overlay) {
    const toggle = $("#burgerMenuBtn", header);
    const close = $(".close-mobile-menu", mobileNav);
    const branchButtons = $$(".mobile-nav-disclosure, .mobile-nav-tree-parent", mobileNav);
    let lastFocus = null;
    const backgroundState = new Map();
    const setBranchOpen = (button, open) => {
      const panel = document.getElementById(button.getAttribute("aria-controls"));
      if (!panel) return;
      button.setAttribute("aria-expanded", String(open));
      if (button.dataset.navLabel) button.setAttribute("aria-label", `${open ? "Hide" : "Show"} ${button.dataset.navLabel} options`);
      panel.hidden = !open;
      button.classList.toggle("is-expanded", open);
      if (!open) $$(".mobile-nav-disclosure, .mobile-nav-tree-parent", panel).forEach((child) => setBranchOpen(child, false));
    };
    branchButtons.forEach((button) => {
      button.addEventListener("click", () => setBranchOpen(button, button.getAttribute("aria-expanded") !== "true"));
    });
    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      toggle.innerHTML = `<i data-lucide="${open ? "x" : "menu"}" aria-hidden="true"></i>`;
      mobileNav.hidden = !open;
      overlay.hidden = !open;
      mobileNav.toggleAttribute("inert", !open);
      mobileNav.classList.toggle("is-open", open);
      overlay.classList.toggle("is-active", open);
      document.body.classList.toggle("menu-open", open);
      // Mirrors the panel state on <body> so scroll listeners in main.js can
      // check `document.body.classList` (a cached, no-query read) instead of
      // running a selector query inside their rAF callback, which forced a
      // synchronous style recalculation ("Forced reflow" console violations).
      document.body.classList.toggle("mobile-nav-open", open);
      if (open) {
        [...document.body.children].filter((node) => node !== mobileNav && node !== overlay && !node.matches("script, link, style")).forEach((node) => {
          backgroundState.set(node, node.inert);
          node.inert = true;
        });
        const main = document.querySelector("main");
        if (main && !backgroundState.has(main)) { backgroundState.set(main, main.inert); main.inert = true; }
      } else {
        backgroundState.forEach((inert, node) => { node.inert = inert; });
        backgroundState.clear();
      }
      if (!open) branchButtons.forEach((button) => setBranchOpen(button, false));
      refreshIcons();
      if (open) { lastFocus = document.activeElement; close.focus(); } else { lastFocus?.focus?.(); }
    };
    toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
    close.addEventListener("click", () => setOpen(false));
    overlay.addEventListener("click", () => setOpen(false));
    mobileNav.addEventListener("click", (event) => { if (event.target.closest("a")) setOpen(false); });
    document.addEventListener("keydown", (event) => {
      if (mobileNav.hidden) return;
      if (event.key === "Escape") { event.preventDefault(); setOpen(false); }
      if (event.key === "Tab") {
        const items = $$('a[href], button:not([disabled]), [tabindex="0"]', mobileNav).filter((node) => node.getClientRects().length);
        const first = items[0], last = items.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    });
    window.matchMedia("(min-width: 1101px)").addEventListener("change", (event) => {
      if (event.matches && !mobileNav.hidden) { setOpen(false); $(".desktop-nav a", header)?.focus(); }
    });
  }

  function normalizeSiteChrome() {
    if (!document.body || document.body.dataset.shellBound === "true") return { main: $("main") };
    // Retired per-page chrome (legacy burger dropdowns, hand-authored mobile
    // nav panels/overlays, orphaned burger buttons). The shared shell owns the
    // only menu; anything left from older page payloads is removed before the
    // panel is built so a second, un-styled menu can never appear.
    $$(".nav-dropdown, .mobile-nav-panel:not([data-shared-shell]), .mobile-nav-overlay:not([data-shared-shell]), .burger-btn:not(#burgerMenuBtn), .scroll-progress").forEach((node) => node.remove());
    const main = preserveMain();
    normalizeSkipLink();
    $$("body > header, body > footer, .masthead, .journal-footer, .site-header, .site-footer, .mobile-nav-panel, .mobile-nav-overlay").filter((node) => !node.hasAttribute("data-shared-shell")).forEach((node) => node.remove());
    const header = $(".site-header[data-shared-shell]") || buildHeader();
    const skip = $(".skip-link");
    const notice = $(".emergency-banner--static");
    if (notice) notice.after(header); else document.body.prepend(header);
    if (skip) header.prepend(skip);
    const overlay = document.createElement("div");
    overlay.className = "mobile-nav-overlay";
    overlay.id = "mobile-nav-overlay";
    overlay.hidden = true;
    const mobileNav = document.createElement("div");
    mobileNav.className = "mobile-nav-panel";
    mobileNav.id = "mobile-nav-panel";
    mobileNav.setAttribute("data-shared-shell", "");
    mobileNav.setAttribute("aria-label", "Mobile navigation");
    mobileNav.setAttribute("role", "dialog");
    mobileNav.setAttribute("aria-modal", "true");
    mobileNav.hidden = true;
    mobileNav.setAttribute("inert", "");
    mobileNav.innerHTML = `<div class="mobile-nav-panel-inner"><div class="mobile-nav-header"><div><p class="mobile-nav-kicker">Mind Grace</p><h2>Find your next step</h2></div><button type="button" class="close-mobile-menu" aria-label="Close navigation menu"><i data-lucide="x" aria-hidden="true"></i></button></div><p class="mobile-nav-intro">Choose a section, then open a branch to see the pages inside it.</p>${mobileTreeMarkup(mobileNavigation)}<a class="btn btn--primary mobile-nav-appointment" href="/book"><i data-lucide="calendar" aria-hidden="true"></i> Book an appointment</a></div>`;
    header.after(overlay, mobileNav);
    const accessibilityPanel = document.createElement("section");
    accessibilityPanel.id = "accessibility-panel";
    accessibilityPanel.className = "accessibility-panel";
    accessibilityPanel.hidden = true;
    accessibilityPanel.setAttribute("aria-label", "Accessibility options");
    accessibilityPanel.innerHTML = `<div><strong>Accessibility options</strong><button type="button" class="accessibility-close" aria-label="Close accessibility options">×</button></div><div class="accessibility-controls"><button type="button" data-accessibility="larger">Larger text</button><button type="button" data-accessibility="contrast">High contrast</button><button type="button" data-accessibility="motion">Reduce motion</button><button type="button" data-accessibility="reset">Reset</button></div>`;
    header.after(accessibilityPanel);
    const accessibilityToggle = $("#accessibility-toggle", header);
    const setAccessibility = (mode, enabled) => {
      document.documentElement.classList.toggle(`a11y-${mode}`, enabled);
      if (enabled) preferences.set(`mindgrace-a11y-${mode}`, "true");
      else preferences.remove(`mindgrace-a11y-${mode}`);
      accessibilityPanel.querySelector(`[data-accessibility="${mode}"]`)?.setAttribute("aria-pressed", String(enabled));
      if (mode === 'contrast') setTheme(selectedTheme(), false);
    };
    ["larger", "contrast", "motion"].forEach((mode) => setAccessibility(mode, preferences.get(`mindgrace-a11y-${mode}`) === "true"));
    accessibilityPanel.addEventListener("keydown", (event) => {
      if (event.key === "Escape") { accessibilityPanel.hidden = true; accessibilityToggle.setAttribute("aria-expanded", "false"); accessibilityToggle.focus(); }
    });
    accessibilityToggle.addEventListener("click", () => { const open = accessibilityPanel.hidden; accessibilityPanel.hidden = !open; accessibilityToggle.setAttribute("aria-expanded", String(open)); if (open) accessibilityPanel.querySelector("button")?.focus(); });
    $(".accessibility-close", accessibilityPanel).addEventListener("click", () => { accessibilityPanel.hidden = true; accessibilityToggle.setAttribute("aria-expanded", "false"); accessibilityToggle.focus(); });
    $$('[data-accessibility]', accessibilityPanel).forEach((button) => button.addEventListener("click", () => {
      const mode = button.dataset.accessibility;
      if (mode === "reset") ["larger", "contrast", "motion"].forEach((name) => setAccessibility(name, false));
      else setAccessibility(mode, !document.documentElement.classList.contains(`a11y-${mode}`));
    }));
    const footer = $(".site-footer[data-shared-shell]") || buildFooter();
    document.body.appendChild(footer);
    enhanceFooterLinks(footer);
    const year = footer.querySelector("#year");
    if (year) year.textContent = String(new Date().getFullYear());
    bindMenu(header, mobileNav, overlay);
    // FIX (dropdown menu bar): wire the desktop "Patient care" / "Academic
    // training" submenus on every page — including pre-rendered shells that
    // still carry legacy <span> triggers, which upgradeFunnelTriggers converts
    // to buttons in place.
    bindDesktopDropdowns(header);
    $("#theme-toggle", header).addEventListener("click", () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
    setTheme(selectedTheme(), false);
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
      if (!preferences.get(themeKey)) setTheme(selectedTheme(), false);
    });
    document.body.dataset.chromeNormalized = "true";
    document.body.dataset.shellBound = "true";
    window.dispatchEvent(new Event("mindgrace:chrome-ready"));
    return { main, header, footer };
  }

  function markCurrentNavigation() {
    const normalizePath = (value) => new URL(value, window.location.href).pathname.replace(/\/index\.html$/, "/");
    const currentPath = normalizePath(window.location.href);
    $$(".desktop-nav a[href], .mobile-nav-panel a[href], .footer-links a[href]").forEach((link) => {
      const href = link.getAttribute("href");
      if (!isLocalLink(href)) return;
      const current = normalizePath(href) === currentPath;
      link.classList.toggle("is-current", current);
      if (current) link.setAttribute("aria-current", "page"); else link.removeAttribute("aria-current");
    });
  }

  function enhanceBreadcrumbs(main) {
    if (!main || pageKey(currentFile()) === "index" || /^\/(en|hi)\/?$/.test(location.pathname)) return;
    // Editorial collections supply a deliberate hierarchy and matching JSON-LD.
    // Keep that server-rendered trail instead of inferring one from the URL.
    if (main.querySelector('nav[data-authored-breadcrumbs]')) return;
    const labels = {
      "about.html": "About the clinic", "services.html": "Services", "process.html": "What to expect",
      "resources.html": "Resources", "location.html": "Find the clinic", "contact.html": "Contact",
      "book.html": "Book an appointment", "emergency.html": "Emergency help", "conditions.html": "Conditions we support",
      "doctors.html": "Care team", "dr-anita-sharma.html": "Dr Anita Sharma", "aasha.html": "Aasha child development",
      "gallery.html": "Clinic gallery", "fees.html": "Fees and payments", "faq.html": "Frequently asked questions",
      "privacy.html": "Privacy", "terms.html": "Terms", "disclaimer.html": "Medical disclaimer",
      "consent.html": "Consent", "mind-grace.html": "Mind Grace overview", "thank-you.html": "Thank you",
      "psychiatrist-greater-noida.html": "Psychiatrist in Greater Noida",
      "psychiatrist-in-noida.html": "Psychiatrist serving Noida",
      "psychiatry.html": "Psychiatry consultations",
      "psychology-counselling.html": "Psychology and counselling",
      "child-development.html": "Child development",
      "assessments.html": "Mental health assessments",
      "therapy.html": "Therapy and psychotherapy",
      "teleconsultation.html": "Teleconsultation",
      "specialized-consultations.html": "Specialized consultations",
      "depression-anxiety.html": "Depression and anxiety",
      "bipolar-mood-disorders.html": "Bipolar and mood disorders",
      "adhd-autism-assessment.html": "ADHD and autism assessment",
      "ocd-panic-ptsd.html": "OCD, panic, and PTSD",
      "psychosis-schizophrenia.html": "Psychosis and schizophrenia",
      "addiction-substance-use.html": "Addiction and substance use",
      "sleep-eating-disorders.html": "Sleep and eating disorders",
      "trauma-grief-support.html": "Trauma and grief support",
      "learning-disability-assessment.html": "Learning disability assessment"
    };
    const file = currentFile();
    const legacyKey = pageKey(file) + '.html';
    const title = $("h1", main)?.textContent?.replace(/\s+/g, " ").trim();
    const slugLabel = (value) => value.replace(/\.html$/i, "").split("-").map((part) => part ? part[0].toUpperCase() + part.slice(1) : part).join(" ");
    const entries = [{ label: "Home", href: "/" }];
    const path = window.location.pathname.replace(/\\/g, "/");
    const carePages = new Set(["psychiatry.html", "psychology-counselling.html", "child-development.html", "assessments.html", "therapy.html", "teleconsultation.html", "specialized-consultations.html"]);
    const conditionPages = new Set(["depression-anxiety.html", "bipolar-mood-disorders.html", "adhd-autism-assessment.html", "ocd-panic-ptsd.html", "psychosis-schizophrenia.html", "addiction-substance-use.html", "sleep-eating-disorders.html", "trauma-grief-support.html", "learning-disability-assessment.html"]);
    const aboutPages = new Set(["doctors.html", "dr-anita-sharma.html", "mind-grace.html"]);
    const visitPages = new Set(["book.html", "fees.html", "location.html", "process.html"]);
    const resourcePages = new Set(["faq.html", "gallery.html", "testimonials.html", "approach.html"]);
    const legalPages = new Set(["terms.html", "disclaimer.html", "consent.html"]);
    if (path.startsWith("/aasha/") || ["child-development.html", "child-student-mental-health.html", "learning-disability-assessment.html", "sleep-and-autism-guide-indian-parents.html"].includes(legacyKey)) {
      entries.push({ label: "Aasha Early Intervention Centre", href: "/aasha" });
    } else if (path.startsWith("/blog")) {
      if (pageKey(file) !== 'blog') entries.push({ label: "Blog", href: "/blog" });
      if (/psychology-internship|psychiatry-internship/.test(path)) entries.push({ label: "Internship guides", href: "/student-internship-guides" });
      else if (path.includes("/pages/adult/")) entries.push({ label: "Adult mental health", href: "/blog/adult" });
      else if (path.includes("/pages/child/")) entries.push({ label: "Child development", href: "/blog/children" });
    } else if (path.startsWith("/tools")) {
      entries.push({ label: "Resources", href: "/resources" });
      entries.push({ label: "Therapeutic tools", href: "/resources#tools" });
    } else if (carePages.has(legacyKey)) {
      entries.push({ label: "Care and services", href: "/services" });
    } else if (conditionPages.has(legacyKey)) {
      entries.push({ label: "Conditions and assessments", href: "/conditions" });
    } else if (pageKey(file) === "psychiatrist-greater-noida" || pageKey(file) === "psychiatrist-in-noida") {
      entries.push({ label: "Locations", href: "/location" });
    } else if (aboutPages.has(legacyKey)) {
      entries.push({ label: "About the clinic", href: "/about" });
    } else if (visitPages.has(legacyKey)) {
      entries.push({ label: "Visit and contact", href: "/contact" });
    } else if (resourcePages.has(legacyKey)) {
      entries.push({ label: "Explore and learn", href: "/resources" });
    } else if (legalPages.has(legacyKey)) {
      entries.push({ label: "Legal and privacy", href: "/privacy" });
    }
    // Breadcrumbs are navigation labels, so prefer concise route names over
    // marketing headlines that wrap across half the viewport.
    const institution = main.querySelector('.institution-identity h1')?.textContent?.split(':')[0]?.trim();
    const category = { adult: 'Adult mental health', children: 'Child development', blog: 'Blog' }[pageKey(file)];
    entries.push({ label: institution || category || labels[legacyKey] || slugLabel(file) || title, href: null });
    let nav = $(".breadcrumbs", main) || $("nav[aria-label='Breadcrumb']", main);
    if (!nav) { nav = document.createElement("nav"); nav.className = "breadcrumbs"; main.prepend(nav); }
    nav.setAttribute("aria-label", "Breadcrumb");
    const list = document.createElement("ol");
    entries.forEach(({ label, href }, index) => {
      const item = document.createElement("li");
      if (index) { const separator = document.createElement("span"); separator.className = "breadcrumb-separator"; separator.setAttribute("aria-hidden", "true"); separator.innerHTML = '<i data-lucide="chevron-right"></i>'; item.appendChild(separator); }
      if (href) { const link = document.createElement("a"); link.href = href; link.textContent = label; item.appendChild(link); }
      else { item.setAttribute("aria-current", "page"); const text = document.createElement("span"); text.textContent = label; item.appendChild(text); }
      list.appendChild(item);
    });
    nav.replaceChildren(list);
    const canonicalUrl = document.querySelector('link[rel="canonical"]')?.href || window.location.href.split(/[?#]/)[0];
    const breadcrumbData = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: entries.map((entry, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: entry.label,
        item: new URL(entry.href || canonicalUrl, canonicalUrl).href
      }))
    };
    let updatedBreadcrumb = false;
    const replaceBreadcrumbs = (value) => {
      if (Array.isArray(value)) return value.map(replaceBreadcrumbs);
      if (!value || typeof value !== "object") return value;
      if (value["@type"] === "BreadcrumbList") {
        updatedBreadcrumb = true;
        return { ...value, ...breadcrumbData };
      }
      return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, replaceBreadcrumbs(child)]));
    };
    document.querySelectorAll('script[type="application/ld+json"]').forEach((script) => {
      try {
        const original = JSON.parse(script.textContent);
        const updated = replaceBreadcrumbs(original);
        if (JSON.stringify(original) !== JSON.stringify(updated)) script.textContent = JSON.stringify(updated);
      } catch (_) { /* Leave unrelated malformed data for its owning component. */ }
    });
    if (!updatedBreadcrumb) {
      const breadcrumbSchema = document.createElement("script");
      breadcrumbSchema.type = "application/ld+json";
      breadcrumbSchema.textContent = JSON.stringify(breadcrumbData);
      document.head.appendChild(breadcrumbSchema);
    }
    ensureIcons();
  }

  // Give every meaningful page a clear concern-to-care pathway. The copy is
  // intentionally factual and local, so it remains useful without making a
  // diagnosis or promising an outcome.
  function addContentPathway(main) {
    if (!main || main.querySelector("[data-content-pathway], .article-next-step, .mg-access")) return;
    const path = window.location.pathname.replace(/\\/g, "/");
    // The static relationship builder already renders a small, contextual
    // next-step panel on each public route. Avoid appending a second set of
    // choices, and let the homepage keep its four audience paths uncluttered.
    if (path === "/" || main.querySelector("[data-site-connections]")) return;
    const file = currentFile();
    const pathways = {
      "/": {
        title: "A calmer next step in Greater Noida",
        body: "If anxiety, low mood, sleep changes, or a child’s development are making daily life harder, you can begin with the concern you notice. Mind Grace supports adult care in Gamma II; all child-related care is provided through Aasha Early Intervention Centre.",
        links: [["Explore mental health services", "/services"], ["Book a confidential consultation", "/book"], ["Find the clinic in Gamma II", "/location"]]
      },
      "services.html": {
        title: "Support matched to the concern you bring",
        body: "You do not need a perfect label before you reach out. Start with the change affecting sleep, school, work, relationships, or family life, then use an assessment and conversation to decide the next step.",
        links: [["See conditions we support", "/conditions"], ["Meet the care team", "/doctors"], ["Understand the first visit", "/process"], ["Book an appointment", "/book"]]
      },
      "conditions.html": {
        title: "Start with the pattern you are noticing",
        body: "A symptom can have more than one explanation, and online information cannot replace an assessment. Use these condition guides to find language for your concern, then connect it with the right service or consultation in Greater Noida.",
        links: [["See our care approach", "/approach"], ["Read mental health guides", "/blog"], ["Book an assessment", "/book"]]
      },
      "about.html": {
        title: "Care that makes room for your context",
        body: "Starting care can feel difficult when you have been carrying a concern alone. Mind Grace provides psychiatric care, with child-development support through Aasha Early Intervention Centre in Gamma II, Greater Noida, with space to explain what has changed and what you need next.",
        links: [["Meet Dr Anita Sharma", "/dr-anita-sharma"], ["See the care team", "/doctors"], ["Find the clinic", "/location"], ["Book a consultation", "/book"]]
      },
      "approach.html": {
        title: "Understand first, then choose the next step",
        body: "Good care begins with listening to the full picture: symptoms, routines, relationships, development, and the pressures around you. A clear conversation can help you move from uncertainty toward a practical plan.",
        links: [["What to expect", "/process"], ["View services", "/services"], ["Ask a question", "/contact"]]
      },
      "location.html": {
        title: "Find Mind Grace in Gamma II",
        body: "The clinic is at J123, Gamma II, Greater Noida, 201310. This location serves people travelling from Alpha-1, Delta-1, Pari Chowk, Knowledge Park, Surajpur, and nearby Greater Noida routes.",
        links: [["Get booking information", "/book"], ["Contact the clinic", "/contact"], ["See what to expect", "/process"]]
      },
      "process.html": {
        title: "Know what happens after you reach out",
        body: "If the first step feels uncertain, you can begin by sharing the concern that brought you here. The visit can then focus on understanding the situation, discussing options, and identifying a manageable next step.",
        links: [["Review appointment details", "/book"], ["Read frequently asked questions", "/faq#common-questions"], ["View clinic location", "/location"]]
      },
      "faq.html": {
        title: "Answers before your first conversation",
        body: "Questions about privacy, fees, children’s care, medication, or the first visit are normal. Use these answers to prepare, then contact the clinic if your situation needs a more specific response.",
        links: [["See fees and payments", "/fees"], ["Understand the care process", "/process"], ["Contact Mind Grace", "/contact"]]
      },
      "contact.html": {
        title: "You can start with one clear question",
        body: "Tell Mind Grace what you are noticing and what kind of support you are trying to find. The clinic can help with routine appointment guidance, directions, and questions about psychiatric or child-development care in Gamma II.",
        links: [["Book an appointment", "/book"], ["Find the clinic", "/location"], ["Read common questions", "/faq#common-questions"]]
      },
      "book.html": {
        title: "A confidential first step for adults and families",
        body: "You can request a psychiatric or child-development consultation without having a final diagnosis. Share the basic details that feel relevant, and use the clinic’s contact options if you need help before booking.",
        links: [["Learn what to expect", "/process"], ["Check fees and payments", "/fees"], ["Find the clinic", "/location"]]
      },
      "doctors.html": {
        title: "Meet the people who can help you begin",
        body: "Choosing care often starts with knowing who will listen. Review the Mind Grace care team, then use the service and booking pages to find a practical route for adult, child-development, or family support.",
        links: [["Meet Dr Anita Sharma", "/dr-anita-sharma"], ["Explore services", "/services"], ["Understand your first visit", "/process"], ["Book a consultation", "/book"]]
      },
      "dr-anita-sharma.html": {
        title: "Bring the concern you can name",
        body: "You do not need to prepare a perfect explanation before seeking help. Learn about Dr Anita Sharma’s clinical focus, then choose the contact or booking route that feels manageable for you or your family in Greater Noida.",
        links: [["View Mind Grace services", "/services"], ["Meet the wider care team", "/doctors"], ["Book a consultation", "/book"]]
      },
      "fees.html": {
        title: "Know what to plan before your visit",
        body: "Questions about fees and payment can add stress when you are already deciding whether to seek help. Review the available information before booking, and contact the clinic if you need clarification about your appointment.",
        links: [["Book an appointment", "/book"], ["Read common questions", "/faq#common-questions"], ["Contact the clinic", "/contact"]]
      },
      "aasha.html": {
        title: "Support for children starts with noticing",
        body: "Parents may notice differences in communication, learning, behaviour, or development and still feel unsure what they mean. AASHA connects families with child-development information and a route toward appropriate support in Greater Noida.",
        links: [["Read child-development guides", "/blog/children"], ["Explore Aasha child-development services", "/aasha#services"], ["Book a consultation", "/book"]]
      },
      "gallery.html": {
        title: "See the space before you arrive",
        body: "A first visit can feel less uncertain when you know what the clinic looks like. Use the gallery alongside the location and process pages to plan your route to Mind Grace in Gamma II.",
        links: [["Find the clinic", "/location"], ["See what to expect", "/process"], ["Book an appointment", "/book"]]
      },
      "testimonials.html": {
        title: "Read experiences with care and context",
        body: "Patient feedback can help you understand how others experienced the care journey, but every person’s situation is different. Use these reflections alongside the services, process, and booking information.",
        links: [["Explore services", "/services"], ["Understand the care process", "/process"], ["Book a consultation", "/book"]]
      },
      "mind-grace.html": {
        title: "A connected route through Mind Grace",
        body: "Whether you are looking for psychiatric care, child-development support, practical information, or a place to begin, the site is designed to help you move at your own pace from concern to a clear next step in Greater Noida.",
        links: [["Explore services", "/services"], ["Meet the care team", "/doctors"], ["Read mental health guides", "/blog"], ["Book an appointment", "/book"]]
      },
      "blog/": {
        title: "Find language for what you are experiencing",
        body: "These guides explain common adult mental-health and child-development concerns in clear, practical language. Read at your own pace, then connect what you notice with a tool, service, or confidential conversation.",
        links: [["Read adult mental health guides", "/blog/adult"], ["Read child-development guides", "/blog/children"], ["Explore self-help tools", "/resources#tools"], ["Book a consultation", "/book"]]
      },
      "adult.html": {
        title: "Adult mental health guidance for real-life concerns",
        body: "Worry, low mood, sleep changes, and difficulty coping can affect work, relationships, and daily routines. These guides help you recognise patterns without diagnosing yourself and show where professional support may fit.",
        links: [["Browse all mental health guides", "/blog"], ["Try a self-help tool", "/resources#tools"], ["See adult services", "/services"], ["Book a consultation", "/book"]]
      },
      "children.html": {
        title: "Child-development guidance for parents and caregivers",
        body: "Parents often notice a concern before they have the words to describe it. These guides cover communication, sensory experiences, school concerns, and early development, with practical routes toward support when a pattern continues.",
        links: [["Browse all child guides", "/blog"], ["Explore Aasha child-development services", "/aasha#services"], ["Explore gentle tools", "/resources#tools"], ["Book a consultation", "/book"]]
      },
      "emergency.html": {
        title: "If this feels unsafe, act now",
        body: "Mind Grace does not provide emergency services. If someone may harm themselves or another person, call 112 or go to the nearest hospital emergency department. Routine clinic information can wait until immediate safety is addressed.",
        links: [["Call 112 for emergency help", "tel:112"], ["Find the clinic for routine care", "/location"], ["Contact the clinic for routine care", "/contact"]]
      },
      "thank-you.html": {
        title: "Your next steps after sending a request",
        body: "Keep your phone available for appointment follow-up and note any questions you want to discuss. You can review the visit process, fees, and clinic directions while you wait.",
        links: [["Review what to expect", "/process"], ["Check fees and payments", "/fees"], ["Find the clinic", "/location"], ["Return to the homepage", "/"]]
      },
      "404.html": {
        title: "Let’s get you back to useful information",
        body: "The page address may have changed, but you can continue from the main care pathways. Choose services, location, self-help resources, or booking based on what you need now.",
        links: [["Explore mental health services", "/services"], ["Find the clinic", "/location"], ["Explore self-help tools", "/resources#tools"], ["Book an appointment", "/book"]]
      },
      "resources.html": {
        title: "Small tools for difficult moments",
        body: "Breathing, grounding, focus, and calming exercises can help you pause and notice what is happening. They are educational supports, not a diagnosis or a replacement for professional care when distress continues.",
        links: [["Read adult mental health guides", "/blog/adult"], ["Read child development guides", "/blog/children"], ["Book professional support", "/book"]]
      }
    };
    let content = pathways[path] || pathways[file] || pathways[pageKey(file) + '.html'] || (path.endsWith("/") ? pathways[path.slice(0, -1)] : null);
    if (!content && file === "index.html" && !path.startsWith("/blog")) content = pathways["/"];
    if (path.startsWith("/tools")) {
      const toolCopy = {
        "guided-breathing.html": ["Create a brief pause with guided breathing", "Use paced breathing when you want to slow down and notice how you feel. Stop if it increases discomfort, and choose professional support when symptoms persist, interfere with daily life, or feel unsafe."],
        "butterfly-tapper.html": ["Try a gentle grounding rhythm", "Butterfly tapping gives you a short, structured way to focus on touch and the present moment. Keep the movement comfortable, stop if it feels unsettling, and seek professional support for ongoing distress."],
        "eye-movement.html": ["Use visual focus to return to the present", "This lateral grounding exercise offers a brief visual focus practice. Move at a comfortable pace, stop if it causes discomfort, and treat it as an educational support rather than a treatment."],
        "hypnos-fractal.html": ["Let a steady visual pattern hold your attention", "The fractal exercise offers a quiet visual focus point for a short pause. Stop if visual movement feels uncomfortable, and contact a professional when distress continues or affects daily life."],
        "horizon-scan.html": ["Orient your attention to the space around you", "Horizon scanning invites you to notice your surroundings in a slow, deliberate way. Use it as a brief grounding exercise, stop if it feels uncomfortable, and seek help when you need more than a self-guided pause."],
        "leaf-on-stream.html": ["Watch thoughts pass without chasing them", "Leaf on Stream offers an imagery-based pause for observing thoughts and feelings. It does not replace assessment or care, and you can stop whenever the exercise feels uncomfortable or unhelpful."]
      }[pageKey(file) + '.html'] || ["Use this tool at your own pace", "This exercise offers a brief way to pause, focus, or ground yourself. Stop if it increases discomfort, and choose professional support when symptoms persist, interfere with daily life, or feel unsafe."];
      content = { title: toolCopy[0], body: toolCopy[1], links: [["See all self-help tools", "/resources#tools"], ["Read practical mental health guides", "/blog"], ["Book a consultation", "/book"]] };
    }
    if (path.startsWith("/blog/pages")) {
      const childArticle = path.includes("/child");
      content = {
        title: childArticle ? "For parents, a clearer way to notice what is changing" : "Information is a starting point, not a diagnosis",
        body: childArticle
          ? "Describe concerns about communication, sensory needs, school or development. A child-development conversation can help clarify what support may fit."
          : "Describe changes in mood, worry, sleep or daily life. A confidential conversation can help you consider which support may fit.",
        links: [["Browse all guides", "/blog"], [childArticle ? "Explore Aasha child-development services" : "See adult mental health services", childArticle ? "/aasha#services" : "/services"], ["Try a gentle self-help tool", "/resources#tools"], ["Book a consultation", "/book"]]
      };
    }
    if (main.querySelector('.institution-identity')) {
      content = {
        title: "Plan your supervised placement",
        body: "Confirm your department’s requirements, the activities you may observe, supervision, hours and documentation before applying.",
        links: [["Compare institute guides", "/student-internship-guides"], ["Read internship details", "/clinical-psychology-internship"], ["Ask the academic desk", "/contact"]]
      };
    }
    if (!content || ["privacy", "terms", "consent", "disclaimer"].includes(pageKey(file))) return;
    const panel = document.createElement("section");
    panel.className = "content-pathway";
    panel.dataset.contentPathway = "true";
    panel.setAttribute("aria-labelledby", "content-pathway-title");
    const heading = document.createElement("h2");
    heading.id = "content-pathway-title";
    heading.textContent = content.title;
    const paragraph = document.createElement("p");
    paragraph.textContent = content.body;
    const actions = document.createElement("div");
    actions.className = "content-pathway__links";
    content.links.forEach(([label, href]) => {
      const link = document.createElement("a");
      link.href = href;
      link.textContent = label;
      actions.appendChild(link);
    });
    panel.append(heading, paragraph, actions);
    // Related guidance belongs after the content the visitor came to read.
    main.appendChild(panel);
  }

  function initializeRevealMotion() {
    const candidates = $$(".fade-in-up, .service-card, .feature-card, .condition-card, .testimonial-card, .article-card");
    if (!candidates.length) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      || document.documentElement.classList.contains("a11y-motion");
    if (!("IntersectionObserver" in window) || reducedMotion) {
      candidates.forEach((element) => element.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries, instance) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add("is-visible"); instance.unobserve(entry.target); } }), { threshold: 0.08, rootMargin: "0px 0px -32px" });
    candidates.forEach((element) => observer.observe(element));
  }

  function initialize() {
    ensureFinalStyles();
    const shell = normalizeSiteChrome();
    normalizeSafetyNotice();
    normalizePublicContactDetails();
    // Old migrated pages placed their summary before the breadcrumbs and
    // headline. Keep it with the introduction so visitors reach the title first.
    const main = shell?.main || $("main");
    // Match the tab order to the tables that actually need horizontal scrolling.
    const hindi = document.documentElement.lang.startsWith('hi');
    const tableObserver = 'ResizeObserver' in window
      ? new ResizeObserver(entries => entries.forEach(({ target }) => {
        const region = target.closest('.comparison-scroll, .table-scroll, .table-responsive, .table-wrapper, .programme-tables');
        if (!region) return;
        const scrolls = region.scrollWidth > region.clientWidth + 1;
        region.tabIndex = scrolls ? 0 : -1;
        if (region.previousElementSibling?.classList.contains('table-hint')) {
          region.previousElementSibling.hidden = !scrolls;
        }
      }))
      : null;
    $$("table", main).forEach((table, index) => {
      const wrapper = table.closest('.comparison-scroll, .table-scroll, .table-responsive, .table-wrapper, .programme-tables');
      if (wrapper) {
        wrapper.tabIndex = 0;
        wrapper.setAttribute('role', 'region');
        if (!wrapper.hasAttribute('aria-label') && !wrapper.hasAttribute('aria-labelledby')) {
          const heading = table.closest('section')?.querySelector('h2, h3');
          wrapper.setAttribute('aria-label', (table.caption?.textContent || heading?.textContent || (hindi ? `तालिका ${index + 1}` : `Data table ${index + 1}`)).trim().slice(0, 160));
        }
        if (tableObserver && !wrapper.previousElementSibling?.classList.contains('table-hint')) {
          const hint = document.createElement('p');
          hint.className = 'table-hint';
          hint.hidden = true;
          hint.textContent = hindi ? 'सभी कॉलम पढ़ने के लिए तालिका को बाएँ या दाएँ स्क्रॉल करें।' : 'Scroll the table sideways to read all columns.';
          wrapper.before(hint);
        }
        // At narrow widths the table may retain a fixed minimum width while its wrapper resizes.
        tableObserver?.observe(wrapper);
      } else if (getComputedStyle(table).overflowX === 'auto') {
        table.tabIndex = 0;
      }
    });
    const openingAnswer = main?.querySelector(':scope > .seo-answer');
    const pageHeading = main?.querySelector('h1');
    if (openingAnswer && pageHeading) pageHeading.insertAdjacentElement('afterend', openingAnswer);
    enhanceBreadcrumbs(shell?.main || $("main"));
    addContentPathway(shell?.main || $("main"));
    markCurrentNavigation();
    initializeRevealMotion();
    document.body.dataset.visitorFriendly = "true";
    ensureIcons();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initialize, { once: true });
  else initialize();
})();
/* Keep the shared accessibility entry point singular when legacy pages already
   contain a skip link. */
function dedupeSkipLinks() {
  const links = [...document.querySelectorAll('a.skip-link, a[href="#main-content"]')];
  links.slice(1).forEach(link => link.remove());
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', dedupeSkipLinks, { once: true });
else dedupeSkipLinks();
