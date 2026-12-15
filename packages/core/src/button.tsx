"use client";

// Button — a button made of liquid glass, adapted from
// bilalgursen/liquid-glass's GlassButton (MIT, see NOTICE). It swells under
// the pointer, grows when pressed, and a pointer that holds it and drags
// away pulls it after itself, stretched like gel (`pull={false}` keeps it
// in its place).
//
//   <Button icon={<ArrowRight />}>Get started</Button>                  // clear glass
//   <Button material="tinted" style={{ background: "#2563eb", color: "#fff" }}>Save</Button>
//   <Button asChild><a href="/docs">Read the docs</a></Button>          // any element
//
// Clear glass bends the page behind it; `tint={0.5}` covers the backdrop
// by that much. Tinted glass takes its colour from the button's own CSS
// background. Glacia's older API still works: `variant="filled"` is tinted
// glass in the accent (or your `tint` colour), `variant="ghost"` is bare
// until hovered, `destructive` is tinted red, and a string `tint` is a
// colour. Return a Promise from `onClick` and the button stays pending
// (no second press, `aria-busy`) until it settles. A label or icon that
// changes comes in out of a blur, letter by letter for plain text.
//
// Engine routing (user ruling 2026-12-15): desktop Google Chrome keeps
// Glacia's exact live-backdrop lens (`.gl-glass` + useRefraction, pull
// from usePress). Every other browser gets the reference snapshot +
// WebGL GlassLayer (lazily loaded), whose own swell/pull physics draw
// the same motion.

import {
  Children,
  Suspense,
  cloneElement,
  forwardRef,
  isValidElement,
  lazy,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ForwardRefExoticComponent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type RefAttributes,
} from "react";

import { cx } from "./internal/cx";
import { useSnapshotTier } from "./internal/engine-routing";
import { usePress } from "./internal/press";
import { useRefraction } from "./internal/refraction";
import type { GlassMaterial } from "./internal/snapshot/glass-layer";

export type ButtonMaterial = GlassMaterial;
export type ButtonSize = "sm" | "md" | "lg" | "xl";
export type ButtonTempo = "default" | "quick";

export interface ButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  /** Shown beside the label. On its own, the button is a circle; give it an `aria-label`. */
  icon?: ReactNode;
  /** Which side the icon sits on. Default `start` (Glacia's long-standing place). */
  iconPosition?: "start" | "end";
  /** Glass look. `clear` bends the page behind; `tinted` takes the button's own background colour. */
  material?: ButtonMaterial;
  /** Glacia's hierarchy: `glass` = clear, `filled` = tinted accent, `ghost` = bare until hovered. `material` wins when both are given. */
  variant?: "glass" | "filled" | "ghost";
  /** Button size: 'sm' (32px), 'md' (40px, default), 'lg' (48px), 'xl' (64px). */
  size?: ButtonSize;
  /** Marks an action that deletes or can't be undone: tinted red, white label. */
  destructive?: boolean;
  /**
   * A number (0–1): clear glass, how much tint covers the backdrop.
   * A string: any CSS colour — a filled/tinted button's fill, or a clear
   * button's label colour.
   */
  tint?: string | number;
  /** Hold and drag: the button follows the pointer a little way, stretches along the pull and swings back when let go. Default `true`. */
  pull?: boolean;
  /** Render the glass on the single child element (a router link, an `<a>`) instead of a `<button>`. */
  asChild?: boolean;
  /** `quick`: a changing label/icon comes in over 250ms instead of about 400. */
  tempo?: ButtonTempo;
  /** Return a Promise and the button stays pending until it settles. */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => unknown;
}

// Lazily loaded: only the snapshot tier downloads the WebGL engine.
const SnapshotGlassLayer = lazy(async () => {
  const { GlassLayer } = await import("./internal/snapshot/glass-layer");
  return { default: GlassLayer };
});

/**
 * A label or icon that changes comes in out of a blur — plain text letter
 * by letter (the reference GlassSwap, MIT). Nothing plays for what was
 * there from the start, and reduced motion gets a plain fade.
 */
function SwapFace({ children, tempo }: { children?: ReactNode; tempo?: ButtonTempo }) {
  const [shown, setShown] = useState<{ look: ReactNode; turn: number }>({ look: children, turn: 0 });
  const host = useRef<HTMLSpanElement>(null);
  const same =
    Object.is(shown.look, children) ||
    (typeof shown.look === "string" && shown.look === children) ||
    (typeof shown.look === "number" && shown.look === children);
  if (!same) setShown({ look: children, turn: shown.turn + 1 });
  const turn = shown.turn;

  useLayoutEffect(() => {
    const node = host.current;
    if (!node || turn === 0 || typeof node.animate !== "function") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const quick = tempo === "quick";
    const animations: Animation[] = [];
    const letters = node.querySelectorAll<HTMLElement>("[data-gl-letter]");
    if (letters.length) {
      letters.forEach((letter, i) => {
        animations.push(
          letter.animate(
            reduced
              ? [{ opacity: 0 }, { opacity: 1 }]
              : [
                  { opacity: 0, filter: "blur(10px) brightness(0)" },
                  { opacity: 1, filter: "blur(0px) brightness(1)" },
                ],
            {
              duration: reduced ? 150 : quick ? 250 : 400,
              delay: reduced ? 0 : i * 10,
              easing: quick ? "cubic-bezier(0.23, 1, 0.32, 1)" : "ease-out",
              fill: "both",
            },
          ),
        );
      });
    } else {
      animations.push(
        node.animate(
          reduced
            ? [{ opacity: 0 }, { opacity: 1 }]
            : [
                { opacity: 0, filter: "blur(3px)", transform: "translateY(4px)" },
                { opacity: 1, filter: "blur(0px)", transform: "translateY(0px)" },
              ],
          {
            duration: reduced ? 150 : quick ? 250 : 380,
            easing: quick ? "cubic-bezier(0.23, 1, 0.32, 1)" : "cubic-bezier(0.2, 0.8, 0.2, 1)",
            fill: "both",
          },
        ),
      );
    }
    return () => animations.forEach((animation) => animation.cancel());
  }, [turn, tempo]);

  if (turn === 0 || children === null || children === undefined || typeof children === "boolean")
    return <>{children}</>;
  if (typeof children === "string" || typeof children === "number") {
    const text = String(children);
    return (
      <span ref={host} style={{ display: "inline-flex" }}>
        <span aria-hidden>
          {Array.from(text, (char, i) => (
            <span key={i} data-gl-letter="">
              {char === " " ? "\u00a0" : char}
            </span>
          ))}
        </span>
        <span className="gl-sr-only">{text}</span>
      </span>
    );
  }
  return (
    <span ref={host} style={{ display: "inline-flex" }}>
      {children}
    </span>
  );
}

export const Button: ForwardRefExoticComponent<ButtonProps & RefAttributes<HTMLButtonElement>> =
  /* @__PURE__ */ forwardRef<HTMLButtonElement, ButtonProps>(function Button(
    {
      icon,
      iconPosition = "start",
      material,
      variant = "glass",
      size = "md",
      destructive,
      tint,
      pull = true,
      asChild = false,
      tempo,
      children,
      className,
      style,
      type = "button",
      disabled,
      onClick,
      ...props
    },
    forwardedRef,
  ) {
    const snapshot = useSnapshotTier();
    const ref = useRef<HTMLButtonElement>(null);
    useImperativeHandle(forwardedRef, () => ref.current!);
    // The server paints the exact tier's CSS frost; the snapshot glass
    // swaps in after mount, so hydration never sees different children.
    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);
    const [pending, setPending] = useState(false);

    const ghost = variant === "ghost" && material === undefined;
    const glassMaterial: ButtonMaterial =
      material ?? (variant === "filled" || destructive ? "tinted" : "clear");
    const tintCover = typeof tint === "number" ? Math.min(1, Math.max(0, tint)) : undefined;
    const tintColour = typeof tint === "string" ? tint : undefined;
    const isDisabled = disabled || pending;

    // Exact tier: Glacia's lens + press/pull springs. Snapshot tier: the
    // GlassLayer draws swell/pull itself, so neither hook may also run.
    const exact = !snapshot && !ghost;
    usePress(ref, !snapshot && pull && !isDisabled);
    useRefraction(ref, false, true, exact);

    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      if (pending) {
        event.preventDefault();
        return;
      }
      const result = onClick?.(event);
      if (result && typeof (result as Promise<unknown>).then === "function") {
        setPending(true);
        void (result as Promise<unknown>).then(
          () => setPending(false),
          () => setPending(false),
        );
      }
    };

    // Tinted glass takes its colour from the button's own background: the
    // user's style/class wins, then a string tint, destructive red, and
    // finally Glacia's accent fill for `variant="filled"`.
    const ownBackground = style?.background ?? style?.backgroundColor;
    const fill =
      glassMaterial === "tinted" && !ownBackground
        ? (tintColour ?? (destructive ? "#e11d48" : variant === "filled" ? "var(--gl-fill)" : undefined))
        : undefined;

    const look: CSSProperties = {
      ...(tintColour ? ({ "--gl-tint": tintColour } as CSSProperties) : null),
      ...(fill ? { backgroundColor: fill } : null),
      ...(fill && !style?.color ? { color: "#ffffff" } : null),
      ...style,
    };

    const label = asChild && isValidElement(children) ? (children.props as { children?: ReactNode }).children : children;
    const content = (
      <>
        {snapshot && mounted && !ghost ? (
          <Suspense fallback={null}>
            <SnapshotGlassLayer material={glassMaterial} tint={tintCover} pull={pull} />
          </Suspense>
        ) : null}
        {icon != null && iconPosition === "start" ? <SwapFace tempo={tempo}>{icon}</SwapFace> : null}
        {label != null ? <SwapFace tempo={tempo}>{label}</SwapFace> : null}
        {icon != null && iconPosition === "end" ? <SwapFace tempo={tempo}>{icon}</SwapFace> : null}
      </>
    );

    const shared = {
      className: cx(!snapshot && !ghost && "gl-glass", "gl-button", className),
      "data-icon": icon == null ? undefined : label == null ? "only" : "",
      "data-icon-position": icon == null ? undefined : iconPosition,
      "data-variant": variant === "glass" && material === undefined ? undefined : variant,
      "data-material": ghost ? undefined : glassMaterial,
      "data-size": size === "md" ? undefined : size,
      "data-destructive": destructive ? "" : undefined,
      "data-tint": tint !== undefined ? "" : undefined,
      "data-pull": pull ? undefined : "false",
      "data-glass-tempo": tempo,
      ...(snapshot && !ghost
        ? { "data-glass-host": "", "data-glacia-snapshot": "component" }
        : null),
      style: look,
      // The engines write data-rim / data-glass-ready / data-glass-tone
      // after hydration; those writes are intentional.
      suppressHydrationWarning: true,
    } as const;

    if (asChild) {
      const child = Children.only(children) as ReactElement<Record<string, unknown>>;
      return cloneElement(
        child,
        {
          ...props,
          ...shared,
          ref,
          className: cx(shared.className, child.props.className as string | undefined),
          style: { ...look, ...(child.props.style as CSSProperties | undefined) },
          "aria-disabled": isDisabled || undefined,
          "aria-busy": pending || undefined,
          onClick: handleClick,
        } as Record<string, unknown>,
        content,
      );
    }

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={pending || undefined}
        onClick={handleClick}
        {...shared}
        {...props}
      >
        {content}
      </button>
    );
  });
