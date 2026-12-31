import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { PageHeading } from "@/components/ui";
import { ReleaseMarkdown } from "@/components/release-markdown";
import { REPO } from "@/lib/content";
import { latestRelease, releaseDate } from "@/lib/release-info";
import changelog from "@/data/changelog.json";
export const metadata: Metadata = {
  title: "Changelog",
  description:
    "Published UWAS releases and changelog entries synchronized from the upstream repository.",
  alternates: { canonical: "/changelog/" },
};
export default function Changelog() {
  return (
    <>
      <PageHeading
        eyebrow="FROM THE UWAS REPOSITORY"
        title={"A better server.\nOne release at a time."}
        description="Release notes from the repository’s tagged CHANGELOG.md, matched to published stable GitHub releases."
      />
      <section className="container page-content">
        <aside className="latest-release-card" aria-label="Latest stable release">
          <div>
            <span className="eyebrow">LATEST STABLE RELEASE</span>
            <strong>{latestRelease.version}</strong>
            <time dateTime={latestRelease.publishedAt}>{releaseDate}</time>
          </div>
          <Link className="button button-primary" href="/download/">
            Download {latestRelease.version}
            <ArrowUpRight size={16} />
          </Link>
        </aside>
        <div className="release-list">
          {changelog.releases.map((r) => (
            <article
              className="release-entry"
              key={r.version}
              id={`release-${r.version}`}
            >
              <div className="release-meta">
                <strong>{r.version}</strong>
                <time dateTime={r.publishedAt}>
                  {new Intl.DateTimeFormat("en-US", {
                    dateStyle: "long",
                    timeZone: "UTC",
                  }).format(new Date(r.publishedAt))}
                </time>
              </div>
              <div className="release-text">
                <span className="eyebrow">
                  {r.version === latestRelease.version ? "Latest stable release" : "Published release"}
                </span>
                <h2>{r.name === r.version ? `UWAS ${r.version}` : r.name}</h2>
                <ReleaseMarkdown
                  markdown={r.markdown}
                  baseUrl={`${REPO}/blob/${latestRelease.sourceRevision}/`}
                />
                <a
                  className="text-link"
                  href={r.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  View GitHub release
                  <ArrowUpRight size={15} />
                </a>
              </div>
            </article>
          ))}
          <a
            className="button button-secondary"
            href={latestRelease.changelogUrl}
          >
            View the complete changelog
            <ArrowUpRight size={16} />
          </a>
          <aside className="callout">
            The latest 25 stable published releases are shown. Drafts, prereleases
            and tag-only versions are excluded. Entries without a matching
            changelog section use their GitHub release notes.
          </aside>
        </div>
      </section>
    </>
  );
}
