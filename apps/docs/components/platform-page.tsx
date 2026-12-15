import Link from "next/link";
import type { ReactNode } from "react";
import { DocsSidebar } from "./docs-sidebar";
import { PLATFORMS, type Platform } from "../data/platforms";
import { ArrowRightIcon, CopyIcon, GithubIcon } from "./icons";
import { CopyPageButton } from "./copy-page-button";

export interface PlatformPageProps {
  platform: Platform;
  current: string;
  activeComponent?: string;
  title: string;
  kicker?: string;
  description?: string;
  toc?: { id: string; label: string }[];
  sourceHref?: string;
  markdownHref?: string;
  badge?: string;
  prev?: { href: string; label: string };
  next?: { href: string; label: string };
  latest?: { badge: string; version: string; summary: string };
  children: ReactNode;
}

export function PlatformPage({ platform, current, activeComponent, title, kicker, description, toc, sourceHref, markdownHref, badge, prev, next, latest, children }: PlatformPageProps) {
  const meta = PLATFORMS[platform];
  const tocItems = toc ?? [
    { id: "installation", label: "Installation" },
    { id: "usage", label: "Usage" },
    { id: "api-reference", label: "API reference" },
    { id: "platform-notes", label: "Platform notes" },
  ];
  return (
    <div className="frame">
      <div className="rd-docs">
        <aside className="rd-side"><DocsSidebar platform={platform} current={current} activeComponent={activeComponent} /></aside>
        <article className="rd-doc-main">
          <p className="rd-eyebrow">{kicker ?? `${meta.label} · ${meta.pkg}`}</p>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16 }}>
            <h1>{title}{badge && <span className="rd-change-badge" style={{ marginLeft: 14, verticalAlign: "middle" }}>{badge}</span>}</h1>
            {(prev || next) && (
              <div className="rd-prevnext">
                {prev ? <Link href={prev.href} aria-label={`Previous: ${prev.label}`} className="rd-btn-square press">←</Link> : <span className="rd-btn-square" aria-hidden="true" style={{ opacity: .35 }}>←</span>}
                {next ? <Link href={next.href} aria-label={`Next: ${next.label}`} className="rd-btn-square press">→</Link> : <span className="rd-btn-square" aria-hidden="true" style={{ opacity: .35 }}>→</span>}
              </div>
            )}
          </div>
          {description && <p className="rd-doc-desc">{description}</p>}
          <div className="rd-doc-actions">
            <CopyPageButton title={title} description={description ?? ""} />
            {markdownHref && <a className="rd-btn-square press" href={markdownHref}>Markdown</a>}
            <a className="rd-btn-square press" href={sourceHref ?? "https://github.com/binyamfeyissa/glacia"} target="_blank" rel="noreferrer">
              <GithubIcon width={14} height={14} /> Source <ArrowRightIcon width={13} height={13} />
            </a>
          </div>
          {latest && (
            <details className="rd-latest">
              <summary><span className="rd-change-badge">{latest.badge}</span> <strong>{latest.version}</strong> <span>{latest.summary}</span></summary>
              <p>See the <Link href="/docs/changelog">changelog</Link> for the full entry.</p>
            </details>
          )}
          <div className="rd-doc-body">{children}</div>
        </article>
        <aside className="rd-rail">
          <h4>On this page</h4>
          <nav className="rd-toc" aria-label="On this page">
            {tocItems.map((item, i) => <a key={item.id} href={`#${item.id}`} data-active={i === 0}>{item.label}</a>)}
          </nav>
          <p style={{ marginTop: 22 }}><a href="#top" style={{ color: "var(--muted-foreground)", textDecoration: "none", fontSize: 14 }}>↑ Back to top</a></p>
          <div className="rd-rail-box">
            <a className="rd-rail-box-head" href="https://github.com/binyamfeyissa/glacia" target="_blank" rel="noreferrer">Star Glacia <ArrowRightIcon width={14} height={14} /></a>
            <div className="rd-rail-box-body"><strong>Built alone, night after night.</strong><br />A star helps other developers find it.</div>
          </div>
          <div className="rd-rail-box">
            <Link className="rd-rail-box-head" href="/templates">Templates <ArrowRightIcon width={14} height={14} /></Link>
            <div className="rd-rail-box-body">47 complete apps built with Glacia. 3 free.</div>
          </div>
        </aside>
      </div>
    </div>
  );
}
