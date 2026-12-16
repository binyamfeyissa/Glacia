import { isHydrating, onceHydrated } from "./hydration";
import { GLASS_BLUR, GLASS_TINT, glassOptics } from "./glass-optics";
import type { SnapshotAttachOptions } from "./snapshot/attach";

/**
 * Gives every piece of glass on the page the reference liquid-glass engine:
 * a DOM snapshot of what lies behind the surface, bent in WebGL2. This is
 * the only web glass logic, in every browser — desktop Chrome included.
 *
 * Components mark themselves with `.gl-glass`; the sweep attaches the engine
 * to each marked surface that does not already own its glass (Button, Card,
 * SearchField, SegmentedControl and ButtonGroup render their own layer and
 * carry `data-glacia-snapshot="component"`). Every swept surface adopts
 * the Glass component's glass exactly — same radial optics, tint and
 * blur — so no component grows a thicker, flashlight-lit edge than
 * Glass itself. The editable dials (Bend, Dispersion, Frost, Rim) arrive as
 * CSS variables and are applied inside the engine around each profile.
 *
 * Without WebGL2 nothing attaches and the stylesheet's frosted CSS look is
 * the permanent fallback. `data-flat`, `data-refracting="off"` or
 * `data-glass="off"` opt a surface out.
 */

export type GlassSurface = "panel" | "control" | "field" | "overlay" | "hint" | "rail";

// Every surface is THE Glass component's glass, exactly (user ruling
// 2026-12-16): same radial optics, same tint (0.3 light / 0.18 dark),
// same blur (0), no rim light, no fresnel, no cursor light. The old
// per-surface edge-bevel profiles read as a thick flashlight-lit edge
// on tall panels; Glass never had that edge, and now nothing does.
// The surface name survives for API compatibility (data-surface,
// useGlass) but no longer changes the look.
const PROFILE = {
  tint: GLASS_TINT,
  blur: GLASS_BLUR,
  optics: glassOptics(),
};

const optedOut = (element: HTMLElement) =>
  element.dataset.flat === "" ||
  element.classList.contains("gl-glass-flat") ||
  element.dataset.refracting === "off" ||
  element.dataset.glass === "off" ||
  element.dataset.snapshot === "off";

/** The host's own fill, as clear-glass tint cover + colour. */
function fillOf(element: HTMLElement): { tint?: number; tintColor?: string } {
  const ready = element.hasAttribute("data-glass-ready");
  if (ready) element.removeAttribute("data-glass-ready");
  const background = getComputedStyle(element).backgroundColor;
  if (ready) element.setAttribute("data-glass-ready", "");
  const match = background.match(
    /rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:\s*[/,]\s*([\d.]+%?))?\s*\)/,
  );
  if (!match) return {};
  const alpha = match[4] === undefined ? 1 : match[4].endsWith("%")
    ? Number.parseFloat(match[4]) / 100
    : Number.parseFloat(match[4]);
  if (!Number.isFinite(alpha) || alpha <= 0.01) return {};
  const [r, g, b] = [match[1], match[2], match[3]].map((v) => Math.round(Number(v)));
  // Near-neutral fills keep no colour: the engine picks white or black from
  // the page, which is what keeps light and dark themes both readable.
  const neutral = Math.max(r!, g!, b!) - Math.min(r!, g!, b!) < 14;
  return {
    tint: Math.min(0.98, alpha),
    ...(neutral ? {} : { tintColor: `rgb(${r} ${g} ${b})` }),
  };
}

export function glassSurfaceOptions(_surface: GlassSurface): SnapshotAttachOptions {
  return {
    material: "clear",
    tint: PROFILE.tint,
    blur: PROFILE.blur,
    swell: false,
    pull: false,
    optics: glassOptics(),
  };
}

function optionsFor(element: HTMLElement): SnapshotAttachOptions {
  const profile = PROFILE;
  const fill = fillOf(element);
  return {
    material: "clear",
    // Profile tint, not the host fill's alpha: the CSS fill (0.62 dark) is
    // the no-WebGL2 fallback look, and using it as tint made every swept
    // surface near-opaque with no visible bend. A coloured fill is the
    // exception: it is a state colour (Toggle on, destructive Badge), so
    // the glass takes its colour at its own strength — otherwise the
    // canvas paints neutral glass over the fill and the state is invisible
    // ("the toggle doesn't work", 2026-12-16).
    tint: fill.tintColor
      ? Math.max(profile.tint, Math.min(0.9, fill.tint ?? profile.tint))
      : profile.tint,
    blur: profile.blur,
    live: element.dataset.live === "",
    swell: false,
    pull: false,
    optics: glassOptics(fill.tintColor ? { tintColor: fill.tintColor } : undefined),
  };
}

let observer: MutationObserver | null = null;
let frame = 0;
let fitted = new WeakMap<HTMLElement, string>();
let attachModule: Promise<typeof import("./snapshot/attach")> | null = null;

const loadAttach = () => (attachModule ??= import("./snapshot/attach"));

function signature(element: HTMLElement): string {
  return [
    element.className,
    element.getAttribute("style") ?? "",
    element.dataset.surface ?? "",
    // State colours live in these attributes (Toggle on/off, checked,
    // selected, open): a change must re-read the fill and repaint.
    element.dataset.state ?? "",
    element.getAttribute("aria-pressed") ?? "",
    element.getAttribute("aria-checked") ?? "",
    element.getAttribute("aria-selected") ?? "",
    element.hasAttribute("data-selected") ? "1" : "",
    document.documentElement.getAttribute("data-theme") ?? "",
    document.documentElement.className,
  ].join("|");
}

function sweep(full = true): void {
  if (typeof document === "undefined") return;
  void loadAttach().then((m) => m.pruneSnapshotGlass());
  document.querySelectorAll<HTMLElement>(".gl-glass").forEach((element) => {
    if (element.dataset.glaciaSnapshot === "component") return;
    if (optedOut(element)) {
      if (element.dataset.glaciaSnapshot === "sweep")
        void loadAttach().then((m) => m.detachSnapshotGlass(element));
      fitted.delete(element);
      return;
    }
    const next = signature(element);
    if (!full && fitted.has(element)) return;
    if (full && fitted.get(element) === next && element.dataset.glaciaSnapshot === "sweep") return;
    if (!element.offsetWidth || !element.offsetHeight) return;
    fitted.set(element, next);
    const options = optionsFor(element);
    void loadAttach().then((m) => {
      if (element.isConnected && !optedOut(element)) m.attachSnapshotGlass(element, options);
    });
  });
}

export function resweepGlass(): void {
  if (isHydrating()) return; // the queued sweep will do this work
  fitted = new WeakMap();
  sweep();
}

function schedule(): void {
  if (isHydrating()) {
    onceHydrated(() => sweep());
    return;
  }
  if (frame) return;
  if (typeof window === "undefined" || typeof requestAnimationFrame === "undefined") {
    sweep();
    return;
  }
  frame = requestAnimationFrame(() => {
    frame = 0;
    sweep();
  });
}

/**
 * Starts the reference glass on every `.gl-glass` on the page. Safe to call
 * repeatedly; it installs one observer and returns a function that stops it.
 */
export function watchGlass(): () => void {
  if (typeof window === "undefined" || typeof document === "undefined") return () => {};

  schedule();

  observer = new MutationObserver(schedule);
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: [
      "class", "style", "data-surface", "data-flat", "data-refracting", "data-theme",
      "data-state", "aria-pressed", "aria-checked", "aria-selected", "data-selected",
    ],
  });

  const onResize = () => schedule();
  window.addEventListener("resize", onResize, { passive: true });

  // Dials changed: the engine redraws itself; the sweep re-reads fills in
  // case a theme or token changed with them.
  const onGlassUpdate = () => schedule();
  window.addEventListener("glacia:glass-update", onGlassUpdate);

  // Surfaces that were zero-sized when first seen (a closed accordion, a
  // hidden tab) get their glass once they have a size.
  const timer = window.setInterval(() => sweep(false), 500);

  return () => {
    observer?.disconnect();
    observer = null;
    window.removeEventListener("resize", onResize);
    window.removeEventListener("glacia:glass-update", onGlassUpdate);
    window.clearInterval(timer);
    cancelAnimationFrame(frame);
    frame = 0;
  };
}
