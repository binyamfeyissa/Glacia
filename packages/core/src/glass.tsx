import {
  Suspense,
  forwardRef,
  lazy,
  useImperativeHandle,
  useMemo,
  useRef,
  type CSSProperties,
  type ForwardRefExoticComponent,
  type HTMLAttributes,
  type ReactNode,
  type RefAttributes,
} from "react";

import { glassDialStyle, type GlassDials } from "./glass-dials";
import { cx } from "./internal/cx";
import type { GlassSurface } from "./internal/glass-surface";
import type { GlassOptics } from "./internal/snapshot/glass-layer";

// Glass — the liquid glass primitive, replaced with the reference
// implementation (bilalgursen/liquid-glass GlassCard, MIT, see NOTICE):
// the component owns its GlassLayer as its first child, exactly as the
// reference does. The layer pictures what lies behind the host and bends
// that picture in WebGL2, so the rim refraction works in Safari, Firefox
// and mobile browsers, not only desktop Chrome.
//
// It must NOT go through the `.gl-glass` sweep: the sweep attaches the
// layer inside a `display: contents` holder, the layer then measures the
// holder (0×0) instead of the host, and it never draws — flat frost, no
// bending, in every browser. Owning the layer is the reference path.

export interface GlassProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  /**
   * The physical surface this glass is: `panel`, `control`, `field`,
   * `overlay`, `hint` or `rail`. Kept for API compatibility; the reference
   * optics below are the glass for every surface.
   */
  surface?: GlassSurface;
  /** Turn the bend off, leaving flat frosted glass. */
  flat?: boolean;
  /** How much tint covers the backdrop (0–1). Default: 0.3 of white on a light page, 0.18 of a dark grey on a dark one — clear enough that the bend reads. */
  tint?: number;
  /** How much the backdrop is frosted, in px like CSS `blur()` (default 0, sharp). `0` shows it sharp. */
  blur?: number;
  /** Repaint the backdrop every frame, for content that moves behind the glass. */
  live?: boolean;
  /** Fine-tuning of the glass, merged over the reference optics. */
  optics?: GlassOptics;
  /** Editable dials for this surface alone. Unset dials inherit. */
  dials?: Partial<GlassDials>;
}

// The reference card optics, unchanged: the rim pulls the backdrop towards
// the centre by 6.5% of the viewport, fading as (1 − d / (0.7 × half))^12,
// so the bend stays close to the edge; then a 3px frost over the bent
// picture, 1.5 times as saturated, under an 85% white tint (62% of
// rgb(40 40 40) on a dark page). Dark glass has a white line at 45% just
// inside its rim and a faint black outline on the very edge.
const GLASS_OPTICS: GlassOptics = {
  bendMode: "radial",
  borderColor: "#000000",
  borderAlpha: 0,
  borderWidth: 0.95,
  outlineColor: "#000000",
  outlineAlpha: 0,
  outlineWidth: 0.1,
  frostMix: 1,
  frostEdge: 1,
  saturation: 1.5,
  refraction: 1,
  bendDepth: 0.7,
  bendCurve: 12,
  dispersion: 0,
  magnify: 0,
  light: 0,
  cursorLight: false,
  shadow: 0,
};
const TINT = 0.3;
const DARK = { tintColor: "#282828", tint: 0.18, borderColor: "#ffffff", borderAlpha: 0.45, outlineColor: "#000000", outlineAlpha: 0.17 };
const BLUR = 0;

// Lazily loaded: the WebGL engine downloads when the first glass mounts.
const SnapshotGlassLayer = lazy(async () => {
  const { GlassLayer } = await import("./internal/snapshot/glass-layer");
  return { default: GlassLayer };
});

export const Glass: ForwardRefExoticComponent<GlassProps & RefAttributes<HTMLDivElement>> =
  /* @__PURE__ */ forwardRef<HTMLDivElement, GlassProps>(function Glass(
    { className, surface = "panel", flat = false, tint, blur, live = false, optics, dials, style, children, ...props },
    forwardedRef,
  ) {
    const ref = useRef<HTMLDivElement>(null);
    useImperativeHandle(forwardedRef, () => ref.current!);

    const lightTint = tint ?? TINT;
    const darkTint = tint ?? DARK.tint;
    const frost = blur ?? BLUR;

    const glass = useMemo<GlassOptics>(
      () => ({
        ...GLASS_OPTICS,
        ...optics,
        dark: {
          tintColor: DARK.tintColor,
          tint: darkTint,
          borderColor: optics?.borderColor ?? DARK.borderColor,
          borderAlpha: optics?.borderAlpha ?? DARK.borderAlpha,
          outlineColor: optics?.outlineColor ?? DARK.outlineColor,
          outlineAlpha: optics?.outlineAlpha ?? DARK.outlineAlpha,
          ...optics?.dark,
        },
      }),
      [optics, darkTint],
    );

    return (
      <div
        ref={ref}
        className={cx("gl-glass", flat && "gl-glass-flat", className)}
        data-surface={surface}
        data-flat={flat ? "" : undefined}
        data-glass-host={flat ? undefined : ""}
        data-glacia-snapshot={flat ? undefined : "component"}
        style={{ ...glassDialStyle(dials), ...style } as CSSProperties}
        // The engine writes data-glass-ready / data-glass-tone onto this node
        // from what it draws, which no server render can know.
        suppressHydrationWarning
        {...props}
      >
        {!flat && (
          <Suspense fallback={null}>
            {/* The glass layer must be the host's first child. */}
            <SnapshotGlassLayer material="clear" tint={lightTint} blur={frost} live={live} swell={false} optics={glass} />
          </Suspense>
        )}
        {children}
      </div>
    );
  });
