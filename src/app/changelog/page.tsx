import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { PageHeading } from "@/components/ui";
import { releases, REPO } from "@/lib/content";
export const metadata: Metadata = {
  title: "Changelog",
  description:
    "The latest UWAS releases, improvements and fixes. Follow the project as it evolves.",
  alternates: { canonical: "/changelog/" },
};
export default function Changelog() {
  return (
    <>
      <PageHeading
        eyebrow="ALWAYS MOVING FORWARD"
        title={"A better server.\nOne release at a time."}
        description="A curated look at recent published releases. For the full history, implementation details and upgrade notes, head to the repository."
      />
      <section className="container page-content">
        <div className="release-list">
          {releases.map((r) => (
            <article className="release-entry" key={r.version}>
              <div className="release-meta">
                <strong>{r.version}</strong>
                <time>{r.date}</time>
              </div>
              <div className="release-text">
                <span className="eyebrow">{r.type}</span>
                <h2>{r.title}</h2>
                <ul>
                  {r.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <a
                  className="text-link"
                  href={`${REPO}/releases/tag/${r.version}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Read release notes
                  <ArrowUpRight size={15} />
                </a>
              </div>
            </article>
          ))}
          <a
            className="button button-secondary"
            href={`${REPO}/blob/main/CHANGELOG.md`}
          >
            View the complete changelog
            <ArrowUpRight size={16} />
          </a>
          <aside className="callout">
            This list follows published GitHub releases. Tag changes from
            v0.11.32, v0.11.35 and v0.11.41 are covered by v0.11.33, v0.11.36
            and v0.11.42 respectively. The repository has the complete tag history.
          </aside>
        </div>
      </section>
    </>
  );
}
