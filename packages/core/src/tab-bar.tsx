"use client";

// TabBar — a row of tabs on reference liquid glass: the host body is a
// GlassLayer and the selection is the reference GlassLens, which springs
// between tabs, follows a drag, and lifts into clear glass while held.
// Tabs with an `href` are links, and the bar is then navigation.

import {
  createElement,
  useRef,
  type ElementType,
  type HTMLAttributes,
  type JSX,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";

import { glassDialStyle, type GlassDials } from "./glass-dials";
import { useControllable } from "./internal/controllable";
import { cx } from "./internal/cx";
import { GlassLayer } from "./internal/snapshot/glass-layer";
import { GlassLens } from "./internal/snapshot/glass-lens";

export interface TabBarItem {
  value: string;
  label: ReactNode;
  /** An icon drawn above the label, as in an iOS tab bar. */
  icon?: ReactNode;
  /** Renders the tab as a link. Clicking it navigates; the bar still tracks selection. */
  href?: string;
}

export interface TabBarProps extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  items: TabBarItem[];
  /** The selected tab's `value`, or `null` for none. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  /** The component used for tabs with an `href`, such as Next.js's `Link`. */
  link?: ElementType;
  /** Editable dials for this bar alone. Unset dials inherit. */
  dials?: Partial<GlassDials>;
}

export interface GlassBarProps extends TabBarProps {
  /** `tab-bar`: icon over label. `navigation`: icon beside label. */
  kind: "tab-bar" | "navigation";
}

export function GlassBar({
  kind,
  items,
  value: valueProp,
  defaultValue = null,
  onValueChange,
  link,
  dials,
  className,
  style,
  onKeyDown,
  ...props
}: GlassBarProps): JSX.Element {
  const [value, setValue] = useControllable<string | null>(valueProp, defaultValue, (next) => {
    if (next !== null) onValueChange?.(next);
  });
  const host = useRef<HTMLDivElement>(null);
  const navigation = items.some((item) => item.href);
  const hasIcons = items.some((item) => item.icon != null);

  const move = (dir: 1 | -1 | "home" | "end") => {
    if (!items.length) return;
    const at = items.findIndex((item) => item.value === value);
    const next =
      dir === "home"
        ? items[0]
        : dir === "end"
          ? items[items.length - 1]
          : items[(at + dir + items.length) % items.length];
    if (!next) return;
    setValue(next.value);
    host.current
      ?.querySelectorAll<HTMLElement>("[data-value]")
      .forEach((el) => {
        if (el.dataset.value === next.value) el.focus();
      });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.key === "ArrowRight") { event.preventDefault(); move(1); }
    else if (event.key === "ArrowLeft") { event.preventDefault(); move(-1); }
    else if (event.key === "Home") { event.preventDefault(); move("home"); }
    else if (event.key === "End") { event.preventDefault(); move("end"); }
  };

  const choose = (item: TabBarItem) => (event: MouseEvent) => {
    // Modified clicks belong to the browser (new tab, download…).
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
      return;
    setValue(item.value);
  };

  return (
    <div
      ref={host}
      role={navigation ? "navigation" : "tablist"}
      data-glass-host=""
      data-glacia-snapshot="component"
      data-icons={hasIcons ? "" : undefined}
      className={cx("gl-tab-bar", kind === "navigation" && "gl-navigation-tabs", className)}
      style={{ ...glassDialStyle(dials), ...style }}
      onKeyDown={handleKeyDown}
      suppressHydrationWarning
      {...props}
    >
      <GlassLayer live blur={2} tint={0.12} swell={false} pull={false} optics={{ borderAlpha: 0, outlineAlpha: 0, bevel: 0.5, bendDepth: 0.5, rim: 0.7, rimWidth: 0.7, fresnel: 0.6, inner: 0.5 }} />
      <GlassLens value={value} orientation="horizontal" />
      {items.map((item) => {
        const selected = item.value === value;
        const content = (
          <>
            {selected && <span aria-hidden data-glass-highlight="" className="gl-tab-highlight" />}
            {item.icon != null && (
              <span aria-hidden className="gl-tab-icon">{item.icon}</span>
            )}
            <span className="gl-tab-label">{item.label}</span>
          </>
        );
        const shared = {
          className: "gl-tab",
          "data-value": item.value,
          "data-glass-option": "",
          "data-selected": selected ? "" : undefined,
          tabIndex: selected || (value === null && item === items[0]) ? 0 : -1,
          onClick: choose(item),
        };
        if (item.href) {
          return createElement(
            link ?? "a",
            {
              key: item.value,
              href: item.href,
              "aria-current": selected ? "page" : undefined,
              ...shared,
            },
            content,
          );
        }
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={selected}
            {...shared}
          >
            {content}
          </button>
        );
      })}
    </div>
  );
}

/**
 * A row of tabs on glass, as iOS 26's tab bar: the selection springs between
 * them, follows a drag, and lifts into a lens while held. Tabs with an `href`
 * are links, and the bar is then navigation.
 */
export function TabBar(props: TabBarProps): JSX.Element {
  return <GlassBar kind="tab-bar" {...props} />;
}
