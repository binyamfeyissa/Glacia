import Link from "next/link";
import { docSections } from "../data/doc-nav";
import { PLATFORMS, platformHref, type Platform } from "../data/platforms";
import { NATIVE_COMPONENTS } from "../data/platform-components";
import { COMPONENTS_DATA } from "../data/components-data";
import { ArrowRightIcon, CodeIcon, PhoneIcon } from "./icons";

export function DocsSidebar({ platform, current, activeComponent }: {
  platform: Platform; current: string; activeComponent?: string; hideSwitcher?: boolean;
}) {
  const sections = docSections(platform);
  const entries = platform === "web" ? COMPONENTS_DATA : NATIVE_COMPONENTS;
  return (
    <nav aria-label={`${PLATFORMS[platform].label} documentation`}>
      <h4>Framework</h4>
      <Link href="/platform/web/components" aria-current={platform === "web" ? "page" : undefined}>
        <span className="rd-side-fw"><CodeIcon width={17} height={17} /> React</span>
        {platform !== "web" && <span className="rd-soon">Web</span>}
      </Link>
      <Link href="/platform/mobile/components" aria-current={platform === "mobile" ? "page" : undefined}>
        <span className="rd-side-fw"><PhoneIcon width={17} height={17} /> React Native</span>
        {platform !== "mobile" && <span className="rd-soon">Mobile</span>}
      </Link>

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
