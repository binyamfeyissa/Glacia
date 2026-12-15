"use client";

import { useEffect, useRef, useState } from "react";
import { ComponentDemo } from "./demos";

// Every card shows the exact component it names — the same live demo as
// its detail page — and it is interactive in the card: clicks, toggles
// and drags work inline, navigation is the title link below the stage.
// 106 live demos at once would jank the page, so a demo mounts only
// when its card nears the viewport (and stays mounted, keeping state).

/** Demos that are tall/wide surfaces get scaled down more to fit the stage. */
const SMALL = new Set([
  "sidebar", "table", "data-table", "calendar", "form", "kanban", "gantt",
  "command", "folder-tree", "list", "timeline", "plan", "questionnaire",
  "carousel", "menubar", "navigation-menu", "toolbar", "date-reel",
  "color-picker", "time-picker", "heatmap-chart", "candlestick-chart",
]);

export function ComponentThumb({ slug }: { slug: string; name?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "480px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const scale = SMALL.has(slug) ? 0.6 : 0.82;
  return (
    <div ref={host} className="rd-thumb-live" data-slug={slug}>
      {near ? (
        <div
          className={`rd-thumb-scale demo-surface${scale < 0.82 ? " rd-thumb-scale-small" : ""}`}
          style={{ transform: `scale(${scale})` }}
        >
          <ComponentDemo slug={slug} />
        </div>
      ) : (
        <div className="rd-thumb-wait" aria-hidden />
      )}
    </div>
  );
}
