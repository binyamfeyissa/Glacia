"use client";

// Tabs — the reference GlassTabs, taken whole (bilalgursen/liquid-glass,
// MIT, see NOTICE): a frosted track whose selection travels as a liquid
// glass lens that bends and magnifies the labels it passes. Press and hold
// and the glass opens where the press lands; drag it and release to select.
//
// Two ways in, same component underneath:
//   <Tabs defaultValue="week">
//     <TabsList aria-label="Range">
//       <TabsTrigger value="day">Day</TabsTrigger>
//       <TabsTrigger value="week">Week</TabsTrigger>
//     </TabsList>
//     <TabsContent value="week">…</TabsContent>
//   </Tabs>
//
//   <GlassTabs aria-label="Range" value={view} onValueChange={setView}
//     options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }]} />
//
// Behaviour: Radix Tabs for the compound form (one tab stop, arrow keys,
// panels); a radiogroup with a hidden radio per option for GlassTabs, so
// `name` submits with a form — the reference's own contract. The lens is
// the reference GlassLens, first child of the track, exactly as theirs.
//
// The track never scrolls: no overflow on either axis, so the lens canvas
// (which paints past the track while it travels) cannot turn the tab texts
// into a scrollable strip. Long labels shrink with an ellipsis instead.

import {
  createContext,
  forwardRef,
  useContext,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ElementRef,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Tabs as RadixTabs } from "radix-ui";
import { cx } from "./internal/cx";
import { GlassLens } from "./internal/snapshot/glass-lens";

export type TabsSize = "sm" | "md" | "lg";

const TabsValue = createContext<string | undefined>(undefined);
const TabsOrientation = createContext<"horizontal" | "vertical">("horizontal");

export const Tabs = forwardRef<
  ElementRef<typeof RadixTabs.Root>,
  ComponentPropsWithoutRef<typeof RadixTabs.Root>
>(function Tabs({ className, value, defaultValue, onValueChange, orientation = "horizontal", children, ...props }, ref) {
  const [own, setOwn] = useState<string | undefined>(defaultValue);
  const current = value ?? own;
  return (
    <RadixTabs.Root
      ref={ref}
      className={cx("gl-tabs", className)}
      value={current}
      orientation={orientation}
      onValueChange={(next) => {
        setOwn(next);
        onValueChange?.(next);
      }}
      {...props}
    >
      <TabsValue.Provider value={current}>
        <TabsOrientation.Provider value={orientation}>{children}</TabsOrientation.Provider>
      </TabsValue.Provider>
    </RadixTabs.Root>
  );
});

export interface TabsListProps extends ComponentPropsWithoutRef<typeof RadixTabs.List> {
  /** Reference sizes: sm 28px, md 32px (default), lg 40px tall items. */
  size?: TabsSize;
}

export const TabsList = forwardRef<ElementRef<typeof RadixTabs.List>, TabsListProps>(
  function TabsList({ className, size = "md", children, ...props }, ref) {
    const value = useContext(TabsValue);
    const orientation = useContext(TabsOrientation);
    return (
      <RadixTabs.List
        ref={ref}
        data-glass-host=""
        data-size={size}
        data-orientation={orientation}
        className={cx("gl-tabs-list", className)}
        {...props}
      >
        <GlassLens value={value ?? null} orientation={orientation} />
        {children}
      </RadixTabs.List>
    );
  },
);

export interface TabsTriggerProps extends ComponentPropsWithoutRef<typeof RadixTabs.Trigger> {
  /** Icon shown before the label, inside the lens. */
  icon?: ReactNode;
}

export const TabsTrigger = forwardRef<ElementRef<typeof RadixTabs.Trigger>, TabsTriggerProps>(
  function TabsTrigger({ className, icon, children, value, ...props }, ref) {
    const current = useContext(TabsValue);
    const selected = current === value;
    return (
      <RadixTabs.Trigger ref={ref} value={value} className={cx("gl-tabs-trigger", className)} {...props}>
        {selected && <span aria-hidden data-glass-highlight="" className="gl-tabs-highlight" />}
        {icon != null && <span className="gl-tabs-icon">{icon}</span>}
        {children != null && <span className="gl-tabs-label">{children}</span>}
      </RadixTabs.Trigger>
    );
  },
);

export const TabsContent = forwardRef<
  ElementRef<typeof RadixTabs.Content>,
  ComponentPropsWithoutRef<typeof RadixTabs.Content>
>(function TabsContent({ className, ...props }, ref) {
  return <RadixTabs.Content ref={ref} className={cx("gl-tabs-content", className)} {...props} />;
});

export type GlassTabOption<T extends string> = {
  value: T;
  label: ReactNode;
  icon?: ReactNode;
  "aria-label"?: string;
  disabled?: boolean;
};

export interface GlassTabsProps<T extends string> {
  options: readonly GlassTabOption<T>[];
  value: T | null;
  onValueChange: (value: T) => void;
  "aria-label": string;
  /** Side by side (default) or stacked. */
  orientation?: "horizontal" | "vertical";
  /** Submits the selected value under this name with the form around it. */
  name?: string;
  size?: TabsSize;
  className?: string;
}

/**
 * The reference GlassTabs with its own API: options in, value out, no
 * panels. Radiogroup pattern — one tab stop, arrow keys move the
 * selection, a hidden radio per option so `name` submits with a form.
 */
export function GlassTabs<T extends string>({
  options,
  value,
  onValueChange,
  orientation = "horizontal",
  name,
  size = "md",
  className,
  ...aria
}: GlassTabsProps<T>) {
  const listRef = useRef<HTMLDivElement>(null);
  const enabled = options.filter((o) => !o.disabled);
  const selectedIndex = options.findIndex((o) => o.value === value);

  const select = (option: GlassTabOption<T>, focus = false) => {
    if (option.disabled) return;
    onValueChange(option.value);
    if (focus) {
      [...(listRef.current?.querySelectorAll<HTMLElement>("[data-value]") ?? [])]
        .find((el) => el.dataset.value === option.value)
        ?.focus();
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const vertical = orientation === "vertical";
    const nextKey = vertical ? "ArrowDown" : "ArrowRight";
    const prevKey = vertical ? "ArrowUp" : "ArrowLeft";
    if (![nextKey, prevKey, "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    if (!enabled.length) return;
    const current = Math.max(0, enabled.findIndex((o) => o.value === value));
    const index =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? enabled.length - 1
          : (current + (event.key === nextKey ? 1 : -1) + enabled.length) % enabled.length;
    select(enabled[index]!, true);
  };

  return (
    <div
      ref={listRef}
      role="radiogroup"
      aria-label={aria["aria-label"]}
      aria-orientation={orientation}
      data-glass-host=""
      data-size={size}
      data-orientation={orientation}
      className={cx("gl-tabs-list", className)}
      onKeyDown={onKeyDown}
    >
      <GlassLens value={value} orientation={orientation} />
      {options.map((option, index) => {
        const selected = option.value === value;
        const tabbable = selected || (selectedIndex === -1 && index === options.findIndex((o) => !o.disabled));
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={option["aria-label"]}
            data-value={option.value}
            data-state={selected ? "active" : "inactive"}
            disabled={option.disabled}
            tabIndex={tabbable ? 0 : -1}
            className="gl-tabs-trigger"
            onClick={() => select(option)}
          >
            {selected && <span aria-hidden data-glass-highlight="" className="gl-tabs-highlight" />}
            {option.icon != null && <span className="gl-tabs-icon">{option.icon}</span>}
            {option.label !== undefined && option.label !== null && option.label !== "" && (
              <span className="gl-tabs-label">{option.label}</span>
            )}
            {name && (
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={selected}
                disabled={option.disabled}
                readOnly
                tabIndex={-1}
                aria-hidden
                className="gl-tabs-radio"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
