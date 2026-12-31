import data from "../../public/release-info.json" with { type: "json" };

export const latestRelease = data;
export const downloadAssets = data.assets;
export const releaseDate = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
}).format(new Date(data.publishedAt));

export function formatBytes(bytes: number) {
  return `${(bytes / 1_000_000).toFixed(1)} MB`;
}
