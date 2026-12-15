import {
  Suspense,
  forwardRef,
  lazy,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cx } from "./internal/cx";
import { useSnapshotTier } from "./internal/engine-routing";
import { useRefraction } from "./internal/refraction";
import type { GlassMaterial, GlassOptics } from "./internal/snapshot/glass-layer";

// Card — a card made of liquid glass, adapted from bilalgursen/liquid-glass's
// GlassCard (MIT, see NOTICE). Your content sits on it; its face frosts and
// tints whatever lies behind the card, so the text stays readable, and its
// rim pulls it towards the centre.
//
//   <Card className="w-64 p-5">…</Card>                               // frosted glass
//   <Card live className="size-44 p-4">…</Card>                       // something moves behind it
//   <Card blur={0} tint={0.3} className="w-64 p-5">…</Card>           // clearer glass
//   <Card material="tinted" className="bg-sky-500 p-5 text-white">…</Card>
//
// Engine routing (user ruling 2026-12-15): desktop Google Chrome keeps
// Glacia's exact live-backdrop lens through `.gl-glass` + useRefraction.
// Every other browser gets the reference snapshot + WebGL glass (GlassLayer,
// lazily loaded so the exact tier never pays for the engine), with the
// reference card optics below. The glass takes the card's corners (28px
// unless you bring a `rounded-*` class or your own borderRadius) and stays
// still under the pointer: a card holds content, it is not a button. Size
// and padding are yours, with classes or style; the Header / Title /
// Description / Content (Body) / Footer slots are Glacia's.

export type CardMaterial = GlassMaterial;
export type CardOptics = GlassOptics;

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  /** Glacia's opacity style. `clear` is the same glass with a lighter tint (0.25 light / 0.35 dark, as its CSS always was). */
  variant?: "glass" | "clear";
  /** Glass look. Default `clear`: frosts and bends what is behind. `tinted` takes the card's own background colour. */
  material?: CardMaterial;
  /** Clear glass: how much tint covers the backdrop (0–1). Default: 0.85 of white on a light page, 0.62 of a dark grey on a dark one; yours applies to both. */
  tint?: number;
  /** Clear glass: how much the backdrop is frosted, in px like CSS `blur()` (default 3). `0` shows it sharp. */
  blur?: number;
  /** Repaint the backdrop every frame, for content that moves behind the card. Snapshot tier only; the exact tier's backdrop is already live. */
  live?: boolean;
  /** Fine-tuning of the glass: tint colour, a rim line, frost mix, bend, light and shadow. Merged over the card's own. Snapshot tier only. */
  optics?: CardOptics;
}

// The card's own glass (reference values, unchanged): the rim pulls the
// backdrop towards the centre by 6.5% of the viewport, fading as
// (1 − d / (0.7 × half))^12, so the bend stays close to the edge; then a
// 3px frost over the bent picture, 1.5 times as saturated, under an 85%
// white tint (62% of rgb(40 40 40) on a dark page). Light glass draws no
// line at its edge. Dark glass has a white line at 45% just inside its rim,
// 0.95px wide, and a 0.1px black outline at 17% on its very edge (DARK,
// below). No colour split, no light. The drop shadow is CSS (SHADOW,
// below), two soft layers under the card, so it reads the same at every
// card size.
const CARD_OPTICS: GlassOptics = {
  bendMode: "radial",
  // Light glass has neither line: their colours and widths stay, so a
  // `borderAlpha` or an `outlineAlpha` of yours is all it takes to draw one.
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
const SHADOW = "0 16.5px 36px rgba(0, 0, 0, 0.08), 0 26.4px 55.9px rgba(0, 0, 0, 0.08)";
const TINT = 0.85;
/** Dark glass: its own tint colour and cover, a white line just inside the rim and a faint black outline on the very edge. */
const DARK = { tintColor: "#282828", tint: 0.62, borderColor: "#ffffff", borderAlpha: 0.45, outlineColor: "#000000", outlineAlpha: 0.17 };
const BLUR = 3;
/** Glacia's `variant="clear"` cover, light and dark, as `.gl-card[data-variant="clear"]` has always painted it. */
const CLEAR_TINT = { light: 0.25, dark: 0.35 };

// Lazily loaded: only the snapshot tier downloads the WebGL engine.
const SnapshotGlassLayer = lazy(async () => {
  const { GlassLayer } = await import("./internal/snapshot/glass-layer");
  return { default: GlassLayer };
});

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { className, variant = "glass", material = "clear", tint, blur, live = false, optics, style, children, ...props },
  forwardedRef,
) {
  const ref = useRef<HTMLDivElement>(null);
  useImperativeHandle(forwardedRef, () => ref.current!);
  useRefraction(ref);

  const snapshot = useSnapshotTier();
  // The server paints the exact tier's CSS frost; the snapshot glass swaps
  // in after mount, so hydration never sees different children.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const lightTint = tint ?? (variant === "clear" ? CLEAR_TINT.light : TINT);
  const darkTint = tint ?? (variant === "clear" ? CLEAR_TINT.dark : DARK.tint);
  const frost = blur ?? BLUR;

  // The look before the glass draws (first paint, and the permanent look
  // without WebGL2): the same tint and frost in CSS, through
  // --glass-card-tint (-dark) and --glass-card-blur. An explicit `blur`
  // also sets `--gl-blur`, which `.gl-glass` already reads, so it lands on
  // the exact tier too; left unset, the Glass Dials frost keeps control.
  const look = {
    "--glass-card-tint": `${Math.min(1, Math.max(0, lightTint)) * 100}%`,
    "--glass-card-tint-dark": `${Math.min(1, Math.max(0, darkTint)) * 100}%`,
    "--glass-card-blur": `${Math.max(0, frost)}px`,
    ...(blur === undefined ? {} : { "--gl-blur": `${Math.max(0, blur)}px` }),
  } as CSSProperties;

  // Rounded unless you bring your own corners: any `rounded-*` class
  // replaces the default (the stylesheet's order, not the class order,
  // would otherwise decide which one wins).
  const corners: CSSProperties =
    className && /(^|\s)!?rounded-/.test(className) ? {} : { borderRadius: 28 };

  // Yours over the card's own. Dark glass has its own tint, line and
  // outline; a `tint`, a line or outline colour, or a line or outline
  // opacity of yours applies to it too.
  const glass = useMemo<GlassOptics>(
    () => ({
      ...CARD_OPTICS,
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
      className={cx("gl-glass gl-card", className)}
      suppressHydrationWarning
      data-variant={variant === "glass" ? undefined : variant}
      data-material={material === "clear" ? undefined : material}
      {...(snapshot ? { "data-glass-host": "", "data-glacia-snapshot": "component" } : {})}
      style={{ ...corners, ...look, ...style }}
      {...props}
    >
      {snapshot && mounted ? (
        <>
          {/* The glass layer must be the host's first child. */}
          <Suspense fallback={null}>
            <SnapshotGlassLayer material={material} tint={lightTint} blur={frost} live={live} swell={false} optics={glass} />
          </Suspense>
          {/* The drop shadow, under the glass: an outer box-shadow never paints inside its own box. */}
          <span
            aria-hidden
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "inherit",
              pointerEvents: "none",
              zIndex: -2,
              boxShadow: SHADOW,
            }}
          />
        </>
      ) : null}
      {children}
    </div>
  );
});

export const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function CardHeader({ className, ...props }, ref) {
    return <div ref={ref} className={cx("gl-card-header", className)} {...props} />;
  },
);

export const CardTitle = forwardRef<HTMLHeadingElement, HTMLAttributes<HTMLHeadingElement>>(
  function CardTitle({ className, children, ...props }, ref) {
    return (
      <h3 ref={ref} className={cx("gl-card-title", className)} {...props}>
        {children}
      </h3>
    );
  },
);

export const CardDescription = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(
  function CardDescription({ className, ...props }, ref) {
    return <p ref={ref} className={cx("gl-card-description", className)} {...props} />;
  },
);

export const CardContent = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function CardContent({ className, ...props }, ref) {
    return <div ref={ref} className={cx("gl-card-content", className)} {...props} />;
  },
);

/** Alias for CardContent matching prompt's "Header / Body / Footer slots" description */
export const CardBody = CardContent;

export const CardFooter = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  function CardFooter({ className, ...props }, ref) {
    return <div ref={ref} className={cx("gl-card-footer", className)} {...props} />;
  },
);
