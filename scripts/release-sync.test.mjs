import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createSnapshot, extractChangelog, fetchSnapshot, syncReleases } from "./sync-releases.mjs";

const revision = "a".repeat(40);
const names = ["uwas-linux-amd64", "uwas-linux-arm64", "uwas-darwin-amd64", "uwas-darwin-arm64", "uwas-windows-amd64.exe", "SHA256SUMS"];
const release = (tag = "v1.2.3", extra = {}) => ({
  id: 123, tag_name: tag, name: tag, draft: false, prerelease: false,
  published_at: "2026-12-30T12:00:00Z", updated_at: "2026-12-30T12:00:00Z",
  body: "GitHub release notes", assets: names.map(name => ({ name, size: 1024, state: "uploaded" })), ...extra,
});
const markdown = "## [Unreleased]\n\n- Future only\n\n## [1.2.3] - 2026-12-30\n\n### Fixed\n\n- Current **fix**\n\n## [1.2.2] - 2026-12-29\n\n- Previous fix\n";

function upstream({ latest = release(), listing = [latest], text = markdown, version = latest.tag_name, annotated = false, fail, final, pages } = {}) {
  const calls = [];
  let latestCalls = 0;
  const fetchImpl = async (url, options) => {
    calls.push({ url, options });
    const path = new URL(url).pathname;
    if (fail?.(url)) return { ok: false, status: 503 };
    let value;
    if (path.endsWith("/releases/latest")) value = ++latestCalls === 1 ? latest : final ?? latest;
    else if (path.includes("/git/ref/tags/")) value = { object: { type: annotated ? "tag" : "commit", sha: revision } };
    else if (path.includes("/git/tags/")) value = { object: { type: "commit", sha: revision } };
    else if (path.endsWith("/VERSION")) value = version;
    else if (path.endsWith("/CHANGELOG.md")) value = text;
    else if (path.endsWith("/releases")) value = pages ? pages[Number(new URL(url).searchParams.get("page")) - 1] : listing;
    else if (path.endsWith("/release-info.json")) value = { snapshotId: "deployed" };
    else throw new Error(`Unexpected request: ${url}`);
    return { ok: true, status: 200, json: async () => structuredClone(value), text: async () => value };
  };
  return { fetchImpl, calls };
}

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), "uwas-release-test-"));
  assert.ok(root.startsWith(join(tmpdir(), "uwas-release-test-")));
  t.after(() => rm(root, { recursive: true, force: true }));
  return root;
}

test("changelog extraction keeps subsection structure and excludes unreleased and fenced sample headings", () => {
  const entries = extractChangelog(markdown.replace("- Current **fix**", "- Current **fix**\n\n```md\n## [9.9.9]\nexample\n```"));
  assert.equal(entries.size, 2);
  assert.match(entries.get("1.2.3"), /### Fixed/);
  assert.match(entries.get("1.2.3"), /## \[9.9.9\]/);
  assert.ok(!entries.has("Unreleased"));
  assert.throws(() => extractChangelog(markdown + "\n## [1.2.3]\nDuplicate"), /Duplicate/);
});

test("snapshot includes only published stable releases, matches tags and uses release notes when a section is absent", () => {
  const data = createSnapshot(release(), [release(), release("v1.2.2"), release("v1.2.1"), release("v2.0.0-rc.1", { prerelease: true }), release("v2.0.0", { draft: true })], revision, "1.2.3\n", markdown);
  assert.equal(data.info.version, "v1.2.3");
  assert.equal(data.info.assets.length, 5);
  assert.equal(data.info.snapshotId, data.changelog.snapshotId);
  assert.deepEqual(data.changelog.releases.map(r => r.version), ["v1.2.3", "v1.2.2", "v1.2.1"]);
  assert.match(data.changelog.releases[0].markdown, /Current \*\*fix\*\*/);
  assert.equal(data.changelog.releases[2].markdown, "GitHub release notes");
  assert.equal(data.info.assets[0].bytes, 1024);
  assert.match(data.info.assets[0].url, /\/v1\.2\.3\/uwas-linux-amd64$/);
  assert.throws(() => createSnapshot(release(), [], revision, "v1.2.2", markdown), /VERSION/);
  assert.throws(() => createSnapshot(release(), [], revision, "v1.2.3", "## [Unreleased]\nfuture"), /missing/);
});

test("incomplete release uploads fail rather than advertise broken binaries", () => {
  for (const name of names) {
    const incomplete = release();
    incomplete.assets = incomplete.assets.filter(a => a.name !== name);
    assert.throws(() => createSnapshot(incomplete, [], revision, "v1.2.3", markdown), /not ready/);
  }
  const pending = release();
  pending.assets[0].state = "open";
  assert.throws(() => createSnapshot(pending, [], revision, "v1.2.3", markdown), /not ready/);
});

test("annotated tags resolve to one commit; API credentials never go to raw sources", async () => {
  const fixture = upstream({ annotated: true });
  const data = await fetchSnapshot({ ...fixture, token: "test-token" });
  assert.equal(data.info.sourceRevision, revision);
  assert.ok(fixture.calls.some(c => c.url.includes("/git/tags/")));
  for (const call of fixture.calls) {
    if (call.url.startsWith("https://api.github.com/")) assert.equal(call.options.headers.Authorization, "Bearer test-token");
    else {
      assert.equal(call.options.headers.Authorization, undefined);
      assert.ok(call.url.includes(`/${revision}/`));
      assert.ok(!call.url.includes("/main/"));
    }
  }
});

test("pagination finds stable releases beyond a full page of prereleases", async () => {
  const fixture = upstream({ pages: [Array.from({ length: 100 }, () => release("v3.0.0-rc.1", { prerelease: true })), [release("v1.2.2")]] });
  const data = await fetchSnapshot(fixture);
  assert.deepEqual(data.changelog.releases.map(r => r.version), ["v1.2.3", "v1.2.2"]);
  assert.ok(fixture.calls.some(c => c.url.endsWith("page=2")));
});

test("sync is idempotent and dry-check leaves both snapshots untouched", async (t) => {
  const root = await fixture(t);
  const first = await syncReleases({ root, ...upstream() });
  assert.equal(first.changed, true);
  const second = await syncReleases({ root, ...upstream() });
  assert.equal(second.changed, false);
  const path = join(root, "public/release-info.json");
  const before = await readFile(path, "utf8");
  const changed = await syncReleases({ root, check: true, ...upstream({ text: markdown.replace("Current", "Edited") }) });
  assert.equal(changed.changed, true);
  assert.equal(await readFile(path, "utf8"), before);
});

test("network or publication races retain both last-known-good files", async (t) => {
  const root = await fixture(t);
  await syncReleases({ root, ...upstream() });
  const paths = [join(root, "public/release-info.json"), join(root, "src/data/changelog.json")];
  const before = await Promise.all(paths.map(p => readFile(p, "utf8")));
  await assert.rejects(syncReleases({ root, ...upstream({ fail: url => url.endsWith("/CHANGELOG.md") }) }), /503/);
  await assert.rejects(syncReleases({ root, ...upstream({ final: release("v1.2.4") }) }), /changed during sync/);
  assert.deepEqual(await Promise.all(paths.map(p => readFile(p, "utf8"))), before);
});

test("a new published version updates changelog, downloads and the deployed fingerprint together", async (t) => {
  const root = await fixture(t);
  const before = await syncReleases({ root, ...upstream() });
  const next = release("v1.2.4", { published_at: "2026-12-31T12:00:00Z" });
  next.assets[0].size = 2048;
  const text = markdown.replace("## [1.2.3]", "## [1.2.4]\n\n- New release fix\n\n## [1.2.3]");
  const result = await syncReleases({ root, ...upstream({ latest: next, text, listing: [next, release()] }) });
  assert.equal(result.changed, true);
  assert.notEqual(result.snapshot.info.snapshotId, before.snapshot.info.snapshotId);
  const info = JSON.parse(await readFile(join(root, "public/release-info.json"), "utf8"));
  const notes = JSON.parse(await readFile(join(root, "src/data/changelog.json"), "utf8"));
  assert.equal(info.version, "v1.2.4");
  assert.equal(info.assets[0].bytes, 2048);
  assert.match(info.assets[0].url, /\/v1\.2\.4\//);
  assert.equal(notes.releases[0].version, info.version);
  assert.match(notes.releases[0].markdown, /New release fix/);
  assert.ok(!notes.releases[0].markdown.includes("Future only"));
  assert.equal(notes.snapshotId, info.snapshotId);
});

test("download counters do not create false publication races", async () => {
  const final = release();
  final.assets[0].download_count = 100;
  await fetchSnapshot(upstream({ final }));
});

test("scheduled comparison uses the deployed fingerprint and never sends its API token to the website", async (t) => {
  const root = await fixture(t);
  const snapshot = await syncReleases({ root, ...upstream() });
  const mock = upstream();
  const fetchImpl = (url, options) => {
    if (url.startsWith("https://uwaserver.com/")) {
      assert.equal(options.headers?.Authorization, undefined);
      return Promise.resolve({ ok: true, json: async () => ({ snapshotId: snapshot.snapshot.info.snapshotId }) });
    }
    return mock.fetchImpl(url, options);
  };
  const result = await syncReleases({ root, fetchImpl, token: "test-token", compareDeployed: true });
  assert.equal(result.deploy, false);
  const edited = await syncReleases({ root, ...upstream({ text: markdown.replace("Current", "Edited") }), compareDeployed: true });
  assert.equal(edited.deploy, true);
});
