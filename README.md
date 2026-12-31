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

The upstream [Refresh website after release workflow](https://github.com/uwaserver/uwas/blob/main/.github/workflows/refresh-site.yml) dispatches this repository's `pages.yml` workflow as soon as the product's `Release` workflow completes successfully, after binaries, checksums and latest-release promotion are finished. A `release: published` trigger handles stable releases published outside that workflow. It starts the normal Pages synchronization/validation/build/deploy without waiting for the scheduled check. The site goes live after the GitHub runner queue and build/deployment finish.

Activation requires an upstream Actions secret named **`UWAS_SITE_DEPLOY_TOKEN`**: a fine-grained token with resource owner `uwaserver`, access to **only `uwaserver/uwas-site`**, and repository permission **Actions: read and write**. No Contents write permission is needed. The default upstream `GITHUB_TOKEN` cannot dispatch a different repository. Deploy keys are disabled by this repository's GitHub policy; this integration does not change that policy. Configure token expiration/rotation deliberately.

The source workflow can also be run manually to test source-to-site dispatch without publishing a release. It uses a fixed target repository/workflow/ref and never checks out code or consumes artifacts from the triggering run. Drafts/prereleases, failed or fork-triggered release runs, and externally published non-latest releases are ignored. Missing credentials fail with an explicit error instead of reporting a successful refresh. The token can be added directly at [upstream Actions secrets](https://github.com/uwaserver/uwas/settings/secrets/actions/new) as `UWAS_SITE_DEPLOY_TOKEN`; do not commit it or put it in chat. After setup, run `gh workflow run refresh-site.yml --repo uwaserver/uwas --ref main` and verify the resulting site `workflow_dispatch` build/deployment. This dispatch does not create any bot commits.

The Pages workflow refreshes release data again before main-branch builds and manual runs. Its ten-minute schedule (minutes 7, 17, 27, 37, 47 and 57) is a recovery fallback, not the release trigger. Matching deployed fingerprints skip installation/build/deploy; changed data passes lint, tests, build, typecheck and export validation before replacing the live site. Scheduled recovery builds do not commit bot changes. The workflow also accepts `repository_dispatch` (`uwas-release`) and `workflow_dispatch`. Pull requests and local builds use the checked-in fallback without requiring upstream network access; run `releases:sync` locally to refresh it first. GitHub may delay runners and may disable idle public-repository schedules, so the upstream event path is independent of that timer.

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
