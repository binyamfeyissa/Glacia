"use client";

// SegmentedControl — the Glacia website bottom-navigation bar as a library
// control (user ruling 2026-12-15): a transparent glass pill with ~8%
// frosting, stacked icon-over-label items, a liquid lens that slides to
// the selection, and in dark mode exactly a 1px border in the glass rim
// colour (light mode: no outline). Radiogroup behaviour: one tab stop,
// arrow keys move the selection, Home/End jump.
//
//   <SegmentedControl aria-label="View" value={view} onValueChange={setView}
//     items={[{ value: "home", label: "Home", icon: <HomeIcon /> }, …]} />
//
// Engine routing: desktop Chrome keeps Glacia's exact `.gl-glass` lens;
// every other browser gets the snapshot GlassLayer (tint 0.08, blur 2).
// The sliding lens bends the labels it passes in both tiers.

import {
  Suspense,
  forwardRef,
  lazy,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { useControllable } from "./internal/controllable";
import { cx } from "./internal/cx";
import { useSnapshotTier } from "./internal/engine-routing";
import { GlassLens } from "./internal/snapshot/glass-lens";

export interface SegmentedControlItem {
  value: string;
  label: ReactNode;
  /** Shown above the label, bottom-nav style. */
  icon?: ReactNode;
  "aria-label"?: string;
  disabled?: boolean;
}

export interface SegmentedControlProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  items: SegmentedControlItem[];
  /** The selected segment's `value`, or `null` for none. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  /** Side by side (default) or stacked. */
  orientation?: "horizontal" | "vertical";
  size?: "sm" | "md" | "lg";
  /** Hide labels, icons only (labels stay as aria-labels). */
  iconsOnly?: boolean;
}

const SnapshotGlassLayer = lazy(async () => {
  const { GlassLayer } = await import("./internal/snapshot/glass-layer");
  return { default: GlassLayer };
});

export const SegmentedControl = forwardRef<HTMLDivElement, SegmentedControlProps>(
  function SegmentedControl(
    {
      items,
      value: valueProp,
      defaultValue = null,
      onValueChange,
      orientation = "horizontal",
      size = "md",
      iconsOnly = false,
      className,
      onKeyDown,
      ...props
    },
    ref,
  ) {
    const snapshot = useSnapshotTier();
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    const [value, setValue] = useControllable<string | null>(
      valueProp,
      defaultValue,
      (next) => {
        if (next !== null) onValueChange?.(next);
      },
    );
    const host = useRef<HTMLDivElement>(null);
    const vertical = orientation === "vertical";

    const move = (dir: 1 | -1 | "home" | "end") => {
      const enabled = items.filter((item) => !item.disabled);
      if (!enabled.length) return;
      const at = enabled.findIndex((item) => item.value === value);
      const next =
        dir === "home"
          ? enabled[0]
          : dir === "end"
            ? enabled[enabled.length - 1]
            : enabled[(at + dir + enabled.length) % enabled.length] ?? enabled[0];
      if (!next) return;
      setValue(next.value);
      host.current
        ?.querySelectorAll<HTMLElement>("[data-value]")
        .forEach((el) => { if (el.dataset.value === next.value) el.focus(); });
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      const forward = vertical ? "ArrowDown" : "ArrowRight";
      const back = vertical ? "ArrowUp" : "ArrowLeft";
      if (event.key === forward) { event.preventDefault(); move(1); }
      else if (event.key === back) { event.preventDefault(); move(-1); }
      else if (event.key === "Home") { event.preventDefault(); move("home"); }
      else if (event.key === "End") { event.preventDefault(); move("end"); }
    };

    return (
      <div
        ref={(node) => {
          host.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) (ref as { current: HTMLDivElement | null }).current = node;
        }}
        role="radiogroup"
        aria-orientation={orientation}
        data-glass-host=""
        data-orientation={orientation}
        data-size={size === "md" ? undefined : size}
        data-icons-only={iconsOnly || undefined}
        {...(snapshot ? { "data-glacia-snapshot": "component" } : null)}
        className={cx(!snapshot && "gl-glass", "gl-segmented", className)}
        onKeyDown={handleKeyDown}
        suppressHydrationWarning
        {...props}
      >
        {snapshot && mounted ? (
          <Suspense fallback={null}>
            <SnapshotGlassLayer
              live
              blur={2}
              tint={0.08}
              swell={false}
              pull={false}
              optics={{ borderAlpha: 0, outlineAlpha: 0 }}
            />
          </Suspense>
        ) : null}
        <GlassLens value={value} orientation={orientation} />
        {items.map((item) => {
          const selected = item.value === value;
          const labelText = typeof item.label === "string" ? item.label : undefined;
          return (
            <button
              key={item.value}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={item["aria-label"] ?? (iconsOnly ? labelText : undefined)}
              data-value={item.value}
              disabled={item.disabled}
              tabIndex={selected || (value === null && item === items.find((i) => !i.disabled)) ? 0 : -1}
              className="gl-segmented-item"
              onClick={() => setValue(item.value)}
            >
              {selected && <span aria-hidden data-glass-highlight="" className="gl-segmented-highlight" />}
              {item.icon != null && <span className="gl-segmented-icon">{item.icon}</span>}
              {!iconsOnly && item.label != null && <span className="gl-segmented-label">{item.label}</span>}
            </button>
          );
        })}
      </div>
    );
  },
);
