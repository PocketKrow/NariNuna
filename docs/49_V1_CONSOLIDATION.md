# Consolidated V1 candidate

28 November 2026. Branch `codex/nari-first-visit`, continuing the first-visit composition at `b7006de` (PR #39). Jake requested fewer menus/pages, accessibility, presentation and GitHub CI/production readiness while retaining Nari's comfy autumn aesthetic. ADR-013 records this direction. This is a review candidate; no merge or production deployment is performed.

## A smaller public journey

The header has five direct destinations: Meet Nari, Streams, Nail Studio, The Haven and Work With Nari. The brand returns Home. There is one mobile drawer and no More submenu. Collaboration is visible in the header, footer and Home closing note. Public profile buttons show platform labels.

Streams owns the selected clips. Nail Studio owns the compact learning shelf at `#learning-shelf`. Haven owns free support and the subordinate optional wishlist at `#support`. There are seven public content destinations including Home and Credits. Stories, Resources and Support keep small noindex compatibility documents and their existing fragments, each with a clear onward link. They no longer duplicate clips, empty shelves or large hero paintings; their hero preloads and sitemap entries are removed. The secret room and 404 remain. All twelve documents still build.

The shared navigation is usable before hydration, with JavaScript disabled, and when its module fails. A compact native disclosure supplies the fallback; hydration preserves the header height and hands an already-open disclosure to the enhanced drawer. The enhanced drawer retains first focus, background inertness, Tab containment, Escape return and resize cleanup. Normal document navigation remains immediate. No client router, analytics, form or backend is introduced.

## Composition and assets

Existing paintings, source masters, responsive derivatives and credit families are reused. The owner confirmed AI asset use is acceptable; no new generated asset or character derivative was needed. Identity, third-party rights and final public adoption records retain their actual status.

Home keeps the painted welcome, practical schedule link, three room entrances, one clip and community welcome. Its desktop clip uses a horizontal image/copy arrangement to reduce the tall empty companion column. Nail Studio's learning copy is shorter. Three unused room stylesheets are removed. The palette, typography, materials and contextual Ghosties remain consistent with PR #39.

The built budget check reports Home **62.23 KB gzip**, Haven **69.16 KB gzip**, and optional enhancement graph **44.22 KB gzip** against the respective 120/180 KB ceilings. The responsive asset inventory's largest individual candidate is 147,884 bytes. These are artifact byte measurements, not load-time or Core Web Vitals claims.

## Production runtime and CI

`npm start` now launches `scripts/serve-static.mjs`, using only Node built-ins. It serves a validated `dist/`, binds to `0.0.0.0` and injected `PORT` (8080 default), applies the exact generated `_headers` policy, supports gzip/Brotli, HEAD and conditional revalidation, uses immutable caching only for successful asset responses, redirects directory paths and serves branded unknown-path 404s. Required document realpaths and every requested path remain inside the artifact. Shutdown closes the listener and bounds outstanding connections.

Browser QA shares that HTTP core. Its loopback-only mode removes the HTTPS-upgrade directive; the production server retains the exact policy. Astro preview remains a local review command.

GitHub Actions uses Node-24-compatible action releases, cancels obsolete PR runs, and allows fifteen minutes for the full quality/paired review jobs. Review captures use actual visible islands and current clip surfaces. Baselines are refreshed only after rendered inspection. The owner-dispatched Cloud Run workflow validates main, configuration, dependency audits, checks, browser behavior and existing release records before Google authentication. `.gcloudignore` excludes generated credentials, local caches and task captures from source uploads.

## Observed local verification

Environment: Linux, Node 24.22.3, locked npm install. Astro telemetry was disabled because its default configuration directory is unavailable in this workspace. GitHub CI separately tests Node 22.

- Locked `npm ci`: passed.
- Lint, strict Astro/Vue/TypeScript checks, twelve-document build, credits/assets/performance checks: passed.
- Vitest: 106 tests passed, including runtime, startup, path traversal, compression, CSP/cache, escaping symlink and moved-content regressions.
- HTTP verification: twelve documents, 165 essential assets and all 27 retained Prinny designs passed.
- Full and production-only dependency audits: zero reported vulnerabilities.
- Browser smoke: twelve URLs at 320/390/768/1440px, runtime/CSP/hydration errors, failed thumbnails, mobile focus/inertness/Tab/Escape/resize, door reset/focus, optional discovery, compatibility destinations and disabled JavaScript passed.
- Focused browser checks: all twelve URLs passed axe WCAG A/AA scans at 390/1440px; navigation at 320x568/896x568 and disabled/failed navigation hydration passed.
- Rendered review: Home, Meet Nari, Haven and Nails at 390/1440px, plus the 320px short drawer. Artwork, reading order, control edges and contextual mascot placement were inspected before baseline acceptance.
- Slow-loading navigation: fresh Chromium sessions at 390x844 with 0/500/1500ms header-module delays kept header height at 74.59px and main top at 90.59px. The initial inline fallback had produced a 0.438752 no-input layout shift; the native-disclosure correction produced zero in the same checks, including open-menu hydration handoff. This is a scoped synthetic measurement, not a field Core Web Vitals claim.
- Screenshot harness: removed forced Angle/SwiftShader flags for the headless checks. The same three captures that had timed out completed in 18.2 seconds total after the change, without widening pixel tolerances. Reduced-motion snapshots do not require forced software graphics; optional runtime behavior assertions remain.
- Final standard Chromium experience suite: 47 passed, six intentional paired-review evidence skips. All eight reviewed visual baselines passed in the normal comparison run without an update flag. The final browser smoke also passed against the native-disclosure artifact.
- Explicit candidate review evidence: six checks passed on the final artifact, capturing production-font compositions for six main destinations at 320/390/768/1440px plus interaction styles and requested-file gzip. Haven's requested JS/CSS summed to 111,320 gzip bytes including 44,218 bytes of deferred motion; this is not a transfer-time measurement.
- Local Firefox could not reach an app flow: its sandbox could not create a UID map on this filesystem and its software compositor could not map a framebuffer. This is an infrastructure gap, not a Firefox product pass. The PR's Ubuntu Firefox job supplies remote coverage; WebKit, named screen reader and physical devices remain outside this local pass.

The complete production-origin `npm run check` also passed in an isolated source copy with `NARI_SITE_ORIGIN=https://example.invalid`: seven sitemap URLs, three noindex/no-preload bridges and actual local production-server header/compression/cache/redirect/404 checks. The actual release command rebuilt successfully, then exited 1 on 32 existing content/rights/hosting/manual-QA blockers (zero schema errors); those records were not silently cleared.

[PR #39](https://github.com/PocketKrow/NariNuna/pull/39) owns the delivered revision and live Node 22 CI evidence. Automated scans and screenshots do not establish assistive-technology conformance, native browser zoom or physical-device approval.

## Remaining release inputs

The existing release registry retains final Nari wording/canon, artwork and third-party clearance, approved real nail photography, professional contact, immediate prelaunch Discord verification, production origin/service/account settings, real-host headers/HTTPS/cache/rollback, named screen-reader/native-zoom and final owner review. Cloud Run is the selected host; its actual project/service and canonical domain are operator inputs. The current public-profile contact path is honest about the unpublished inbox. No new contact, metrics, schedule or endorsement is fabricated.

Resources and personal stories remain nonblocking content holds. No additional page is needed to represent them. A successful local check or preview does not clear the production release registry.

## Review and rollback

Review the five principal routes and Home at phone and desktop sizes, then follow the three old bookmark URLs. Use `npm ci`, `npm run check`, `npx playwright install chromium` and `npm run verify:experience` for the automated entry points. `PLAYWRIGHT_BROWSERS_PATH` may select a writable browser cache; `NARI_BROWSER_PATH` may select an existing compatible Chromium.

Revert the focused V1 commit to return to the PR #39 composition. Source artwork is preserved. No production rollback is needed for this task because no production deployment occurred.

## Footer and CI follow-up

The hosted preview's Netlify review drawer injected a fixed 780x48px iframe over the page bottom. Hit testing showed that the center and lower portion of Nail Studio, Haven, Work, Support and Credits resolved to that iframe while the upper portion still resolved to each link. The site's existing frame policy blocks the drawer's contents. The shared layout now hides its identified deployment container, retaining the frame policy and preventing the empty overlay from intercepting clicks. Browser regressions exercise actual clicks at 20/50/80% of every footer link at 390/1440px with that injected-overlay fixture.

The first remote run passed Node 22 repository checks, all eight visual baselines, both paired captures and preview deployment, but Chromium and Firefox both found the same Haven overflow at 390px with 200% text. DejaVu Serif reproduced it locally: the fixed companion column left too little heading width. The support welcome now wraps its companion and copy according to available space. A font-variation regression covers DejaVu Serif, Liberation Serif and generic serif. Six focused checks, including both unchanged Haven baselines, passed after the correction.

The managed desktop reserves port 8080 once its browser starts. The default-port startup test explicitly skips only when that port is already occupied; the injected-port/runtime tests continue to run. The follow-up local unit run passed 105 tests with that single infrastructure skip, plus HTTP verification. Remote CI owns the free-port Node 22 result for the delivered revision.

## Nail Studio catalog review

**Record ID** `CONTENT-2026-NAIL-CATALOG` · **State** Draft for PR #39 review · **Drafted** 2026-12-11

The supplied `narinuna-nail-products.md` identifies 64 products and the exact direct US Amazon listing for each. The requester confirmed that these are unsponsored supplies Nari uses on her own nails. The review shelf presents the retained display names by collection at `/nail-studio/#learning-shelf`. It omits saved prices and product photos. No website-cleared photos were supplied. Collection icons describe the groups.

At Nari's request, a centered link above the studio painting opens the full Nail Salon collection on Amazon. The link uses the supplied profile path without sharing parameters, follows the shelf's no-referrer policy and reuses the local nail-tech Ghostie. The destination lives alongside the listings in `src/data/nailProducts.ts`.

The rendered page includes the direct destination, Amazon privacy and product safety note, and unsponsored wording. Product links use same-tab, no-referrer navigation. The shelf uses no Amazon embeds, requests, or client-side code. The older Resources URL still leads to the shelf, and the workbench still holds a place for Nari's real nail work.

Node 22 passed the 12-page build, 106 repository tests, and HTTP artifact verification. Chromium exercise opened all collections at 320, 390, 768 and 1440px, including with text enlarged to 200%, with no overflow or outside requests. The two Nail Studio baselines were refreshed after visual review. Automated Amazon listing requests returned HTTP 503, so live listing availability remains unverified.

Final public wording approval stays with Nari. Recheck product listings and any change in material relationship at release. Review website rights, credit, and privacy records before adding product photos. To remove a listing, edit its ASIN record in `src/data/nailProducts.ts` and update the catalog count assertions.
