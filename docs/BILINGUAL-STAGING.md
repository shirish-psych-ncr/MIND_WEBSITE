# Bilingual rollout staging review

The staging build contains 148 English and Hindi page pairs, including the offline page. The initial Hindi drafts were machine translated from existing public English site copy. No visitor input was used. Review complete sentences in their rendered context because inline markup can divide an English sentence into multiple translation entries. The existing production publishing workflow still uses the standard Astro build.

## Open the preview

1. Run `npm ci` and ensure Python 3 is available.
2. Run `npm run build:staging` to build and validate the original site, then create the bilingual output under `output/staging`.
3. Run `npm run preview:staging` and open [the local preview](http://127.0.0.1:8766/). Root redirects to `/en/`. English and Hindi language switches link to the matching pages.
4. Run `node --test tests/staging-locales.test.mjs` while the preview is running. Set `STAGING_FULL_SWEEP=1` to render every route in Chromium. Playwright Chromium is required for browser checks.

The preview responds with noindex and binds only to localhost. The rollout did not specify a remote staging host. The staging build disables the Google and Clarity tracking markup detected in the page source. The appointment form is an external integration, so intercept requests or use synthetic test data during review. Opening the form or a WhatsApp draft does not submit an enquiry.

## Review items

| Area | Evidence and remaining work |
|---|---|
| Baseline build | Astro builds all 147 source routes. All 54 Python tests pass. The crawler checks now validate rendered JSON-LD, generated sitemap membership and visible summaries, including summaries rendered by shared components. The services comparison table is available under “Compare care pathways”. |
| Routing | Staging tests request all 296 localized URLs and check the homepage and a legacy redirect. Verify production edge rules and migrate canonical URLs, aliases, sitemap and indexing rules together before publication. |
| Hindi | Check the catalog in page context before publishing. Staging covers static content, shared navigation, article feedback and related links, gallery captions and alt text, book and WhatsApp handoffs, tool controls and check-in states. The clinic owns the text inside its external booking form. |
| Aasha palette | Starting values are #C92329, #A51D24, #EFA000 and #FFF3D5. Light-theme primary uses #A51D24. Gold is an accent and dark-mode focus color. The preview adds light-red ink on dark and preserves the existing high-contrast palette. Confirm role mappings and computed contrast in all component states. |
| Contact and privacy | The form URL is assigned after consent and the mobile browser test intercepts the single provider request. The site privacy copy now identifies the integrations found in source. Confirm recipient details, form field ownership, vendor configuration, retention and consent on the release host. |
| Release approval | Assign fluent Hindi, clinical and brand reviewers. Record clinic fact verification, accessibility checks, field performance when available and production authorization before publication. |

Staging checks cover all 296 URLs, canonical and alternate metadata, JSON-LD parsing, local assets, redirects and the core browser journeys. Static Hindi markup is checked for untranslated text, including no-JavaScript content. Literal email addresses and course codes keep their original form. The Hindi footer regression covers text and link hover contrast in light, dark, high-contrast and forced-colors modes at 427 × 461. A warmed Hindi breathing tool loaded offline and an uncached Hindi page showed the Hindi fallback. Seven representative pages had no document-level horizontal overflow at 320, 768 and 1440 CSS pixels. Axe returned zero WCAG-tagged violations at 320 CSS pixels on those pages in the default light theme. These checks do not establish full accessibility conformance.

## Maintain translation drafts

`src/data/hindi-drafts.json` maps normalized source strings to draft Hindi. The build uses this checked-in catalog and does not call a translation service. To enumerate entries after source changes, build the English site and run `node scripts/localize-staging.mjs dist output/staging --extract`. Add reviewed drafts for new entries before regenerating staging. The staging build fails if an entry used by the generator is missing. Repeat browser and review checks after editing the catalog.
