"use client";

import type { ElementType, HTMLAttributes, JSX, ReactNode } from "react";

import type { GlassDials } from "./glass-dials";
import { GlassBar } from "./tab-bar";

export interface NavigationItem {
  value: string;
  label: ReactNode;
  /** An icon drawn beside the label. */
  icon?: ReactNode;
  /** The destination. Items with an `href` render as links. */
  href?: string;
}

export interface NavigationTabsProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "defaultValue" | "onChange"> {
  items: NavigationItem[];
  /** The active item's `value`. Give `null` when nothing is active. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  /** The component used to render links, such as Next.js's `Link`. */
  link?: ElementType;
  /** Editable dials for this bar alone. Unset dials inherit. */
  dials?: Partial<GlassDials>;
}

/**
 * A floating navigation bar on reference liquid glass: a glass rail whose
 * selection is a lens that springs between items, follows a drag, and lifts
 * while held. Built for links, so it can carry an application's routes.
 */
export function NavigationTabs(props: NavigationTabsProps): JSX.Element {
  return <GlassBar kind="navigation" {...props} />;
}
