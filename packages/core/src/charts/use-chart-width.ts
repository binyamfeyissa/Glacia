"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Measures an element's width so SVG charts can lay out in real pixels.
 *
 * Charts that draw text or fixed-width strokes need a true pixel width rather
 * than a viewBox that scales everything (scaled text distorts and strokes
 * change thickness). This returns a ref to attach and the measured width,
 * falling back to `initial` before the first measurement.
 */
export function useChartWidth(initial = 480) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(initial);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // Layout pixels, NOT getBoundingClientRect(): the rect is in visual
    // pixels, inflated by any ancestor CSS `zoom` or transform scale (the
    // docs site runs at zoom 1.1). Feeding visual px into the viewBox while
    // axis labels are positioned in layout px compressed every mark toward
    // the left of its label, worse the further right the category sat.
    // offsetWidth / contentRect are layout px, matching style offsets.
    const measure = (next?: number) => {
      const width = next ?? element.offsetWidth;
      if (width > 0) setWidth(Math.round(width));
    };

    measure();

    if (typeof ResizeObserver === "undefined") {
      const onResize = () => measure();
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }
    const observer = new ResizeObserver((entries) => {
      measure(entries[0]?.contentRect.width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return { ref, width } as const;
}
