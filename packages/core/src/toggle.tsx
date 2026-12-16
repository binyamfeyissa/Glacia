"use client";

// Toggle — a two-state glass button. It owns its reference GlassLayer
// (like Button): pressed, the glass is tinted with the accent fill;
// unpressed, it is clear glass bending the page behind it. Owning the
// layer matters: as a swept `.gl-glass` surface the canvas painted
// neutral glass over the pressed fill, so on and off looked identical
// ("the toggle doesn't work", 2026-12-16).

import {
  Suspense,
  forwardRef,
  lazy,
  useImperativeHandle,
  useRef,
  type ButtonHTMLAttributes,
  type ForwardRefExoticComponent,
  type ReactNode,
  type RefAttributes,
} from "react";
import { cx } from "./internal/cx";
import { usePress } from "./internal/press";
import { useControllable } from "./internal/controllable";
import { glassDialStyle, type GlassDials } from "./glass-dials";

const SnapshotGlassLayer = lazy(async () => {
  const { GlassLayer } = await import("./internal/snapshot/glass-layer");
  return { default: GlassLayer };
});

export interface ToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange"> {
  /** Controlled pressed state. */
  pressed?: boolean;
  /** Uncontrolled default pressed state. */
  defaultPressed?: boolean;
  /** Callback fired when pressed state changes. */
  onPressedChange?: (pressed: boolean) => void;
  /** Visual variant: 'glass' (subtle frosted, default), 'outline', or 'filled'. */
  variant?: "glass" | "outline" | "filled";
  /** Size: 'sm' (32px), 'md' (40px, default), 'lg' (48px). */
  size?: "sm" | "md" | "lg";
  /** Optional leading icon. */
  icon?: ReactNode;
  /** Editable dials for this toggle alone. Unset dials inherit. */
  dials?: Partial<GlassDials>;
}

export const Toggle: ForwardRefExoticComponent<
  ToggleProps & RefAttributes<HTMLButtonElement>
> = /* @__PURE__ */ forwardRef<HTMLButtonElement, ToggleProps>(
  function Toggle(
    {
      pressed: controlledPressed,
      defaultPressed = false,
      onPressedChange,
      variant = "glass",
      size = "md",
      icon,
      dials,
      className,
      children,
      onClick,
      style,
      ...props
    },
    forwardedRef
  ) {
    const ref = useRef<HTMLButtonElement>(null);
    useImperativeHandle(forwardedRef, () => ref.current!);
    usePress(ref);

    const [isPressed, setIsPressed] = useControllable(
      controlledPressed,
      defaultPressed,
      onPressedChange,
    );

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e);
      if (!e.defaultPrevented) {
        setIsPressed(!isPressed);
      }
    };

    const tinted = isPressed || variant === "filled";
    const ownBackground = style?.background ?? style?.backgroundColor;

    return (
      <button
        ref={ref}
        type="button"
        role="button"
        aria-pressed={isPressed}
        data-state={isPressed ? "on" : "off"}
        data-variant={variant}
        data-size={size}
        data-glass-host=""
        data-glacia-snapshot="component"
        className={cx("gl-glass gl-toggle", className)}
        suppressHydrationWarning
        onClick={handleClick}
        style={{
          ...glassDialStyle(dials),
          ...(tinted && !ownBackground
            ? { backgroundColor: "var(--gl-fill)", color: "#ffffff" }
            : null),
          ...style,
        }}
        {...props}
      >
        <Suspense fallback={null}>
          <SnapshotGlassLayer
            material={tinted ? "tinted" : "clear"}
            tint={tinted ? undefined : 0.25}
            optics={{
              bevel: 0.55, bendDepth: 0.55, rim: 0.8, rimWidth: 0.7,
              fresnel: 0.65, inner: 0.55, dispersion: 0.14, saturation: 1.5,
            }}
          />
        </Suspense>
        {icon && <span className="gl-toggle-icon">{icon}</span>}
        {children && <span className="gl-toggle-label">{children}</span>}
      </button>
    );
  }
);
