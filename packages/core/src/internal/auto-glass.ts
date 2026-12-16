import { isHydrating, onceHydrated } from "./hydration";
import type { GlassOptics } from "./snapshot/glass-layer";
import type { SnapshotAttachOptions } from "./snapshot/attach";

/**
 * Gives every piece of glass on the page the reference liquid-glass engine:
 * a DOM snapshot of what lies behind the surface, bent in WebGL2. This is
 * the only web glass logic, in every browser — desktop Chrome included.
 *
 * Components mark themselves with `.gl-glass`; the sweep attaches the engine
 * to each marked surface that does not already own its glass (Button, Card,
 * SearchField, SegmentedControl and ButtonGroup render their own layer and
 * carry `data-glacia-snapshot="component"`). Each element's classes choose
 * its surface profile, so a tooltip stays a thin pane and a dialog reads as
 * a thick slab. The editable dials (Bend, Dispersion, Frost, Rim) arrive as
 * CSS variables and are applied inside the engine around each profile.
 *
 * Without WebGL2 nothing attaches and the stylesheet's frosted CSS look is
 * the permanent fallback. `data-flat`, `data-refracting="off"` or
 * `data-glass="off"` opt a surface out.
 */

export type GlassSurface = "panel" | "control" | "field" | "overlay" | "hint" | "rail";

interface SurfaceProfile {
  tint: number;
  blur: number;
  optics: GlassOptics;
  swell?: boolean;
}

// Thin, elegant edges (user ruling 2026-12-16): the engine's default
// bevel is sized for a pill button, so on a tall panel (Sidebar, Dialog,
// Table…) it read as a thick black glass border. Every profile therefore
// scales the bevel/band/rim down to the reference card's subtle level —
// bending stays visible over a backdrop, the edge stays a hairline.
const SURFACES: Record<GlassSurface, SurfaceProfile> = {
  panel: {
    tint: 0.35,
    blur: 1,
    optics: {
      refraction: 0.8, dispersion: 0.1, saturation: 1.5,
      bevel: 0.3, bendDepth: 0.35, rim: 0.6, rimWidth: 0.6,
      fresnel: 0.55, inner: 0.45, reflection: 0.55, mirror: 0.5,
    },
  },
  control: {
    tint: 0.25,
    blur: 1,
    swell: true,
    optics: {
      refraction: 1, dispersion: 0.14, saturation: 1.5,
      bevel: 0.55, bendDepth: 0.55, rim: 0.8, rimWidth: 0.7,
    },
  },
  field: {
    tint: 0.45,
    blur: 1,
    optics: {
      refraction: 0.6, dispersion: 0.06, saturation: 1.25,
      bevel: 0.4, bendDepth: 0.4, rim: 0.55, rimWidth: 0.6,
    },
  },
  overlay: {
    tint: 0.5,
    blur: 1,
    optics: {
      refraction: 0.85,
      dispersion: 0.12,
      saturation: 1.5,
      bevel: 0.32, bendDepth: 0.38, rim: 0.65, rimWidth: 0.6,
      fresnel: 0.6, inner: 0.5, reflection: 0.6, mirror: 0.5,
      shadow: 1.4,
      shadowSoftness: 1.6,
    },
  },
  hint: {
    tint: 0.55,
    blur: 1,
    optics: {
      refraction: 0.5, dispersion: 0.04, saturation: 1.2,
      bevel: 0.45, bendDepth: 0.45, rim: 0.5, rimWidth: 0.6, shadow: 0.7,
    },
  },
  rail: {
    tint: 0.2,
    blur: 1,
    optics: {
      refraction: 0.75, dispersion: 0.08, saturation: 1.5,
      bevel: 0.4, bendDepth: 0.4, rim: 0.6, rimWidth: 0.6,
    },
  },
};

// Most specific first: a dialog that is also a panel is an overlay.
const RULES: Array<[RegExp, GlassSurface]> = [
  [/gl-(tooltip|badge|kbd|marker|page-control|scrollbar-thumb)\b/, "hint"],
  [
    /gl-(dialog|alert-dialog|popover|menu|dropdown|context-menu|menubar|drawer|sheet|hover-card|command|toast|sonner)\b/,
    "overlay",
  ],
  [/gl-(tab-bar|segmented|tabs-list|pagination|breadcrumb|navigation-menu|menubar-list)\b/, "rail"],
  [/gl-(input|textarea|select|search|combobox|otp|native-select|input-group|field|form|color-hex-field)\b/, "field"],
  [/gl-(button|switch|slider|toggle|checkbox|radio|chip|segmented-item|stepper|popup-button)\b/, "control"],
  [
    /gl-(card|table|sidebar|scroll|panel|item|empty|chart|calendar|carousel|message|bubble|attachment|questionnaire|trace|resizable|aspect|code-block|list|container|banner|accordion|collapsible|kanban|gantt|dropzone|file-tile|link-card|cover-plate|date-block|uptime-strip|ticket-entry|time-picker|color-picker|avatar|skeleton|progress|toolbar|settings-sidebar|data-table|folder-tree)\b/,
    "panel",
  ],
];

function surfaceFor(element: Element): GlassSurface {
  const classes = typeof element.className === "string" ? element.className : "";
  const explicit = (element as HTMLElement).dataset.surface as GlassSurface | undefined;
  if (explicit && explicit in SURFACES) return explicit;
  for (const [pattern, surface] of RULES) if (pattern.test(classes)) return surface;
  return "panel";
}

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

export function glassSurfaceOptions(surface: GlassSurface): SnapshotAttachOptions {
  const profile = SURFACES[surface];
  return {
    material: "clear",
    tint: profile.tint,
    blur: profile.blur,
    swell: profile.swell ?? false,
    pull: false,
    optics: { ...profile.optics },
  };
}

function optionsFor(element: HTMLElement): SnapshotAttachOptions {
  const profile = SURFACES[surfaceFor(element)];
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
    swell: profile.swell ?? false,
    pull: false,
    optics: {
      ...profile.optics,
      ...(fill.tintColor ? { tintColor: fill.tintColor } : null),
    },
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
