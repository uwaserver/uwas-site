import { createHash } from "node:crypto";
import { readFile, mkdir, writeFile, rename, rm, appendFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const REPOSITORY = "uwaserver/uwas";
const API = `https://api.github.com/repos/${REPOSITORY}`;
const REPO = `https://github.com/${REPOSITORY}`;
const STABLE = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const PLATFORMS = [
  ["Linux", "x86-64", "uwas-linux-amd64"],
  ["Linux", "ARM64", "uwas-linux-arm64"],
  ["macOS", "Intel", "uwas-darwin-amd64"],
  ["macOS", "Apple Silicon", "uwas-darwin-arm64"],
  ["Windows", "x86-64", "uwas-windows-amd64.exe"],
];

function versionOf(tag) {
  if (!STABLE.test(tag)) throw new Error(`Not a stable release tag: ${tag}`);
  return tag.replace(/^v/, "");
}

function stable(release) {
  return !release.draft && !release.prerelease && STABLE.test(release.tag_name);
}

export function extractChangelog(markdown) {
  const sections = new Map();
  // Only release headings at level two; ### Fixed/Added stay in the entry.
  const headings = [];
  let offset = 0;
  let fence = null;
  for (const line of markdown.split(/(?<=\n)/)) {
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)/.exec(line.trimEnd());
    if (marker) {
      if (!fence) fence = marker[1];
      else if (marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = null;
    } else if (!fence) {
      const heading = /^## \[([^\]\r\n]+)\][^\r\n]*$/.exec(line.trimEnd());
      if (heading) headings.push({ 0: heading[0], 1: heading[1], index: offset });
    }
    offset += line.length;
  }
  for (let i = 0; i < headings.length; i++) {
    const tag = headings[i][1];
    if (!STABLE.test(tag)) continue;
    const version = versionOf(tag);
    if (sections.has(version)) throw new Error(`Duplicate changelog version: ${version}`);
    sections.set(version, markdown.slice(
      headings[i].index + headings[i][0].length,
      headings[i + 1]?.index ?? markdown.length,
    ).trim());
  }
  return sections;
}

function validDate(value) {
  if (typeof value !== "string" || !Number.isFinite(Date.parse(value))) {
    throw new Error("Release has no valid publication date");
  }
  return value;
}

export function createSnapshot(latest, releases, revision, versionFile, markdown) {
  if (!stable(latest)) throw new Error("Latest release must be published and stable");
  if (!/^[a-f\d]{40}$/.test(revision)) throw new Error("Invalid release commit");
  if (versionOf(versionFile.trim()) !== versionOf(latest.tag_name)) {
    throw new Error("Tagged VERSION does not match the published release");
  }
  const sections = extractChangelog(markdown);
  const currentNotes = sections.get(versionOf(latest.tag_name));
  if (!currentNotes) throw new Error("Latest release is missing from tagged CHANGELOG.md");
  const assets = latest.assets ?? [];
  const download = (name) => {
    const matches = assets.filter((a) => a.name === name && a.state === "uploaded");
    if (matches.length !== 1 || !Number.isSafeInteger(matches[0].size) || matches[0].size <= 0) {
      throw new Error(`Published release is not ready: missing/invalid ${name}`);
    }
    return { name, bytes: matches[0].size, url: `${REPO}/releases/download/${latest.tag_name}/${name}` };
  };
  const unique = new Map();
  for (const release of [latest, ...releases]) {
    if (stable(release) && !unique.has(versionOf(release.tag_name))) {
      unique.set(versionOf(release.tag_name), release);
    }
  }
  const history = [...unique.values()]
    .sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at) || b.tag_name.localeCompare(a.tag_name, "en"))
    .filter((r) => r.tag_name !== latest.tag_name);
  const entries = [latest, ...history].slice(0, 25).map((release) => ({
    version: release.tag_name,
    name: release.name?.trim() || `UWAS ${release.tag_name}`,
    publishedAt: validDate(release.published_at),
    url: `${REPO}/releases/tag/${release.tag_name}`,
    markdown: sections.get(versionOf(release.tag_name)) || release.body?.trim() || "Release details are available on GitHub.",
  }));
  const info = {
    repository: REPOSITORY,
    version: latest.tag_name,
    publishedAt: validDate(latest.published_at),
    releaseUrl: `${REPO}/releases/tag/${latest.tag_name}`,
    sourceRevision: revision,
    changelogUrl: `${REPO}/blob/${revision}/CHANGELOG.md`,
    upgradeUrl: `${REPO}/blob/${revision}/UPGRADING.md`,
    assets: PLATFORMS.map(([platform, arch, name]) => ({ platform, arch, ...download(name) })),
    checksums: download("SHA256SUMS"),
  };
  const changelog = { version: info.version, sourceRevision: revision, releases: entries };
  const snapshotId = createHash("sha256").update(JSON.stringify({ info, changelog })).digest("hex");
  return { info: { ...info, snapshotId }, changelog: { ...changelog, snapshotId } };
}

export async function fetchSnapshot({ fetchImpl = fetch, token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN } = {}) {
  async function get(url, json = true) {
    const headers = { "User-Agent": "uwas-site-release-sync", Accept: "application/vnd.github+json" };
    // Never send the API credential to raw files or the public website.
    if (token && new URL(url).origin === "https://api.github.com") headers.Authorization = `Bearer ${token}`;
    const response = await fetchImpl(url, { headers, signal: AbortSignal.timeout(20000), redirect: "error" });
    if (!response.ok) throw new Error(`Upstream request failed (${response.status}): ${new URL(url).pathname}`);
    return json ? response.json() : response.text();
  }
  const latest = await get(`${API}/releases/latest`);
  if (!stable(latest)) throw new Error("GitHub latest is not a stable release");
  const ref = await get(`${API}/git/ref/tags/${encodeURIComponent(latest.tag_name)}`);
  let object = ref.object;
  for (let depth = 0; object?.type === "tag" && depth < 5; depth++) {
    if (!/^[a-f\d]{40}$/.test(object.sha)) throw new Error("Invalid annotated tag");
    object = (await get(`${API}/git/tags/${object.sha}`)).object;
  }
  if (object?.type !== "commit" || !/^[a-f\d]{40}$/.test(object.sha)) throw new Error("Tag did not resolve to a commit");
  const revision = object.sha;
  const raw = `https://raw.githubusercontent.com/${REPOSITORY}/${revision}`;
  const [version, markdown] = await Promise.all([get(`${raw}/VERSION`, false), get(`${raw}/CHANGELOG.md`, false)]);
  const releases = [];
  for (let page = 1; page <= 10; page++) {
    const batch = await get(`${API}/releases?per_page=100&page=${page}`);
    if (!Array.isArray(batch)) throw new Error("Invalid releases response");
    releases.push(...batch);
    if (batch.length < 100) break;
    if (page === 10) throw new Error("Release pagination exceeded its limit");
  }
  // Avoid publishing a mixed snapshot if latest changed or was edited mid-sync.
  const again = await get(`${API}/releases/latest`);
  const identity = (release) => JSON.stringify({
    id: release.id, tag: release.tag_name, draft: release.draft, prerelease: release.prerelease,
    published: release.published_at, updated: release.updated_at, name: release.name, body: release.body,
    assets: release.assets?.map(({ name, size, state, updated_at, digest }) => ({ name, size, state, updated_at, digest })).sort((a, b) => a.name.localeCompare(b.name, "en")),
  });
  if (identity(again) !== identity(latest)) throw new Error("Latest release changed during sync; retry");
  return createSnapshot(latest, releases, revision, version, markdown);
}

export async function syncReleases({ root, fetchImpl = fetch, token, check = false, compareDeployed = false } = {}) {
  const snapshot = await fetchSnapshot({ fetchImpl, token });
  const outputs = [
    [resolve(root, "public/release-info.json"), snapshot.info],
    [resolve(root, "src/data/changelog.json"), snapshot.changelog],
  ];
  const serialized = outputs.map(([path, value]) => [path, `${JSON.stringify(value, null, 2)}\n`]);
  let changed = false;
  for (const [path, value] of serialized) {
    const previous = await readFile(path, "utf8").catch((error) => { if (error.code === "ENOENT") return ""; throw error; });
    if (previous !== value) changed = true;
  }
  let deploy = changed;
  if (compareDeployed) {
    // Compare to deployed data rather than the checked-in fallback, so a schedule
    // does not rebuild the same new release on every poll until the next commit.
    try {
      const response = await fetchImpl(`https://uwaserver.com/release-info.json?t=${Date.now()}`, {
        signal: AbortSignal.timeout(15000), cache: "no-store", redirect: "error",
      });
      const deployed = response.ok ? await response.json() : null;
      deploy = deployed?.snapshotId !== snapshot.info.snapshotId;
    } catch {
      deploy = true; // Rebuild if the deployed snapshot cannot be confirmed.
    }
  }
  if (!check && changed) {
    // Resolve and validate everything before touching either fallback file.
    const staged = [];
    try {
      for (const [path, value] of serialized) {
        await mkdir(dirname(path), { recursive: true });
        const temporary = `${path}.${process.pid}.tmp`;
        staged.push([temporary, path]);
        await writeFile(temporary, value);
      }
      for (const [temporary, path] of staged) await rename(temporary, path);
    } finally {
      await Promise.all(staged.map(([temporary]) => rm(temporary, { force: true })));
    }
  }
  return { version: snapshot.info.version, changed, deploy, snapshot };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
    const check = process.argv.includes("--check");
    const result = await syncReleases({ root, check, compareDeployed: process.argv.includes("--compare-deployed") });
    const state = result.changed ? (check ? "release data is stale" : "release data updated") : "release data unchanged";
    console.log(`${result.version}: ${state}; deploy=${result.deploy}`);
    if (process.argv.includes("--github-output")) {
      if (!process.env.GITHUB_OUTPUT) throw new Error("GITHUB_OUTPUT is required");
      await appendFile(process.env.GITHUB_OUTPUT, `changed=${result.changed}\ndeploy=${result.deploy}\nversion=${result.version}\n`);
    }
    if (check && result.changed) process.exitCode = 1;
  } catch (error) {
    console.error(`Release sync failed: ${error.message}`);
    process.exitCode = 1;
  }
}
