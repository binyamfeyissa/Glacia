"use client";

// The four editable glass dials. Their defaults are the reference look:
// Bend 0.45, Dispersion 0.40, Frost 1px, Rim 0.13. A provider scopes them
// to a subtree; setGlassDials changes the page; CSS variables do the same
// without React. Every reference-engine surface reads the variables that
// apply to its host, so one change reaches swept `.gl-glass`, copied
// components, canvas controls and selection lenses alike.

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

export interface GlassDials {
  /** How far the rim bends the backdrop. Default 0.45. */
  bend: number;
  /** How far colours split at the rim. Default 0.40. */
  dispersion: number;
  /** Frost blur in px. Default 1. Component frost scales from its own base. */
  frost: number;
  /** Light caught on the rim. Default 0.13. */
  rim: number;
}

export const GLASS_DIAL_DEFAULTS: Readonly<GlassDials> = Object.freeze({
  bend: 0.45,
  dispersion: 0.4,
  frost: 1,
  rim: 0.13,
});

export const GLASS_DIALS_EVENT = "glacia:glass-update";

const Context = createContext<Partial<GlassDials> | null>(null);

const finite = (value: unknown, fallback: number) =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;

export function normalizeGlassDials(dials: Partial<GlassDials> = {}): GlassDials {
  return {
    bend: Math.max(0, finite(dials.bend, GLASS_DIAL_DEFAULTS.bend)),
    dispersion: Math.max(0, finite(dials.dispersion, GLASS_DIAL_DEFAULTS.dispersion)),
    frost: Math.max(0, finite(dials.frost, GLASS_DIAL_DEFAULTS.frost)),
    rim: Math.max(0, finite(dials.rim, GLASS_DIAL_DEFAULTS.rim)),
  };
}

/** CSS variables for a partial set of dials; unset dials inherit. */
export function glassDialStyle(dials?: Partial<GlassDials>): CSSProperties {
  if (!dials) return {};
  const style: Record<string, string> = {};
  if (dials.bend !== undefined) style["--gl-glass-bend"] = String(Math.max(0, dials.bend));
  if (dials.dispersion !== undefined)
    style["--gl-glass-dispersion"] = String(Math.max(0, dials.dispersion));
  if (dials.frost !== undefined) {
    const frost = Math.max(0, dials.frost);
    style["--gl-glass-frost"] = String(frost);
    style["--gl-blur"] = `${frost}px`;
  }
  if (dials.rim !== undefined) style["--gl-rim-shine"] = String(Math.max(0, dials.rim));
  return style as CSSProperties;
}

function readRootDials(): GlassDials {
  if (typeof document === "undefined") return { ...GLASS_DIAL_DEFAULTS };
  const style = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: number) => {
    const value = Number.parseFloat(style.getPropertyValue(name));
    return Number.isFinite(value) ? value : fallback;
  };
  return normalizeGlassDials({
    bend: read("--gl-glass-bend", GLASS_DIAL_DEFAULTS.bend),
    dispersion: read("--gl-glass-dispersion", GLASS_DIAL_DEFAULTS.dispersion),
    frost: read("--gl-glass-frost", GLASS_DIAL_DEFAULTS.frost),
    rim: read("--gl-rim-shine", GLASS_DIAL_DEFAULTS.rim),
  });
}

/** Change the page-wide dials. Unset dials keep their current values. */
export function setGlassDials(dials: Partial<GlassDials>): GlassDials {
  const next = normalizeGlassDials({ ...readRootDials(), ...dials });
  if (typeof document !== "undefined") {
    const root = document.documentElement;
    root.style.setProperty("--gl-glass-bend", String(next.bend));
    root.style.setProperty("--gl-glass-dispersion", String(next.dispersion));
    root.style.setProperty("--gl-glass-frost", String(next.frost));
    root.style.setProperty("--gl-blur", `${next.frost}px`);
    root.style.setProperty("--gl-rim-shine", String(next.rim));
    window.dispatchEvent(new CustomEvent<GlassDials>(GLASS_DIALS_EVENT, { detail: next }));
  }
  return next;
}

export interface GlassProviderProps {
  /** Dials for everything inside. Unset dials inherit the page values. */
  dials?: Partial<GlassDials>;
  children?: ReactNode;
}

/**
 * Scopes editable glass dials to a subtree without adding layout: the
 * wrapper is `display: contents`, and the dials travel as CSS variables.
 */
export function GlassProvider({ dials, children }: GlassProviderProps) {
  const parent = useContext(Context);
  const value = useMemo<Partial<GlassDials>>(
    () => ({ ...(parent ?? {}), ...(dials ?? {}) }),
    [parent, dials],
  );
  const key = JSON.stringify(value);
  useEffect(() => {
    if (typeof window !== "undefined")
      window.dispatchEvent(new Event(GLASS_DIALS_EVENT));
  }, [key]);
  return (
    <Context.Provider value={value}>
      <div data-glacia-glass-provider="" style={{ display: "contents", ...glassDialStyle(value) }}>
        {children}
      </div>
    </Context.Provider>
  );
}

/** The dials that apply here: provider values over page values over defaults. */
export function useGlassDials(own?: Partial<GlassDials>): GlassDials {
  const scoped = useContext(Context);
  const [page, setPage] = useState<GlassDials>(() => ({ ...GLASS_DIAL_DEFAULTS }));
  useEffect(() => {
    const read = () => setPage(readRootDials());
    read();
    window.addEventListener(GLASS_DIALS_EVENT, read);
    return () => window.removeEventListener(GLASS_DIALS_EVENT, read);
  }, []);
  return normalizeGlassDials({ ...page, ...(scoped ?? {}), ...(own ?? {}) });
}
