# Website validation

## Immediate upstream release dispatch

- Published `uwaserver/uwas/.github/workflows/refresh-site.yml` in commit `1d4265851867791169f30ab70006f81bda76f9a4`. It reacts to successful `Release` workflow completion (covering publication by `GITHUB_TOKEN`), stable external release publication, and manual dispatch. The fixed destination is the website's `pages.yml` on `main`.
- `actionlint` v1.7.12 passed on both source and site workflows. The website's 41 existing tests passed. This change touches workflow configuration and operator documentation, not the frontend rendering or UWAS server implementation.
- Manual source run `52975102817` selected the latest stable publication successfully, then failed at the explicit `UWAS_SITE_DEPLOY_TOKEN` credential gate. The downstream dispatch step was skipped. Immediate cross-repo operation is therefore **not yet activated or verified end-to-end**; the site-scoped Actions-write token must be added to the upstream repository's Actions secrets, then the source workflow rerun.
- Deploy-key registration was rejected by the repository's policy (`Deploy keys are disabled for this repository`). That policy was not modified; no deploy key/secret was installed and the locally generated key files were removed. The existing timer remains a fallback until the token-based event path is activated.

## Automatic release synchronization, December 31, 2026

- Replaced manual release/version/download catalogs with snapshots generated from the latest stable published GitHub release. The initial snapshot is v0.11.52 at `4038fee857c160a24f03a9f4b1497440516df702`, including 25 stable published release entries. `releases:sync` followed by `releases:check` reported unchanged data; importing the same release is idempotent.
- Added 12 behavioral tests for release extraction, fenced examples, stable/publication filtering, tagged VERSION matching, complete assets, annotated tags, pagination, immutable source/credential boundaries, dry checks, preserving prior files on network/publication races, a new-version transition across both snapshots, deployed-fingerprint comparison, and safe rendered Markdown. The full suite passed: 41 tests, zero failed/skipped.
- Clean `npm ci`, lint, TypeScript, production build and export validation passed. `npm audit` reported zero vulnerabilities after compatible transitive fixes. The export has 31 HTML files / 28 canonical public routes, matching release identities and structured versions, with local links, anchors, assets and Pages metadata valid.
- Browser checked every canonical route at 1280px and 375px, plus home/changelog/download/upgrade-guide at 320px and 768px: 64 combinations, no document overflow, no incorrect structured/banner release version and no mislabeled guide review. No browser console errors observed. Inspected desktop/mobile latest-release cards, rendered subsection headings and Markdown, home label, five release URLs/sizes, checksum URL and latest upgrade-notes link. The card’s download button opened the correct page.
- The workflow synchronizes before main/manual builds and polls every ten minutes, validates before deployment, and skips unchanged scheduled deploys by comparing the live fingerprint. `repository_dispatch` provides an optional immediate integration; this task does not install a cross-repository credential or upstream release hook. Scheduler execution and hosted deployment are separate from these local checks.

## UWAS v0.11.44 content refresh, December 1, 2026

- Target identity verified against the published tag, `VERSION` and asset metadata: `v0.11.44`, revision `ffddadc6e113481b73df38e4985b46f7afa1f730`. All 17 documentation source references exist at that revision. The catalog has 15 published-release summaries, including all 10 published releases after v0.11.31 through the target, with exactly one latest entry.
- Updated the main product surfaces and operational guides; added `/docs/upgrading/` with cumulative operator changes. Binary URLs, decimal MB sizes and `SHA256SUMS` match the five published assets. Structured data exposes `softwareVersion: v0.11.44`.
- The first build stopped at the existing Next.js 16.4.2 security check. Updated Next.js to 16.4.6, ESLint to 10.16.0 and TypeScript ESLint to 8.74.0, plus compatible transitive fixes. `npm ci` passed from the final lockfile; `npm audit` reported zero vulnerabilities. The final lint, TypeScript, 29 tests (zero failed/skipped), production build and export validation passed.
- The production export contains 31 HTML files / 28 canonical public routes. All internal links, section anchors, assets, CNAME, `.nojekyll`, robots and sitemap checks passed.
- Browser checks covered every canonical route at 375px and 1280px: 56 passing route/width combinations, no document overflow, H1 present, current structured version and pinned guide references. Visually inspected the desktop changelog and mobile upgrade guide. No browser console errors were observed. Local documentation search found the new upgrade guide and opened it with the search dialog dismissed; all five download links and the checksum link pointed to v0.11.44.
- These checks cover the website and its dependencies. UWAS server operation, PHP runtime upgrades and backup/migration execution were not run for this content task.

## UWAS v0.11.31 content refresh, October 22, 2026

- Reviewed the published v0.11.31 tag (`3f9c6e71e21ef5ad89006cb10a75e39c54b9f8e2`), tagged changelog and upgrade notes, and live release asset metadata. Added v0.11.31/v0.11.29 summaries, current download sizes, PHP/runtime upgrade guidance and cache/rate-limit behavior changes. Excluded main’s unreleased changes.
- `npm run lint`, `npm run typecheck`, `npm test` (29 passed, zero failed/skipped), `npm run build` and `npm run check:export` passed. The export contains 30 HTML pages / 27 canonical routes; internal links, section anchors, assets and crawler metadata resolve.
- Checked the production export in the browser: changelog, downloads, installation, caching, WordPress/PHP, security and Docker guides at 375px and 1280px; home and features at 1280px. All 16 route/width combinations had no document overflow. The changelog order, five versioned binary URLs, checksum URL, updated guide sections and pinned upstream reference links matched the reviewed release. No browser console errors were observed.
- These checks validate website content and rendering; they do not execute or certify the UWAS server or PHP runtimes.

## Design and interaction review, October 20, 2026

Space Grotesk became the shared UI font, while SVG/wordmark geometry and the OXOG signature were preserved. Repaired contrast, heading/name semantics, keyboard access to code, short-screen overlays, focus restoration and invalid initial theme values. Two 684-combination layout passes found no document overflow; the final all-page and open-panel axe passes reported no rule violations. The native suite now has 29 passing tests. See [Design and interaction review](DESIGN-REVIEW.md) for exact coverage, before/after findings and untested platform boundaries.

## OXOG footer reference, October 19, 2026

- Replaced the expanded studio section with the single linked card from [Mammoth Engine](https://mammothengine.com/): identical copy, four SVG paths, pink/purple colors, Manrope/Space Grotesk fonts, padding, logo sizes and responsive breakpoints. Removed the project list and extra studio/company rows.
- Matched the repeating six-second `ease-in-out` draw, 400-unit dash and 0 / 0.15 / 0.3 / 0.45-second delays. Animation runs only while the card is visible, pauses when the document is hidden, and is scoped to `prefers-reduced-motion: no-preference`. Mouse-effects preferences remain independent.
- Browser measurements in light and dark at 375, 768, 1024, 1440, 1920 and 2560px: no horizontal overflow; card children stay within its bounds. At desktop sizes the reference and local card share the 160.671875px height, 105px logo and 35px heading. Existing UWAS container alignment is retained.
- `npm test`: 26 passed. Lint, TypeScript, production build and export validation passed (30 HTML pages / 27 canonical routes). Local comparison evidence and screenshots are under ignored `.qa/oxog-mammoth-*`.

## Header mouse-effects scope, October 18, 2026

- The header button now controls only pointer/click effects. English tooltip and accessible labels are `Disable mouse effects` / `Enable mouse effects`. The existing localStorage key remains compatible with saved choices.
- `npm test`: 26 passed. New renderer coverage verifies that clearing mouse reactions preserves the scene timeline, route progression, motif drift and existing SVG nodes. Lint, TypeScript and production build passed.
- In the production-page lifecycle fixture, mouse-off removed the five background pointer listeners (pointer move/down/up counts 3 to 2, leaving React delegation; pointerleave 1 to 0), retained one pending ambient frame and the scroll/visibility listeners, and kept hero `flow` animation active. Callback counts and motif transforms continued advancing while the interaction overlay was hidden. Pointer replay and ten toggle cycles retained a fixed 507-node pool and one animation request. Enter restored one pointer listener set.
- Simulated OS reduced motion independently switched the field to `reduced`, removed pointer input and held the callback count at 307 with zero pending animation frames, even with a saved mouse preference on. This fixture mocks the JavaScript media query; it does not emulate the browser's CSS media evaluation.
- On the normal production export, mouse-off survived reload while ambient motion remained active; glow opacity and active pulse count were both zero. Desktop dark and 375px mobile light had no document overflow and retained the 44x44px target. Space enabled mouse effects on mobile. Earlier full header breakpoint measurements remain in `.qa/animation-toggle-layout.json`.
- Local evidence: `.qa/mouse-scope-lifecycle.json`, `mouse-scope-desktop-dark.jpg`, `mouse-scope-mobile-light.jpg`. Temporary fixture files are removed before export validation and publication.

## Organic orbits and chained reactions, October 18, 2026

- Added damped orbital motion and depth-dependent turning without changing text masks or foreground layer opacity. A click can relay through two shape-to-shape hops, with two branches per wave and one visit per shape per cascade. Relay pools are capped at 4 mobile / 10 desktop; each hop loses 42% of its energy and lasts 0.8s. Rapid clicks also cap spin, velocity and response brightness.
- `npm test`: 20 passed. Added coverage for smooth orbit onset, no teleporting after an abrupt cursor move, return to rest, comparable motion at 30Hz/144Hz, and two-hop propagation to a shape outside the initial click radius on desktop and mobile. Existing static reduced-motion, offscreen culling, node allocation, input and scroll tests passed.
- Production browser checks covered 375, 768, 1440 and 2560px in both themes: no overflow; combined SVG pools stayed at 301 / 507 / 571 nodes. A 100-touch replay reached the mobile four-relay limit without growing the pool. A desktop click produced visible relay arcs; card-hover samples followed changing curved positions and rotations while prose stayed readable.
- A temporary production-page fixture measured JavaScript animation callbacks: the 34-frame orbit sample had median 1.9ms / p95 5.6ms; the 73-frame click sample had median 2.2ms / p95 4.9ms. These measure callback execution, not paint time or achieved FPS. Reduced motion switched to `still`, with zero pending animation requests.
- Lint, TypeScript, production build and static export validation passed (30 HTML files / 27 canonical routes). Local browser evidence is retained in `.qa/organic-motion-checks.json` and `organic-motion-final-dark.jpg`; temporary probe files were removed before export validation and publication.

## Continuous interaction overlay, October 18, 2026

- Reproduced the occlusion: the original SVG used z-index 0 below content at 1, opaque cards hid its effects, and click waves shared the prose mask. Scrolling also cleared the entire interaction state. Two regression tests failed before the layer/force changes; their locality control passed.
- Ambient geometry and foreground interactions now use two body-level SVG siblings with one animation loop. The overlay is at z-index 2, has no prose/viewport CSS mask, uses only soft radial influence for local geometry, and has `pointer-events: none`. Content clipping and card backgrounds remain intact.
- Production export measured at 375, 768, 1024, 1440, 1920, 2560 and 3840px in both themes: 14 passing combinations, no document overflow, both SVGs cover the usable viewport. Combined node count: 285 mobile, 467 desktop, 531 wide.
- Browser replays over headings, linked cards and the feature/configuration boundary retained pointer tracking. A live native click on prose produced a foreground wave at exactly `translate(290.00 580.00)`. A scroll from 0 to 300 preserved pointer and pulse origin at `(89.20, 325.27)`. Native text selection succeeded with zero pulses.
- Desktop and mobile 100-click replays stayed at six waves with unchanged node counts. Mobile touch scrolling and nested control clicks produced zero waves. Native mobile navigation opened and reached `/docs/` with two SVG layers and no overflow. Physical touchscreen hardware was not tested.
- A temporary fixture mocked media preference and document visibility before loading the production HTML. Reduced motion held at 683 callbacks / 284,180 mutations with zero pending frames and a hidden interaction group. Hidden state held at 1,257 callbacks / 511,269 mutations with zero pending frames; resuming restored one loop.
- `npm test`: 17 passed, including layer separation, stronger local forces and scroll anchoring. Lint, TypeScript, production build and static export validation passed. Export validation: 30 HTML files / 27 canonical routes, all internal links, anchors and assets resolved. Temporary fixture files were removed before publication.
- Local evidence: `.qa/fabric-overlay-checks.json`, `fabric-overlay-heading-dark.jpg`, `fabric-overlay-card-dark.jpg`, `fabric-overlay-boundary-light.jpg`, and `fabric-overlay-final-dark.jpg`.

## Site-wide SVG background, October 18, 2026

- Replaced the hero-only Canvas layer with one SVG background in the shared root layout. Root, content, header and footer interactions retain their normal stacking and keyboard behavior.
- All 27 canonical routes checked at 375, 768, 1024, 1440, 1920, 2560 and 3840px in dark mode: 189 passing route/viewport combinations. Exactly one background SVG, zero Canvas elements, no document overflow, and correct viewport coverage. Largest observed SVG tree: 438 nodes; mobile: 245 nodes / 12 motifs.
- Home, features and configuration guide checked at the same seven widths in light mode: 21 passing combinations. Visual inspection included the hero, feature/configuration section boundary, docs and footer.
- A temporary browser fixture mocked media preference and document visibility before loading the production page. Reduced motion held at 215 animation callbacks / 53,791 SVG mutations with zero pending requests. Hidden mode held at 240 callbacks / 62,117 mutations with zero pending requests. Resuming restored one loop.
- 100 synchronous touch replays stayed at 6 active echoes and 394 SVG nodes. Touch scrolling produced zero echoes; copying succeeded without an echo. A 375px touch replay produced one echo with the compact 245-node pool. Physical touchscreen hardware was not tested.
- Features → Use cases → Documentation navigation returned to one pending animation request, one SVG and the same bounded node pool. No console errors observed during the checks.
- `npm test`: 14 passing tests. Lint, TypeScript, production build and static export validation passed on the final implementation.
- Local evidence: `.qa/site-svg-dark-checks.json`, `site-svg-light-checks.json`, `site-svg-interactions.json`, and `site-svg-*.jpg`. Temporary probe pages are removed from the production export before deployment. See [Site-wide SVG background](SITE-BACKGROUND.md) for maintenance.

## Interactive hero, October 18, 2026

Full-width request-path canvas added with bounded interactions, theme-aware palettes, compact mobile budgets and static reduced-motion rendering. See [Hero request fabric](HERO-FABRIC.md) for lifecycle, input and viewport evidence, including the scope of simulated browser checks.

`npm test` (11 passed), `npm run lint`, `npm run typecheck`, `npm run build` and `npm run check:export` passed. The final export contains 30 HTML pages / 27 canonical public routes and excludes temporary browser fixtures.

## Responsive layout, October 18, 2026

- Production static export checked on all 27 canonical routes at 375, 768, 1024, 1440, 1920 and 2560px: 162 route/viewport combinations, no document-level horizontal overflow, and consistent shared container alignment.
- Shared maximum width is 1728px. Wide feature and documentation grids use four columns; text retains a separate readable measure.
- Visual inspection at each requested width, light/dark theme checks, mobile appearance/navigation menus and catalog filtering. No browser console errors observed.
- Final catalog column adjustment rechecked at all six widths, including two filtered cards at 2560px.
- `npm run lint`, `npm run typecheck`, `npm run build` and `npm run check:export` passed on the final source changes.
- See [Responsive layout](RESPONSIVE-LAYOUT.md) for tokens, measured widths and evidence locations.

## Local production build, October 17, 2026

The website was tested using its actual static export, served by `npm run preview`, not only a development server.

### Automated checks

- `npm run build`: Next.js static generation and production compilation.
- `npm run typecheck`: TypeScript without emitting files.
- `npm run lint`: ESLint, TypeScript and React Hooks rules.
- `npm run check:export`: every exported HTML file, internal route and asset; CNAME, `.nojekyll`, titles, H1s and crawler metadata.
- `npm audit`: dependency advisory check. Check the current command output when updating dependencies; this is a dated verification record.

### Browser checks

- Desktop light and dark themes, 1440-pixel layout.
- 390×844 mobile layout and navigation, including the long-command overflow regression.
- 3840×2160 layout with constrained content width and larger typography.
- Main, configuration guide, features, downloads and brand pages measured at 320, 390, 768, 1024, 1440 and 3840 pixels: all 30 combinations had no document-level horizontal overflow.
- All 27 linked public routes checked at 390 pixels: H1 present, no document-level horizontal overflow and no visible unnamed buttons.
- Appearance menu with Light/Dark/System preview cards, arrow-key selection, Escape/outside-click/Tab dismissal, and persistence after reload.
- Theme changes synchronized across two open tabs; System selected the current operating-system palette.
- Appearance panel and radio-card touch targets fit 320, 390, 768, 1024, 1440 and 3840 pixels.
- Mobile hamburger open/close and documentation navigation.
- Local search with “cache,” successful navigation to Caching, and an unmatched-query empty state and clear action.
- Configuration tabs: WordPress content and keyboard ArrowRight transition to Reverse proxy.
- Install command copying: clipboard contents exactly matched the displayed upstream command.
- Dashboard preview switched from Domains to Applications.
- FAQ expansion.
- Security feature filter returned the two expected cards.
- Download page exposed five real published release assets.
- Unknown route rendered the custom 404 page.
- Browser console checked for errors during these flows.

Additional breakpoint, route and deployment results should be read with the final command output or deployment run. Build success does not certify the UWAS server itself.

### Evidence

Local screenshots are stored under ignored `.qa/`, including mobile light, desktop dark and 4K light examples. They are excluded from the production artifact and repository.
