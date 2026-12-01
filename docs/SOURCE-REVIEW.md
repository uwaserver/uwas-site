# Product and content source review

Initial product review on October 17, 2026; release content refreshed on December 1, 2026 against:

- Live site: https://uwaserver.com/
- Upstream repository: https://github.com/uwaserver/uwas
- Reviewed release revision: `ffddadc6e113481b73df38e4985b46f7afa1f730` (`v0.11.44`)
- VERSION and target published release: `v0.11.44`, December 1, 2026
- Supplied product overview and logo JPEG references

## December 1 release refresh

- Checked `VERSION`, `README.md`, `CHANGELOG.md`, `UPGRADING.md`, `go.mod`, `uwas.example.yaml`, `docker-compose.yml`, `docker/php.Dockerfile` and PHP CLI help at the v0.11.44 tag. Checked the release assets and published-release inventory through GitHub’s API. Content is scoped to the tag rather than main’s future changes.
- Updated version metadata, source links, home/features/use cases/architecture, installation and the operational guides. Added a discoverable upgrade guide covering the changes since v0.11.31. The site now has 17 guides. Structured data includes the reviewed software version. Source-build and Compose examples check out the target tag; source builds require Go 1.26.11.
- Added summaries for every published release after v0.11.31 through v0.11.44: v0.11.33, v0.11.34, v0.11.36, v0.11.37, v0.11.38, v0.11.39, v0.11.40, v0.11.42, v0.11.43 and v0.11.44. The v0.11.32/v0.11.35/v0.11.41 tag changes are described under the releases that include them. Historical release dates follow the tagged changelog.
- Publication evidence takes precedence over contradictory prose: the current upstream v0.11.33 note says v0.11.31 never published, but GitHub’s API still lists a published v0.11.31 release and its assets. The site retains its historical entry and does not repeat that contradictory claim.
- Release asset sizes are 19,337,378 bytes (Linux amd64), 17,957,026 (Linux arm64), 19,712,352 (macOS amd64), 18,400,146 (macOS arm64) and 19,736,576 (Windows amd64). Display sizes are decimal MB rounded to one decimal place. All five binaries and `SHA256SUMS` are published assets.
- PHP guidance now covers update/uninstall, distribution package sources and backport detection, PHP-CGI/wp-cli identity, and the inability to enforce per-domain resource limits on a shared system FPM pool. Updating UWAS is not presented as updating external PHP runtimes.
- Operational guidance covers backup completeness and intervals, PostgreSQL Docker backup limitations, SSH migration database/account conflicts, app deploy concurrency and health checks, config/environment/reload semantics, validated webhook headers, credential gates, trusted proxies, file/SFTP boundaries and terminal drain behavior.
- This is a source-grounded website content refresh. Upstream claims about passing server audits, security scores or performance are not presented as checks executed for this website task.
- The existing Next.js 16.4.2 build stopped on its security upgrade check. Updated the website to Next.js 16.4.6, ESLint 10.16.0 and TypeScript ESLint 8.74.0, with refreshed compatible transitive dependencies (including cross-spawn), to address the dependency advisories found during validation. These are website dependencies, separate from the UWAS v0.11.44 release dependencies summarized above.

## October 22 release refresh

- Checked the published [v0.11.31 release](https://github.com/uwaserver/uwas/releases/tag/v0.11.31), its tag revision, `VERSION`, `CHANGELOG.md`, `UPGRADING.md`, `README.md` and `go.mod` at that tag. The release summaries cover v0.11.31 and v0.11.29; changes under main’s `Unreleased` section are excluded.
- Updated the shared version and reviewed revision, published-release summaries, documentation reference links and download sizes. GitHub’s release API reports 18,735,266 bytes for Linux amd64, 17,432,738 for Linux arm64, 19,104,592 for macOS amd64, 17,849,810 for macOS arm64 and 19,104,768 for Windows amd64. Display sizes use decimal MB rounded to one decimal place; all five binaries and `SHA256SUMS` are published assets.
- Added the PHP 8.2+ support floor and the v0.11.31 upgrade requirement to update host PHP separately or rebuild PHP/WordPress images. Recorded the patched PHP versions from the tagged upgrade notes without claiming that replacing UWAS patches external runtimes.
- Updated caching and auto-block guidance for the v0.11.29 behavior changes, and source-build requirements from the v0.11.31 `go.mod` (`go 1.26.10`).
- v0.11.30 was tagged without published binaries and is superseded by v0.11.31. Earlier unpublished-tag notes remain in the changelog.

## Sources inspected

- `README.md`: product scope, workflows, runtimes, install and update commands, requirements, administration, migration and container usage.
- `LICENSE`: dual AGPL-3.0 and commercial licensing, official licensing contact.
- `CHANGELOG.md` and GitHub Releases API: published releases versus tags that failed to publish binaries, recent fixes, asset names and byte sizes.
- `ARCHITECTURE.md`: listeners, request lifecycle, cache layers, handlers and separate workload processes.
- `uwas.example.yaml`: actual field names, per-domain includes, ACME, cache, HTTP/3, private management listeners, rate limits and auto-block configuration.
- `docs/BRANDING.md` and supplied logo: product identity, typography, primary blue and converging-path concept.
- Existing `docs/site/` metadata and product components: current content, comparison and performance claims, layout and information gaps.
- `cmd/uwas/main.go` and `internal/cli/config.go`: command registration and validation flags.
- `internal/admin/routes.go`: actual management endpoint registrations.
- `internal/mcp/server.go`: structured management tool interface and representative operations.
- `docker-compose.yml`, `docker/uwas.yaml`, Docker README sections: required secrets, private admin mapping and persistence.
- Existing Pages settings, domain DNS A records and `docs.yml` workflow: deployment migration requirements.

## Corrections and editorial decisions

1. **License:** supplied artwork says Apache 2.0. The current authoritative LICENSE defines AGPL-3.0 and a commercial option. The new site uses the current license.
2. **External processes:** the single Go binary contains server functionality and management interfaces. PHP-FPM, native application runtimes, databases and Docker remain separate when needed. The site says so explicitly.
3. **Performance claims:** “300× faster,” p99 overhead, startup time and numerical security scores are not republished as independently verified measurements. No invented benchmark chart, testimonials, customers or star counts were added.
4. **Changing counts:** existing website and README disagree on some route counts and binary sizes. The new site avoids an exact route count, labels downloads with actual release sizes and uses the documented 42 dashboard pages.
5. **Published releases:** the website follows the GitHub Releases inventory, retaining v0.11.31 because its release and assets are present. Tag-only v0.11.32/v0.11.35/v0.11.41 changes are summarized under v0.11.33/v0.11.36/v0.11.42. Earlier v0.11.30/v0.11.27/v0.11.24 notes remain part of the upstream history.
6. **Docker networking:** the upstream Compose file publishes TCP 443, but HTTP/3 requires an explicit UDP mapping too. The Docker guide explains this.
7. **Management access:** examples keep administration and MCP on loopback and describe SSH forwarding. No real credential is shipped.
8. **Product illustrations:** dashboard data and the MCP conversation are marked as illustrative. They are not a live demo or an AI execution endpoint.

## Website architecture

Next.js App Router uses static export and trailing-slash directories. Route-specific pages and documentation are rendered ahead of time. Small client components provide interaction; server features, cookies and dynamic API routes are unnecessary for this site. Fonts and brand assets are served from the same origin.

Framework versions were verified from the npm registry and the current Next.js static-export documentation. GitHub Actions versions were verified against official action release tags and pinned by commit SHA.

The review does not claim to have executed, benchmarked, security-audited or certified every UWAS server subsystem. It grounds the public site's content in the current sources.
