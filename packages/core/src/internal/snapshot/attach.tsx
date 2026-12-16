// Imperative reference-engine attach for swept `.gl-glass` surfaces.
// GlassLayer is MIT code forked from bilalgursen/liquid-glass (see NOTICE).
// It is lazy-loaded by the sweep, so importing Glacia does not download the
// WebGL engine until the first glass surface needs it — in every browser.

import { createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { GLASS_CSS, GlassLayer, type GlassMaterial, type GlassOptics } from "./glass-layer";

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
  material?: GlassMaterial;
  tint?: number;
  blur?: number;
  live?: boolean;
  swell?: boolean;
  pull?: boolean;
  optics?: GlassOptics;
}

function render(root: Root, element: HTMLElement, options: SnapshotAttachOptions): void {
  root.render(
    createElement(GlassLayer, {
      // The canvas lives in a `display: contents` holder, so the layer must
      // be told its real host or it measures the holder (0×0) and never
      // draws — flat frost, no bending. This is the fix the Glass primitive
      // proved on iPhone, applied to every swept surface.
      host: element,
      material: options.material ?? "clear",
      tint: options.tint ?? 0.1,
      blur: options.blur ?? 1,
      live: options.live ?? false,
      swell: options.swell ?? false,
      pull: options.pull ?? false,
      optics: options.optics,
    }),
  );
}

/** Attach reference glass to a host element. Re-attaching updates its optics. */
export function attachSnapshotGlass(
  element: HTMLElement,
  options: SnapshotAttachOptions = {},
): () => void {
  const existing = roots.get(element);
  if (existing) {
    render(existing.root, element, options);
    return () => detachSnapshotGlass(element);
  }
  ensureStyles();
  element.setAttribute("data-glass-host", "");
  element.setAttribute("data-glacia-snapshot", "sweep");
  const holder = document.createElement("span");
  holder.setAttribute("aria-hidden", "true");
  holder.dataset.glaciaSnapshotHolder = "";
  holder.style.display = "contents";
  element.prepend(holder);
  const root = createRoot(holder);
  roots.set(element, { root, holder });
  render(root, element, options);
  return () => detachSnapshotGlass(element);
}

export function detachSnapshotGlass(element: HTMLElement): void {
  const entry = roots.get(element);
  if (!entry) return;
  roots.delete(element);
  entry.root.unmount();
  entry.holder.remove();
  element.removeAttribute("data-glacia-snapshot");
  element.removeAttribute("data-glass-ready");
  element.removeAttribute("data-glass-tone");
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
