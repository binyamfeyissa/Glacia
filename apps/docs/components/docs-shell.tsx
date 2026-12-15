import Link from "next/link";
import type { ReactNode } from "react";
import { DocsSidebar } from "./docs-sidebar";
import { FrameworkTabs } from "./framework-tabs";
import { ArrowRightIcon, GithubIcon } from "./icons";
import { CopyPageButton } from "./copy-page-button";
import { OnThisPage } from "./on-this-page";

export const DOC_PAGES = [
  { slug: "introduction", title: "Introduction", desc: "What Glacia is, and how the glass works." },
  { slug: "installation", title: "Installation", desc: "Add Glacia to a React or Expo project." },
  { slug: "building-a-screen", title: "Building a screen", desc: "Compose a full screen from glass parts." },
  { slug: "for-ai-agents", title: "For AI agents", desc: "Machine-readable docs for coding assistants." },
  { slug: "changelog", title: "Changelog", desc: "What changed in each release." },
  { slug: "support", title: "Support", desc: "Support Glacia and keep it free." },
] as const;

export function DocsShell({ slug, title, description, toc, children }: {
  slug: string; title: string; description: string;
  toc?: { id: string; label: string }[]; children: ReactNode;
}) {
  return (
    <div className="frame">
      <div className="rd-docs">
        <aside className="rd-side">
          <h4>Framework</h4>
          <FrameworkTabs platform="web" />
          <h4>Get started</h4>
          {DOC_PAGES.map((p) => (
            <Link key={p.slug} href={`/docs/${p.slug}`} aria-current={p.slug === slug ? "page" : undefined}>{p.title}</Link>
          ))}
          <a href="/llms.txt">llms.txt</a>
          <DocsSidebar platform="web" current="" hideFramework />
        </aside>
        <article className="rd-doc-main">
          <p className="rd-eyebrow">Get started</p>
          <h1>{title}</h1>
          <p className="rd-doc-desc">{description}</p>
          <div className="rd-doc-actions">
            <CopyPageButton title={title} description={description} />
            <a className="rd-btn-square press" href="https://github.com/binyamfeyissa/glacia" target="_blank" rel="noreferrer">
              <GithubIcon width={14} height={14} /> Source <ArrowRightIcon width={13} height={13} />
            </a>
          </div>
          <div className="rd-doc-body">{children}</div>
        </article>
        <aside className="rd-rail">
          <OnThisPage items={toc} />
          <div className="rd-rail-box">
            <Link className="rd-rail-box-head" href="/docs/support">Support <ArrowRightIcon width={14} height={14} /></Link>
            <div className="rd-rail-box-body">Glacia is free and open source. Your support keeps it that way.</div>
          </div>
        </aside>
      </div>
    </div>
  );
}
