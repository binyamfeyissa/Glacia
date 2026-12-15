import {
  forwardRef,
  useImperativeHandle,
  useRef,
  type CSSProperties,
  type ForwardRefExoticComponent,
  type HTMLAttributes,
  type RefAttributes,
} from "react";

import { glassDialStyle, type GlassDials } from "./glass-dials";
import { cx } from "./internal/cx";
import type { GlassSurface } from "./internal/glass-surface";

export interface GlassProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * The physical surface this glass is: `panel`, `control`, `field`,
   * `overlay`, `hint` or `rail`. It selects the reference optics profile,
   * so a tooltip stays a thin pane and a dialog reads as a thick slab.
   */
  surface?: GlassSurface;
  /** Turn the bend off, leaving flat frosted glass. */
  flat?: boolean;
  /** Editable dials for this surface alone. Unset dials inherit. */
  dials?: Partial<GlassDials>;
}

/**
 * The glass primitive: reference liquid glass in every browser — what lies
 * behind it is pictured and bent in WebGL2, with Bend / Dispersion / Frost /
 * Rim editable globally, per provider, or per surface through `dials`.
 */
export const Glass: ForwardRefExoticComponent<GlassProps & RefAttributes<HTMLDivElement>> =
  /* @__PURE__ */ forwardRef<HTMLDivElement, GlassProps>(function Glass(
    { className, surface = "panel", flat = false, dials, style, ...props },
    forwardedRef,
  ) {
    const ref = useRef<HTMLDivElement>(null);
    useImperativeHandle(forwardedRef, () => ref.current!);
    return (
      <div
        ref={ref}
        className={cx("gl-glass", flat && "gl-glass-flat", className)}
        data-surface={surface}
        data-flat={flat ? "" : undefined}
        style={{ ...glassDialStyle(dials), ...style } as CSSProperties}
        // The engine writes data-glass-ready / data-glass-tone onto this node
        // from what it draws, which no server render can know.
        suppressHydrationWarning
        {...props}
      />
    );
  });
