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
import { GLASS_BLUR, GLASS_DARK, GLASS_TINT, glassOptics } from "./internal/glass-optics";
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

// The optics are THE glass (internal/glass-optics): every web surface
// adopts these exact values, so no component grows a thicker edge than
// this one. Tint 0.3 light / 0.18 dark, blur 0 — clear enough that the
// bend reads.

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

    const lightTint = tint ?? GLASS_TINT;
    const darkTint = tint ?? GLASS_DARK.tint;
    const frost = blur ?? GLASS_BLUR;

    const glass = useMemo<GlassOptics>(() => glassOptics(optics, darkTint), [optics, darkTint]);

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
