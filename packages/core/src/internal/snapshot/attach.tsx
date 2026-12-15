// Imperative snapshot-tier attach for swept `.gl-glass` surfaces.
// Lazy-loaded only outside desktop Chrome, so the exact-tier bundle never
// pays for the WebGL engine. GlassLayer is MIT code forked from
// bilalgursen/liquid-glass (see NOTICE).

import { createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { GLASS_CSS, GlassLayer } from "./glass-layer";

const roots = new Map<HTMLElement, { root: Root; holder: HTMLElement }>();
let stylesIn = false;

function ensureStyles(): void {
  if (stylesIn || typeof document === "undefined") return;
  stylesIn = true;
  const style = document.createElement("style");
  style.dataset.glaciaSnapshot = "";
  style.textContent = GLASS_CSS;
  document.head.append(style);
}

export interface SnapshotAttachOptions {
  tint?: number;
  blur?: number;
}

/** Attach snapshot glass to a host element. Idempotent; returns a detach fn. */
export function attachSnapshotGlass(element: HTMLElement, options: SnapshotAttachOptions = {}): () => void {
  if (roots.has(element)) return () => detachSnapshotGlass(element);
  ensureStyles();
  element.setAttribute("data-glass-host", "");
  element.setAttribute("data-glacia-snapshot", "sweep");
  const holder = document.createElement("span");
  holder.setAttribute("aria-hidden", "true");
  holder.dataset.glaciaSnapshotHolder = "";
  holder.style.display = "contents";
  element.prepend(holder);
  const root = createRoot(holder);
  root.render(
    createElement(GlassLayer, {
      material: "clear",
      tint: options.tint ?? 0.1,
      blur: options.blur ?? 2,
      swell: false,
      pull: false,
    }),
  );
  roots.set(element, { root, holder });
  return () => detachSnapshotGlass(element);
}

export function detachSnapshotGlass(element: HTMLElement): void {
  const entry = roots.get(element);
  if (!entry) return;
  roots.delete(element);
  entry.root.unmount();
  entry.holder.remove();
  element.removeAttribute("data-glacia-snapshot");
  if (!element.querySelector("[data-glass-host]")) element.removeAttribute("data-glass-host");
}

export function pruneSnapshotGlass(): void {
  for (const element of [...roots.keys()]) {
    if (!element.isConnected) detachSnapshotGlass(element);
  }
}

export function hasSnapshotGlass(element: HTMLElement): boolean {
  return roots.has(element) || element.dataset.glaciaSnapshot === "component";
}
