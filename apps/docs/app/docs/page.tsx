import Link from "next/link";
import { DocsShell } from "../../components/docs-shell";
import { ComponentDemo } from "../../components/demos";
import { COMPONENTS_DATA } from "../../data/components-data";
import { ArrowRightIcon } from "../../components/icons";

/** /docs showcase, in the reference site's exact style: Introduction
 *  page with live component cards (demo, name, one plain line), at most
 *  10 shown, path onward to the full index. */
const SHOWCASE = [
  "glass", "button", "card", "segmented-control", "slider",
  "switch", "tab-bar", "badge", "avatar", "progress",
] as const;

export default function DocsShowcase() {
  const items = SHOWCASE
    .map((slug) => COMPONENTS_DATA.find((c) => c.slug === slug))
    .filter((c): c is (typeof COMPONENTS_DATA)[number] => Boolean(c));
  return (
    <DocsShell
      slug="introduction"
      title="Introduction"
      description="Glass components for React and React Native. Copy a file, get exactly what the demo shows."
      toc={[
        { id: "showcase", label: "Components" },
        { id: "all", label: "All components" },
      ]}
    >
      <p>
        Glacia is 100 web components and 47 mobile components drawn with real
        optics. Each one does a single thing the others don&apos;t. Start with
        these ten.
      </p>
      <div className="rd-showcase" id="showcase">
        {items.map((c) => (
          <Link key={c.slug} href={`/platform/web/components/${c.slug}`} className="rd-showcase-card">
            <span className="rd-showcase-stage rd-stage-grid demo-surface">
              <ComponentDemo slug={c.slug} />
            </span>
            <span className="rd-showcase-name">{c.name}</span>
            <span className="rd-showcase-desc">{c.description}</span>
          </Link>
        ))}
      </div>
      <p id="all">
        <Link href="/platform/web/components" className="rd-btn-square press">
          All 100 web components <ArrowRightIcon width={14} height={14} />
        </Link>{" "}
        <Link href="/platform/mobile/components" className="rd-btn-square press">
          All 47 mobile components <ArrowRightIcon width={14} height={14} />
        </Link>
      </p>
    </DocsShell>
  );
}
