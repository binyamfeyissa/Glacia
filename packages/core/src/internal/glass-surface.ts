import { useEffect, type RefObject } from "react";

import { onceHydrated } from "./hydration";
import { glassSurfaceOptions, type GlassSurface } from "./auto-glass";

export type { GlassSurface };

export interface UseGlassOptions {
  /** Which physical surface this element is. */
  surface?: GlassSurface;
  /** Set to false to leave the element as flat frosted glass. */
  enabled?: boolean;
}

/**
 * Gives any element the reference liquid-glass engine — the same snapshot +
 * WebGL glass every Glacia component uses, in every browser. The element
 * does not need the `.gl-glass` class; the hook attaches the engine itself
 * and detaches it on unmount. Editable dials apply through the usual CSS
 * variables / GlassProvider.
 */
export function useGlass(ref: RefObject<HTMLElement | null>, options: UseGlassOptions = {}): void {
  const { surface = "panel", enabled = true } = options;

  useEffect(() => {
    const element = ref.current;
    if (!element || !enabled) return;
    let detach: (() => void) | null = null;
    let cancelled = false;
    onceHydrated(() => {
      if (cancelled) return;
      element.dataset.surface = surface;
      element.setAttribute("data-glass-host", "");
      void import("./snapshot/attach").then((m) => {
        if (cancelled || !element.isConnected) return;
        detach = m.attachSnapshotGlass(element, glassSurfaceOptions(surface));
      });
    });
    return () => {
      cancelled = true;
      detach?.();
    };
  }, [ref, surface, enabled]);
}
