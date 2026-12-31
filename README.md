# UWAS website

The UWAS product website, built with Next.js 16.4.6, React 19.3.1, TypeScript and Motion 14.3.0. It exports ordinary HTML/CSS/JS for GitHub Pages and the custom domain `uwaserver.com`.

## Develop

Requires Node.js 24 and npm. Fonts are bundled locally.

```sh
npm ci
npm run dev
```

For the actual static production output:

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run check:export
npm run preview
```

The static preview runs at `http://127.0.0.1:4317`. This deliberately avoids port 3000, which may belong to another local project. Stop it with Ctrl+C.

## What is included

- Site-wide interactive SVG background with geometric motifs, depth, local pointer reactions and bounded request echoes; animated SVG hero diagram, interactive stack comparison, configuration examples and illustrative dashboard explorer.
- Features with category filtering, use cases, architecture, downloads, changelog, licensing, enterprise contact, brand assets and privacy pages.
- Documentation overview and 17 guides, including release upgrade guidance, with navigation, code copying, section anchors and adjacent-guide links.
- Local documentation search (Ctrl/Cmd+K), including an empty state, keyboard focus and native modal behavior.
- Light, dark and system themes; saved theme preference; system-change handling.
- Mobile navigation and layouts tested from 320 pixels through 3840×2160.
- Reduced-motion support, keyboard-operated tabs, skip link and labelled icon controls.
- Four downloadable, font-independent vector logo variants, SVG favicon, Apple touch icon and a 1200×630 social image.
- Page metadata, canonical URLs, Open Graph, structured data, sitemap, robots.txt, CNAME and `.nojekyll`.
- GitHub Actions checks, static build, export validation and deployment.

The dashboard and MCP examples are explicitly illustrative. They never connect to a user's server or present sample metrics as production measurements. The website has no backend, account system or analytics SDK.

## Content maintenance

Release information is generated from `uwaserver/uwas`, rather than edited in page components:

- `public/release-info.json` contains the latest stable version, publication date, resolved commit, five binary URLs and byte sizes, checksum URL and a snapshot fingerprint. It is also served publicly so scheduled runs can compare against the deployed site.
- `src/data/changelog.json` contains the latest 25 published stable releases, with entries extracted from `CHANGELOG.md` at that same commit. A historical entry without a matching section uses its GitHub release notes. Drafts, prereleases, tag-only versions and `Unreleased` are excluded.
- `src/lib/release-info.ts` provides the shared release data to the banner, home, downloads, footer and structured metadata. Changelog Markdown is rendered on the server, with raw HTML and remote images disabled and unsafe URLs filtered.

Refresh or verify the checked-in fallback locally:

```sh
npm run releases:sync
npm run releases:check
```

The sync script needs only Node, not installed npm dependencies. It supports lightweight and annotated tags, resolves one immutable source commit, checks the tagged `VERSION`, and requires all five published binaries plus `SHA256SUMS`. Failed validation/network requests leave the previous snapshots intact. `releases:check` never writes and exits nonzero when the fallback is stale. An optional `GITHUB_TOKEN` or `GH_TOKEN` increases GitHub API limits; credentials are sent only to `api.github.com`.

The Pages workflow refreshes release data before main-branch builds and manual runs. Its GitHub Actions schedule checks every ten minutes (minutes 7, 17, 27, 37, 47 and 57); unchanged deployed fingerprints skip installation, build and deployment. Changed release data passes lint, tests, production build, typecheck and export checks before replacing the live site. Scheduled builds use the fresh data in their artifact without committing bot changes. Pull requests use the checked-in fallback and need no upstream network access. Local `npm run build` is also deterministic and uses the fallback; run `releases:sync` first to refresh it.

For immediate upstream integration, the workflow also accepts `repository_dispatch` with event type `uwas-release`, or `workflow_dispatch`. An upstream publisher can dispatch after all assets are uploaded. Cross-repository dispatch needs a credential authorized for the site repository; the upstream repository's default `GITHUB_TOKEN` alone does not grant that access. The ten-minute check works without that extra setup. GitHub may delay schedules under load and disables scheduled workflows in public repositories after 60 days without repository activity; keep Actions enabled or use an upstream dispatch integration for an event-driven path.

Editorial guides remain in `src/lib/content.ts`, with their own `DOCS_VERSION`, `SOURCE_REVISION` and `REVIEW_DATE`. Their current reviewed snapshot is **UWAS v0.11.44**, revision `ffddadc6e113481b73df38e4985b46f7afa1f730`. A release sync does not pretend those guides have been reviewed for a new version. Each guide links to the latest upstream upgrade notes as well as its reviewed source. Read `docs/SOURCE-REVIEW.md` for editorial decisions. This is a product/content review, not server security certification.

## Branding

Downloadable files live in `public/brand/`. The logo text is vector paths, not a font reference. The inline logo component lives in `src/components/brand.tsx`. Its converging arrows and U shape follow the supplied brand references.

To regenerate the vector downloads, favicon, Apple icon and social image:

```sh
node scripts/generate-assets.mjs
```

This uses the Sharp dependency supplied by Next.js. Generated files are checked in, so deployment does not need to regenerate them.

## GitHub Pages

The repository is intended to be `uwaserver/uwas-site`. In **Settings → Pages**, use **GitHub Actions** as the publishing source. The workflow builds `out/` and deploys it; pull requests build and validate without deploying. Production is served at the custom domain root, so no `/uwas-site` base path is configured.

`public/CNAME` contains `uwaserver.com`. The custom domain must also be assigned in Pages settings; an artifact's CNAME file alone does not move an existing domain assignment.

The domain was previously assigned to `uwaserver/uwas`. When migrating, build the new site first, remove the old repository's domain assignment, assign it to this repository, and deploy the new artifact. Review the old `Deploy Docs` workflow so future server releases do not attempt to publish the retired product website. No DNS change is required when the domain's existing GitHub Pages A records remain valid. Enable **Enforce HTTPS** after GitHub reports its certificate ready.

For a future rollback, restore the custom-domain assignment to the previous repository and redeploy its existing docs workflow. The server repository and its history are independent of this website repository.

## Validation

`check:export` walks every exported HTML file, verifies that local links and static assets exist, checks H1/title presence and confirms CNAME, `.nojekyll` and crawler metadata. It supplements TypeScript, ESLint and a real Next production build. Browser interaction and visual checks are recorded in `docs/VALIDATION.md`.

Local `.reference/` upstream sources and `.qa/` screenshots are ignored and never published.

The shared background's animation budgets and lifecycle are documented in `docs/SITE-BACKGROUND.md`. `npm test` runs its deterministic simulation/SVG rendering checks with Node's built-in test runner.
