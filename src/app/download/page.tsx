import type { Metadata } from "next";
import { ArrowUpRight, Download, ShieldCheck } from "lucide-react";
import { PageHeading, CodeBlock } from "@/components/ui";
import { INSTALL, REPO, VERSION } from "@/lib/content";
import {
  latestRelease,
  downloadAssets,
  formatBytes,
  releaseDate,
} from "@/lib/release-info";
export const metadata: Metadata = {
  title: "Download",
  description:
    "Download verified UWAS release assets for Linux, macOS and Windows, or install with one command.",
  alternates: { canonical: "/download/" },
};
export default function DownloadPage() {
  return (
    <>
      <PageHeading
        eyebrow={`LATEST STABLE / ${VERSION}`}
        title={"Small download.\nA complete foundation."}
        description={`Published ${releaseDate}. Choose your platform or use the upstream installer on Linux and macOS. Versions, binary links and sizes are synchronized from GitHub Releases.`}
      />
      <section className="container page-content">
        <div className="download-intro">
          <CodeBlock code={INSTALL} title="Linux / macOS installer" />
          <p>
            Prefer to inspect first?{" "}
            <a className="text-link" href={`${REPO}/blob/main/install.sh`}>
              Read the installation script
              <ArrowUpRight size={14} />
            </a>
          </p>
        </div>
        <div className="download-grid">
          {downloadAssets.map(({ platform, arch, name, bytes, url }) => (
            <a
              className="download-card"
              key={name}
              href={url}
            >
              <span className="eyebrow">{platform}</span>
              <h2>{arch}</h2>
              <span className="download-file">{name}</span>
              <div>
                <span>
                  {VERSION} · {formatBytes(bytes)}
                </span>
                <Download size={18} />
              </div>
            </a>
          ))}
        </div>
        <aside className="callout">
          <ShieldCheck size={18} /> Verify the downloaded file against the
          release’s{" "}
          <a
            className="text-link"
            href={latestRelease.checksums.url}
          >
            SHA256SUMS
            <ArrowUpRight size={13} />
          </a>
          . Windows binaries are available; Linux systemd and hosting
          integrations are platform-specific.
        </aside>
        <p>
          <a className="text-link" href={latestRelease.upgradeUrl}>
            Upgrade notes for {VERSION}<ArrowUpRight size={14} />
          </a>
        </p>
        <a className="button button-secondary" href={`${REPO}/releases`}>
          All releases and assets
          <ArrowUpRight size={16} />
        </a>
      </section>
    </>
  );
}
