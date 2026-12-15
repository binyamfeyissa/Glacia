import Link from "next/link";
import { docSections } from "../data/doc-nav";
import { PLATFORMS, platformHref, type Platform } from "../data/platforms";
import { NATIVE_COMPONENTS } from "../data/platform-components";
import { COMPONENTS_DATA } from "../data/components-data";
import { ArrowRightIcon } from "./icons";
import { FrameworkTabs } from "./framework-tabs";

export function DocsSidebar({ platform, current, activeComponent, hideFramework }: {
  platform: Platform; current: string; activeComponent?: string; hideSwitcher?: boolean; hideFramework?: boolean;
}) {
  const sections = docSections(platform);
  const entries = platform === "web" ? COMPONENTS_DATA : NATIVE_COMPONENTS;
  return (
    <nav aria-label={`${PLATFORMS[platform].label} documentation`}>
      {!hideFramework && (<>
        <h4>Framework</h4>
        <FrameworkTabs platform={platform} />
      </>)}

      <h4>Get started</h4>
      {sections.filter((s) => s.slug !== "components").map((s) => (
        <Link key={s.slug} href={platformHref(platform, s.slug)} aria-current={current === s.slug ? "page" : undefined}>{s.title}</Link>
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
  );
}
