import Link from "next/link";

import { DOC_GROUPS, docSections } from "../data/doc-nav";
import { PLATFORMS, platformHref, type Platform } from "../data/platforms";
import { PlatformSwitcher } from "./platform-switcher";
import { NATIVE_COMPONENTS } from "../data/platform-components";
import { COMPONENTS_DATA } from "../data/components-data";

// The category order used by both platforms' component lists, filtered at
// render time to the categories a platform actually has. This list MUST cover
// every category either catalogue uses: the sidebar only renders categories
// named here, so a category missing from this list silently drops its
// components — that is how the 16 "Charts" web components went missing from
// the /web sidebar, and how the native list once rendered no links at all.
// Any category a catalogue uses that is not listed here is still appended
// below (in catalogue order) by the fallback in DocsSidebar, so a new
// category can never silently vanish again.
const CATEGORY_ORDER = [
  "Buttons & Actions",
  "Text & Forms",
  "Showing Things",
  "Navigation & Layout",
  "Popups & Menus",
  "Chat & AI",
  "Charts",
] as const;

export function DocsSidebar({
  platform,
  current,
  activeComponent,
  hideSwitcher = false,
}: {
  platform: Platform;
  current: string;
  /** Slug of the component page being viewed, so its sub-link is marked active. */
  activeComponent?: string;
  /**
   * Hide the built-in PlatformSwitcher. The desktop docs frame renders the
   * switcher in the pinned sidebar head instead, so the nav list can scroll
   * on its own. Default off, so the mobile drawer keeps its switcher.
   */
  hideSwitcher?: boolean;
}) {
  const sections = docSections(platform);

  // Components are listed inline under the "Components" section so a reader can
  // reach any component in one click, grouped by category.
  const entries =
    platform === "web"
      ? COMPONENTS_DATA.map((c) => ({ slug: c.slug, name: c.name, category: c.category }))
      : NATIVE_COMPONENTS.map((c) => ({ slug: c.slug, name: c.name, category: c.category }));
  const categories = [
    ...CATEGORY_ORDER.filter((category) => entries.some((e) => e.category === category)),
    // Fallback: any category a catalogue uses that CATEGORY_ORDER does not
    // name yet still lists, in catalogue order — a new category must never
    // silently drop its components from the sidebar.
    ...[...new Set(entries.map((e) => e.category))].filter(
      (category) => !(CATEGORY_ORDER as readonly string[]).includes(category),
    ),
  ];

  return (
    <nav className="docs-side-nav" aria-label={`${PLATFORMS[platform].label} documentation`}>
      {!hideSwitcher && (
        <div style={{ marginBottom: 16 }}>
          <PlatformSwitcher />
        </div>
      )}
      {DOC_GROUPS.map((group) => {
        const items = sections.filter((s) => s.group === group.id);
        if (items.length === 0) return null;
        return (
          <div className="docs-nav-group" key={group.id}>
            <h3>{group.title}</h3>
            {items.map((section) => (
              <div key={section.slug}>
                <Link
                  href={platformHref(platform, section.slug)}
                  className="docs-nav-link"
                  aria-current={current === section.slug ? "page" : undefined}
                >
                  {section.title}
                </Link>
                {section.slug === "components" && (
                  <div className="docs-nav-sub">
                    {categories.map((category) => {
                      const inCategory = entries.filter((e) => e.category === category);
                      if (inCategory.length === 0) return null;
                      return (
                        <div key={category} className="docs-nav-sub-group">
                          <span className="docs-nav-sub-title">{category}</span>
                          {inCategory.map((entry) => (
                            <Link
                              key={entry.slug}
                              href={platformHref(platform, "components", entry.slug)}
                              className="docs-nav-link docs-nav-link-sub"
                              aria-current={entry.slug === activeComponent ? "page" : undefined}
                            >
                              {entry.name}
                            </Link>
                          ))}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        );
      })}
    </nav>
  );
}
