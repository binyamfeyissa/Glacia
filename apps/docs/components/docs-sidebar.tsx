import Link from "next/link";
import { PLATFORMS, platformHref, type Platform } from "../data/platforms";
import { NATIVE_COMPONENTS } from "../data/platform-components";
import { COMPONENTS_DATA } from "../data/components-data";
import { ArrowRightIcon } from "./icons";
import { FrameworkTabs } from "./framework-tabs";
import { RdSidebarScroll } from "./docs-sidebar-state";

/**
 * The one Get started list (user ruling 2026-12-15: merge the two lists,
 * at most 4 items). Changelog/Support stay in the Docs dropdown and footer,
 * llms.txt in the Docs dropdown; Charts/Hooks/Theming/etc. stay reachable
 * from the platform landing page and search. Pages are not deleted.
 */
export function getStartedItems(platform: Platform) {
  return [
    { slug: "introduction", title: "Introduction", href: "/docs/introduction" },
    { slug: "installation", title: "Installation", href: platformHref(platform, "installation") },
    { slug: "building-a-screen", title: "Building a screen", href: "/docs/building-a-screen" },
    { slug: "for-ai-agents", title: "For AI agents", href: "/docs/for-ai-agents" },
  ];
}

export function DocsSidebar({ platform, current, activeComponent, hideFramework }: {
  platform: Platform; current: string; activeComponent?: string; hideSwitcher?: boolean; hideFramework?: boolean;
}) {
  const entries = platform === "web" ? COMPONENTS_DATA : NATIVE_COMPONENTS;
  return (
    <RdSidebarScroll storageKey={platform}>
    <nav className="rd-side-nav" aria-label={`${PLATFORMS[platform].label} documentation`}>
      {!hideFramework && (<>
        <h4>Framework</h4>
        <FrameworkTabs platform={platform} />
      </>)}

      <h4>Get started</h4>
      {getStartedItems(platform).map((s) => (
        <Link key={s.slug} href={s.href} aria-current={current === s.slug ? "page" : undefined}>{s.title}</Link>
      ))}

      <h4>Components</h4>
      <Link href={platformHref(platform, "components")} aria-current={current === "components" && !activeComponent ? "page" : undefined}>
        All {entries.length} components
      </Link>
      {entries.map((c) => (
        <Link key={c.slug} href={platformHref(platform, "components", c.slug)} aria-current={c.slug === activeComponent ? "page" : undefined}>
          {c.name}
        </Link>
      ))}

      <Link href="/templates" className="rd-whatsnew">
        <span className="dot" /> What&apos;s new <span>v0.7.0 <ArrowRightIcon width={13} height={13} /></span>
      </Link>
    </nav>
    </RdSidebarScroll>
  );
}
