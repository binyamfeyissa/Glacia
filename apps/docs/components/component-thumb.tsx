"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ComponentDemo } from "./demos";

// Every card shows the exact component it names — the same live demo as
// its detail page — and it is interactive in the card: clicks, toggles
// and drags work inline, navigation is the title link below the stage.
// 106 live demos at once would jank the page, so a demo mounts only
// when its card nears the viewport (and stays mounted, keeping state).
//
// Fit (2026-12-16): the demo is measured at its natural size and scaled
// to fit the stage in BOTH axes, so nothing is clipped on a phone —
// tall surfaces (Sidebar, Accordion, Data Table, Kanban…) shrink whole
// instead of being cut off, and wide ones (Tab Bar, Table) keep their
// natural width instead of wrapping into a narrow column.

/** Wide/tall surfaces lay out at a desktop-like width, then scale to fit. */
const WIDE = new Set([
  "sidebar", "table", "data-table", "calendar", "form", "kanban", "gantt",
  "command", "folder-tree", "list", "timeline", "plan", "questionnaire",
  "carousel", "menubar", "navigation-menu", "toolbar", "date-reel",
  "color-picker", "time-picker", "heatmap-chart", "candlestick-chart",
  "accordion", "collapsible", "breadcrumb", "pagination", "tab-bar",
  "navigation-tabs", "toggle", "button", "search-field", "input-group",
  "field", "combobox", "select", "radio-group", "checkbox", "item",
  "message", "attachment", "bubble", "code-block", "chart", "area-chart",
  "bar-chart", "line-chart", "pie-chart", "donut-chart", "radar-chart",
  "radial-chart", "scatter-chart", "funnel-chart", "treemap-chart",
  "sankey-chart", "gauge-chart", "waterfall-chart",
]);

export function ComponentThumb({ slug }: { slug: string; name?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [scale, setScale] = useState(0.82);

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

  useLayoutEffect(() => {
    if (!near) return;
    const stage = host.current;
    const box = inner.current;
    if (!stage || !box) return;
    const fit = () => {
      // offsetWidth/Height are the unscaled layout size.
      const w = box.offsetWidth;
      const h = box.offsetHeight;
      if (!w || !h) return;
      const availW = Math.max(40, stage.clientWidth - 24);
      const availH = Math.max(40, stage.clientHeight - 24);
      const next = Math.min(availW / w, availH / h, 1);
      setScale((was) => (Math.abs(was - next) < 0.005 ? was : next));
    };
    fit();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(fit);
    ro.observe(stage);
    ro.observe(box);
    return () => ro.disconnect();
  }, [near, slug]);

  const wide = WIDE.has(slug);
  return (
    <div ref={host} className="rd-thumb-live" data-slug={slug}>
      {near ? (
        <div
          ref={inner}
          className="rd-thumb-scale demo-surface"
          style={{
            transform: `translate(-50%, -50%) scale(${scale})`,
            width: wide ? 520 : "100%",
            maxWidth: wide ? "none" : "100%",
          }}
        >
          <ComponentDemo slug={slug} />
        </div>
      ) : (
        <div className="rd-thumb-wait" aria-hidden />
      )}
    </div>
  );
}
