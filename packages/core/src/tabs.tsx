"use client";

// Tabs — the reference GlassTabs look (bilalgursen/liquid-glass, MIT, see
// NOTICE): a frosted track whose selection slides as a liquid glass lens
// that bends and magnifies the labels it passes. Behaviour is Radix Tabs
// (one tab stop, arrow keys, panels), so the compound API is unchanged:
// Tabs / TabsList / TabsTrigger / TabsContent, value/defaultValue/
// onValueChange, orientation, activationMode all as before.

import {
  createContext,
  forwardRef,
  useContext,
  useState,
  type ComponentPropsWithoutRef,
  type ElementRef,
  type ReactNode,
} from "react";
import { Tabs as RadixTabs } from "radix-ui";
import { cx } from "./internal/cx";
import { GlassLens } from "./internal/snapshot/glass-lens";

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
      <TabsValue.Provider value={current}><TabsOrientation.Provider value={orientation}>{children}</TabsOrientation.Provider></TabsValue.Provider>
    </RadixTabs.Root>
  );
});

export const TabsList = forwardRef<
  ElementRef<typeof RadixTabs.List>,
  ComponentPropsWithoutRef<typeof RadixTabs.List>
>(function TabsList({ className, children, ...props }, ref) {
  const value = useContext(TabsValue);
  const orientation = useContext(TabsOrientation);
  return (
    <RadixTabs.List
      ref={ref}
      data-glass-host=""
      className={cx("gl-tabs-list", className)}
      {...props}
    >
      <GlassLens value={value ?? null} orientation={orientation} />
      {children}
    </RadixTabs.List>
  );
});

export interface TabsTriggerProps extends ComponentPropsWithoutRef<typeof RadixTabs.Trigger> {
  /** Icon shown before the label, inside the lens. */
  icon?: ReactNode;
}

export const TabsTrigger = forwardRef<
  ElementRef<typeof RadixTabs.Trigger>,
  TabsTriggerProps
>(function TabsTrigger({ className, icon, children, value, ...props }, ref) {
  const current = useContext(TabsValue);
  const selected = current === value;
  return (
    <RadixTabs.Trigger
      ref={ref}
      value={value}
      className={cx("gl-tabs-trigger", className)}
      {...props}
    >
      {selected && <span aria-hidden data-glass-highlight="" className="gl-tabs-highlight" />}
      {icon != null && <span className="gl-tabs-icon">{icon}</span>}
      {children != null && <span className="gl-tabs-label">{children}</span>}
    </RadixTabs.Trigger>
  );
});

export const TabsContent = forwardRef<
  ElementRef<typeof RadixTabs.Content>,
  ComponentPropsWithoutRef<typeof RadixTabs.Content>
>(function TabsContent({ className, ...props }, ref) {
  return (
    <RadixTabs.Content
      ref={ref}
      className={cx("gl-tabs-content", className)}
      {...props}
    />
  );
});
