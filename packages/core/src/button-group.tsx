"use client";

// ButtonGroup — related actions in one body of liquid glass. The buttons share a
// single lens: point at any of them and the whole body swells, press one and it
// grows. Adapted from bilalgursen/liquid-glass (MIT, see NOTICE); the toolbar
// behaviour UI SDK owned there is Radix Toolbar here, and the glass is routed by
// engine tier: desktop Chrome keeps Glacia's exact `.gl-glass` lens, every other
// browser gets the snapshot GlassLayer as the host's first child.
//
//   <ButtonGroup aria-label="Message">
//     <ButtonGroupItem>Archive</ButtonGroupItem>
//     <ButtonGroupItem>Report</ButtonGroupItem>
//     <ButtonGroupSeparator />
//     <ButtonGroupItem aria-label="More"><EllipsisIcon /></ButtonGroupItem>
//   </ButtonGroup>
//
// Nest groups to keep some actions together and some apart: the outer group only
// spaces them, each inner group is its own body, and the whole thing is one
// toolbar (one tab stop; arrow keys, Home and End move between items).
//
//   <ButtonGroup aria-label="Message">
//     <ButtonGroup><ButtonGroupItem aria-label="Back"><ArrowLeftIcon /></ButtonGroupItem></ButtonGroup>
//     <ButtonGroup>…Archive, Report…</ButtonGroup>
//   </ButtonGroup>
//
// An icon item can show its word under the pointer or the keyboard's focus: give
// it the word (`reveal`). The icon stays, the word comes in beside it and the
// body grows with it. `--glass-open: 1` on the item (from your own CSS, e.g. a
// breakpoint) keeps the word shown where there is room.
//
//   <ButtonGroupItem reveal="Back"><ArrowLeftIcon /></ButtonGroupItem>
//
// The glass is tinted white unless you colour it: `style={{ background: …,
// color: … }}`, or set `--gl-button-group-bg` / `--gl-button-group-color` from
// CSS. `material="clear"` bends the page behind it instead. The items are plain
// buttons with no glass of their own: do not put a Glacia `Button` inside a
// segmented group (the legacy `attached` / `ghost` variants are for that).
// Disabled items stay reachable with the arrow keys, so the group keeps its
// tab stop; they report `aria-disabled` and swallow activation.

import { Toolbar as RadixToolbar } from "radix-ui";
import {
  Children,
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type FocusEvent,
  type ForwardRefExoticComponent,
  type HTMLAttributes,
  type MouseEvent,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
  type RefAttributes,
} from "react";

import { cx } from "./internal/cx";
import { useSnapshotTier } from "./internal/engine-routing";
import { GlassLayer, followGlass, type GlassMaterial } from "./internal/snapshot/glass-layer";

export type ButtonGroupSize = "sm" | "md" | "lg";
export type ButtonGroupOrientation = "horizontal" | "vertical";
export type ButtonGroupVariant = "segmented" | "attached" | "ghost";
export type ButtonGroupMaterial = GlassMaterial;
export type ButtonGroupTempo = "default" | "quick";

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Side by side (default) or stacked. */
  orientation?: ButtonGroupOrientation;
  /** Height of a horizontal group: 'sm' 32px, 'md' 40px (default), 'lg' 48px. Its items follow. */
  size?: ButtonGroupSize;
  /**
   * `segmented` (default) is the reference body: one piece of glass holding
   * plain `ButtonGroupItem`s, as a toolbar. `attached` and `ghost` keep the
   * legacy Glacia container for groups of full `Button`s (joined, or bare).
   */
  variant?: ButtonGroupVariant;
  /** Glass look (segmented only). Default `tinted`: white, or your own background. `clear` bends the page behind it. */
  material?: ButtonGroupMaterial;
  /** Clear glass: how much tint covers the backdrop (0–1, snapshot tier). */
  tint?: number;
  /** Stops every item from being used. They stay reachable with the arrow keys, so the group keeps its tab stop. */
  disabled?: boolean;
  /** Whether the arrow keys wrap from the last item to the first (default true). Set on the outermost group. */
  loop?: boolean;
  /** `quick`: a label or an icon that changes comes in over 250ms instead of about 400. Set on the outermost group. */
  tempo?: ButtonGroupTempo;
}

export interface ButtonGroupItemProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className"> {
  children?: ReactNode;
  /** Render the item on the single child element (a router link, a menu trigger) instead of a `<button>`. */
  asChild?: boolean;
  /**
   * The item's word, for an item that is an icon: under the pointer or with the
   * keyboard's focus on it the word comes in beside the icon, and goes again
   * after; under a finger it stays a moment. It is the item's `aria-label`
   * too, unless you give one. `--glass-open: 1` on the item keeps the word
   * shown. Not with `asChild`.
   */
  reveal?: string;
  className?: string;
}

export interface ButtonGroupSeparatorProps extends HTMLAttributes<HTMLSpanElement> {}

export interface ButtonGroupTextProps extends HTMLAttributes<HTMLSpanElement> {}

type Group = {
  size: ButtonGroupSize;
  vertical: boolean;
  disabled: boolean;
  tempo?: ButtonGroupTempo;
};

const GroupContext = createContext<Group>({ size: "md", vertical: false, disabled: false });
/** Whether a toolbar is around: the outermost segmented group is the toolbar, the groups in it are its groups. */
const BarContext = createContext(false);

// The body: its padding, and its corners when stacked (an item's half height
// plus the padding, so the items sit concentric in the corners). Side by side
// it is a pill.
const bodies: Record<ButtonGroupSize, { pad: number; stacked: number }> = {
  sm: { pad: 2, stacked: 16 },
  md: { pad: 4, stacked: 20 },
  lg: { pad: 4, stacked: 24 },
};

// A separator in a row is half an item tall. (A share of the row's height would
// be none at all: the row has no height of its own to take a share of.)
const rules: Record<ButtonGroupSize, number> = { sm: 14, md: 16, lg: 20 };

const items: Record<
  ButtonGroupSize,
  { height: number; minWidth: number; gap: number; pad: number; fontSize: number; icon: number }
> = {
  sm: { height: 28, minWidth: 28, gap: 6, pad: 12, fontSize: 13, icon: 14 },
  md: { height: 32, minWidth: 32, gap: 8, pad: 14, fontSize: 14, icon: 16 },
  lg: { height: 40, minWidth: 40, gap: 8, pad: 18, fontSize: 15, icon: 18 },
};

/** How long a word a finger brought stays after the finger has lifted (ms). */
const TOUCH_HOLD = 1200;

// The glass sizes its shadow by its height. A stack is several items tall:
// bring the shadow back to about one item's.
const STACKED = { shadowOffset: 0.35, shadowSoftness: 0.35 };

/** How a button changes between its icon and its word: 320ms that begin as gently as they end. */
const REVEAL_MS = 320;
const REVEAL_EASE = "cubic-bezier(0.4, 0, 0.6, 1)";

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const read = () => setReduced(media.matches);
    read();
    media.addEventListener("change", read);
    return () => media.removeEventListener("change", read);
  }, []);
  return reduced;
}

type FrameProps = {
  children?: ReactNode;
  orientation: ButtonGroupOrientation;
  disabled?: boolean;
  loop?: boolean;
  dir?: string;
  className?: string;
  style?: CSSProperties;
} & Omit<HTMLAttributes<HTMLDivElement>, "children" | "className" | "style" | "dir">;

/** The group's element: the toolbar itself, or a group of the toolbar it is nested in. */
const Frame = forwardRef<HTMLDivElement, FrameProps>(function Frame(
  { children, orientation, disabled, loop, dir, ...rest },
  ref,
) {
  const nested = useContext(BarContext);
  if (nested) {
    return (
      <div ref={ref} role="group" dir={dir} aria-disabled={disabled || undefined} {...rest}>
        {children}
      </div>
    );
  }
  return (
    <RadixToolbar.Root
      ref={ref}
      orientation={orientation}
      loop={loop ?? true}
      dir={dir === "rtl" || dir === "ltr" ? dir : undefined}
      aria-disabled={disabled || undefined}
      {...rest}
    >
      <BarContext.Provider value>{children}</BarContext.Provider>
    </RadixToolbar.Root>
  );
});

export const ButtonGroup: ForwardRefExoticComponent<
  ButtonGroupProps & RefAttributes<HTMLDivElement>
> = /* @__PURE__ */ forwardRef<HTMLDivElement, ButtonGroupProps>(function ButtonGroup(
  {
    orientation = "horizontal",
    size = "md",
    variant = "segmented",
    material = "tinted",
    tint,
    disabled,
    loop,
    tempo,
    className,
    style,
    children,
    dir,
    ...rest
  },
  forwardedRef,
) {
  const parent = useContext(GroupContext);
  const snapshot = useSnapshotTier();
  const vertical = orientation === "vertical";
  const groupDisabled = Boolean(disabled || parent.disabled);
  const group: Group = { size, vertical, disabled: groupDisabled, tempo: tempo ?? parent.tempo };

  // Clear glass takes its text tone from the colour it ends up (the snapshot
  // engine writes `data-glass-tone` on the host), so it reads on any backdrop.
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [tone, setTone] = useState<"light" | "dark" | null>(null);
  useEffect(() => {
    const host = hostRef.current;
    if (!host || !snapshot || material !== "clear") return;
    const read = () => {
      const next = host.getAttribute("data-glass-tone");
      setTone(next === "dark" || next === "light" ? next : null);
    };
    read();
    const watch = new MutationObserver(read);
    watch.observe(host, { attributes: true, attributeFilter: ["data-glass-tone"] });
    return () => watch.disconnect();
  }, [snapshot, material]);

  const setHostRef = (node: HTMLDivElement | null) => {
    hostRef.current = node;
    if (typeof forwardedRef === "function") forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  };

  const layout: CSSProperties = {
    display: "inline-flex",
    flexShrink: 0,
    flexDirection: vertical ? "column" : "row",
    alignItems: vertical ? "stretch" : "center",
  };

  // Legacy containers: a group of full Buttons, joined (`attached`) or bare
  // (`ghost`). No body of glass, no toolbar; items inside stay plain buttons.
  if (variant !== "segmented") {
    return (
      <div
        ref={setHostRef}
        role="group"
        dir={dir}
        className={cx("gl-button-group", className)}
        data-orientation={orientation}
        data-size={size}
        data-variant={variant}
        aria-disabled={groupDisabled || undefined}
        style={{ ...layout, ...style }}
        {...rest}
      >
        <GroupContext.Provider value={group}>{children}</GroupContext.Provider>
      </div>
    );
  }

  // A group of groups is only a row (or a stack) with space between them: each
  // inner group is its own body of glass, so some actions sit together and
  // some apart.
  if (
    Children.toArray(children).some(
      (child) => isValidElement(child) && child.type === ButtonGroup,
    )
  ) {
    return (
      <Frame
        ref={setHostRef}
        orientation={orientation}
        disabled={groupDisabled}
        loop={loop}
        dir={dir}
        data-glass-tempo={tempo}
        className={cx("gl-button-group", className)}
        data-orientation={orientation}
        data-size={size}
        data-variant={variant}
        style={{ ...layout, gap: 8, ...style }}
        {...rest}
      >
        <GroupContext.Provider value={group}>{children}</GroupContext.Provider>
      </Frame>
    );
  }

  const customBackground = style?.background ?? style?.backgroundColor;
  // Tinted glass with no background of your own is white, in light and dark.
  // Clear glass falls back to Glacia's frosted tokens before the glass draws
  // (first paint, and the permanent look without WebGL2).
  const body: CSSProperties =
    material === "clear"
      ? {
          backgroundColor: customBackground ? undefined : "var(--gl-glass)",
          border: "1px solid var(--gl-edge)",
          boxShadow: "0 1px 2px var(--gl-drop)",
          color:
            tone === "dark" ? "#ffffff" : tone === "light" ? "#171717" : "var(--gl-foreground)",
          ...(snapshot
            ? {
                backdropFilter: "blur(12px) saturate(1.5)",
                WebkitBackdropFilter: "blur(12px) saturate(1.5)",
              }
            : null),
        }
      : {
          backgroundColor: customBackground
            ? undefined
            : "var(--gl-button-group-bg, #ffffff)",
          color: "var(--gl-button-group-color, #171717)",
          border: "none",
          // The snapshot glass draws its own shadow; the exact tier's
          // `.gl-glass` shadow stands. Before the glass draws, tinted is flat.
          ...(snapshot ? { boxShadow: "none" } : null),
        };

  return (
    <Frame
      ref={setHostRef}
      orientation={orientation}
      disabled={groupDisabled}
      loop={loop}
      dir={dir}
      data-glass-host={snapshot ? "" : undefined}
      data-glacia-snapshot={snapshot ? "component" : undefined}
      data-glass-tempo={tempo}
      className={cx("gl-button-group", !snapshot && "gl-glass", className)}
      data-orientation={orientation}
      data-size={size}
      data-variant={variant}
      data-material={material}
      // The engine writes data-glass-ready / data-glass-tone on the host, and
      // the tier itself is decided on the client: neither is server-known.
      suppressHydrationWarning
      style={{
        ...layout,
        position: "relative",
        isolation: "isolate",
        gap: 0,
        padding: bodies[size].pad,
        borderRadius: `var(--gl-button-group-radius, ${vertical ? `${bodies[size].stacked}px` : "999px"})`,
        fontWeight: 600,
        whiteSpace: "nowrap",
        userSelect: "none",
        WebkitUserSelect: "none",
        ...body,
        ...style,
      }}
      {...rest}
    >
      {/* The glass layer must be the host's first child (snapshot tier only;
          desktop Chrome refracts through `.gl-glass` instead). */}
      {snapshot ? (
        <GlassLayer material={material} tint={tint} optics={vertical ? STACKED : undefined} />
      ) : null}
      <GroupContext.Provider value={group}>{children}</GroupContext.Provider>
    </Frame>
  );
});

/**
 * Whether two things a button shows look the same: the same text, or the same
 * element with the same look (its type and key, what it is given that is plain
 * text or a number, an `icon` it is handed, and what is inside it). Handlers,
 * styles and other objects are made again on every render and say nothing
 * about the look: they are not read. (From the engine's GlassSwap, MIT.)
 */
function sameLook(a: ReactNode, b: ReactNode): boolean {
  if (Object.is(a, b)) return true;
  if (Array.isArray(a) && Array.isArray(b))
    return a.length === b.length && a.every((item, i) => sameLook(item, b[i]));
  if (!isValidElement(a) || !isValidElement(b)) return false;
  if (a.type !== b.type || a.key !== b.key) return false;
  const pa = a.props as Record<string, unknown>;
  const pb = b.props as Record<string, unknown>;
  for (const key of new Set([...Object.keys(pa), ...Object.keys(pb)])) {
    const x = pa[key];
    const y = pb[key];
    if (key === "children") {
      if (!sameLook(x as ReactNode, y as ReactNode)) return false;
    } else if (
      key === "icon" ||
      ((x === null || typeof x !== "object") && typeof x !== "function") ||
      ((y === null || typeof y !== "object") && typeof y !== "function")
    ) {
      if (!Object.is(x, y) && !(typeof x === "function" && typeof y === "function")) return false;
    }
  }
  return true;
}

/**
 * What an item says or shows, changing as it does in every glass button: when
 * it becomes something else, plain text comes in letter by letter, each letter
 * out of a blur and the dark, and anything else (an icon) rises in as one
 * piece out of a soft blur. Nothing plays for what was there from the start.
 * This is the engine's GlassSwap with its Tailwind classes and keyframes
 * spelled out inline (WAAPI), so it works in the exact tier too, where no
 * GlassLayer injects the engine's stylesheet.
 */
function SwapFace({
  children,
  size,
  tempo,
}: {
  children?: ReactNode;
  size: ButtonGroupSize;
  tempo?: ButtonGroupTempo;
}) {
  const [shown, setShown] = useState({ look: children, turn: 0 });
  const host = useRef<HTMLSpanElement>(null);
  // Several things side by side (an icon and a word) each change by
  // themselves, and stay the item's own children: its gap still lies between
  // them.
  const many = Array.isArray(children);
  // (Derived during render: the new look is on the screen in the same paint as
  // the change.)
  if (!many && !sameLook(shown.look, children))
    setShown({ look: children, turn: shown.turn + 1 });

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

  if (many)
    return (
      <>
        {children.map((child, i) => (
          <SwapFace key={i} size={size} tempo={tempo}>
            {child}
          </SwapFace>
        ))}
      </>
    );
  if (turn === 0 || children === null || children === undefined || typeof children === "boolean")
    return <>{children}</>;
  if (typeof children === "string" || typeof children === "number") {
    const text = String(children);
    return (
      <span ref={host} style={{ display: "inline-flex" }}>
        <span aria-hidden>
          {Array.from(text, (char, i) => (
            <span key={i} data-gl-letter="">
              {char}
            </span>
          ))}
        </span>
        <span className="gl-sr-only">{text}</span>
      </span>
    );
  }
  return (
    // `gl-button` only for its `> svg` icon sizing; the rest is reset inline.
    <span
      ref={host}
      className="gl-button"
      data-size={size === "md" ? undefined : size}
      style={{
        display: "inline-flex",
        height: "auto",
        padding: 0,
        gap: 0,
        background: "transparent",
        color: "inherit",
        fontSize: "inherit",
        cursor: "inherit",
      }}
    >
      {children}
    </span>
  );
}

/**
 * An icon that opens into its word, and back (the engine's GlassReveal, `keep`
 * mode, spelled out inline): the icon stays where it is and the word comes in
 * beside it, out of nothing. `--glass-open: 1` on anything around it keeps the
 * word shown whatever `shown` says.
 */
function RevealFace({
  word,
  shown,
  size,
  children,
}: {
  word: string;
  shown: boolean;
  size: ButtonGroupSize;
  children?: ReactNode;
}) {
  const text = useRef<HTMLSpanElement>(null);
  const [wide, setWide] = useState<number>();
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    const node = text.current;
    if (!node) return;
    // (The style's width, not the box on screen: a pressed button is scaled.)
    const measure = () => {
      const width = parseFloat(getComputedStyle(node).width);
      if (width > 0) setWide((was) => (was === width ? was : width));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const watch = new ResizeObserver(measure);
    watch.observe(node);
    return () => watch.disconnect();
  }, []);
  // How open it is: 1 when shown, or when the page says so (`--glass-open`).
  const open = `max(var(--glass-open, 0), ${shown ? 1 : 0})`;
  return (
    <span
      className="gl-button"
      data-size={size === "md" ? undefined : size}
      style={{
        display: "inline-flex",
        alignItems: "center",
        height: "auto",
        padding: 0,
        gap: 0,
        background: "transparent",
        color: "inherit",
        fontSize: "inherit",
        fontWeight: "inherit",
        cursor: "inherit",
      }}
    >
      {children}
      {/* Until the word is measured it is as wide as it is, or not there:
          right from the first paint. `interpolate-size: numeric-only`: once
          measured, the width goes from `auto` to a number without becoming a
          transition of its own on pages that allow keyword interpolation. */}
      <span
        aria-hidden={!shown}
        style={
          {
            display: "block",
            overflow: "hidden",
            interpolateSize: "numeric-only",
            transition: reduced
              ? "none"
              : `width ${REVEAL_MS}ms ${REVEAL_EASE}, opacity ${REVEAL_MS}ms ${REVEAL_EASE}`,
            ...(wide
              ? { width: `calc(${wide}px * ${open})`, opacity: open }
              : { maxWidth: `calc(999px * ${open})`, opacity: open }),
          } as CSSProperties
        }
      >
        {/* The space between the icon and the word is the word's own, so it
            opens with it: `--glass-gap`, else half an em. */}
        <span
          ref={text}
          style={{
            display: "block",
            width: "max-content",
            paddingInlineStart: "var(--glass-gap, 0.5em)",
            whiteSpace: "nowrap",
          }}
        >
          {word}
        </span>
      </span>
    </span>
  );
}

/** One action of the group: a plain button that lies in the group's glass. */
export const ButtonGroupItem: ForwardRefExoticComponent<
  ButtonGroupItemProps & RefAttributes<HTMLButtonElement>
> = /* @__PURE__ */ forwardRef<HTMLButtonElement, ButtonGroupItemProps>(function ButtonGroupItem(
  { children, asChild = false, reveal, className, type = "button", disabled, style, ...rest },
  ref,
) {
  const { size, disabled: groupDisabled, tempo } = useContext(GroupContext);
  const bar = useContext(BarContext);
  const snapshot = useSnapshotTier();
  const reduced = useReducedMotion();
  const isDisabled = Boolean(disabled || groupDisabled);
  const metric = items[size];

  // An icon whose word comes in beside it (`reveal`): square at rest, with its
  // padding once open (or wherever the page keeps the word shown,
  // `--glass-open`). The body grows with it and the bodies beside it are
  // pushed along, so their glass follows.
  const [open, setOpen] = useState(false);
  const closing = useRef(0);
  useEffect(() => () => window.clearTimeout(closing.current), []);
  const opening = reveal !== undefined && !asChild;
  const turn = (el: Element, next: boolean, after = 0) => {
    window.clearTimeout(closing.current);
    const go = () => {
      setOpen(next);
      // Only the snapshot glass needs telling it moved; the exact tier's lens
      // is a backdrop filter on the host and travels with it. (Calling
      // followGlass in the exact tier would wake the snapshot engine.)
      if (snapshot)
        followGlass(el.closest('[role="toolbar"]') ?? el.closest("[data-glass-host]") ?? el);
    };
    if (after) closing.current = window.setTimeout(go, after);
    else go();
  };

  // The focus ring the reference draws with a utility class, tracked here so
  // it can be an inline shadow: keyboard focus only, never a press.
  const [ring, setRing] = useState(false);

  const { onPointerEnter, onPointerLeave, onFocus, onBlur, onClick, ...plain } = rest;

  const handlers = {
    onPointerEnter: (event: PointerEvent<HTMLButtonElement>) => {
      onPointerEnter?.(event);
      if (opening) turn(event.currentTarget, true);
    },
    // (A finger leaves as it lifts: the word stays a moment, long enough to
    // be read.)
    onPointerLeave: (event: PointerEvent<HTMLButtonElement>) => {
      onPointerLeave?.(event);
      if (opening)
        turn(event.currentTarget, false, event.pointerType === "touch" ? TOUCH_HOLD : 0);
    },
    onFocus: (event: FocusEvent<HTMLButtonElement>) => {
      onFocus?.(event);
      const visible = event.currentTarget.matches(":focus-visible");
      setRing(visible);
      if (opening && visible) turn(event.currentTarget, true);
    },
    onBlur: (event: FocusEvent<HTMLButtonElement>) => {
      onBlur?.(event);
      setRing(false);
      if (opening) turn(event.currentTarget, false);
    },
    onClick: (event: MouseEvent<HTMLButtonElement>) => {
      // A disabled item in the toolbar stays reachable, so it must swallow
      // its own activation (Enter, Space, a programmatic click) instead of
      // relying on the `disabled` attribute, which would drop it from the
      // roving focus order altogether.
      if (isDisabled) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      onClick?.(event);
    },
  };

  // No fill of its own, under the pointer either: the glass answers for the
  // whole group. `gl-button` is carried only for its `> svg` icon sizing
  // (the icon metrics are pinned through its variables); every other
  // `.gl-button` rule is overridden inline.
  const itemStyle: CSSProperties = {
    display: "inline-flex",
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
    height: metric.height,
    minWidth: metric.minWidth,
    gap: metric.gap,
    paddingInline: opening
      ? `calc(${metric.pad}px * max(var(--glass-open, 0), ${open ? 1 : 0}))`
      : metric.pad,
    paddingBlock: 0,
    border: "none",
    borderRadius: 999,
    background: "transparent",
    color: "inherit",
    fontFamily: "inherit",
    fontSize: metric.fontSize,
    fontWeight: "inherit",
    lineHeight: 1,
    whiteSpace: "nowrap",
    cursor: isDisabled ? "default" : "pointer",
    outline: "none",
    touchAction: "manipulation",
    WebkitTapHighlightColor: "transparent",
    userSelect: "none",
    WebkitUserSelect: "none",
    ...(opening
      ? {
          transition: reduced ? "none" : `padding ${REVEAL_MS}ms ${REVEAL_EASE}`,
          ["--glass-gap" as string]: `${metric.gap}px`,
        }
      : null),
    ["--gl-icon-sm" as string]: "14px",
    ["--gl-icon-md" as string]: "16px",
    ["--gl-icon-lg" as string]: "18px",
    ...style,
    ...(isDisabled ? { opacity: style?.opacity ?? 0.4, pointerEvents: "none" as const } : null),
    ...(ring ? { boxShadow: "inset 0 0 0 2px #3291ff" } : null),
  };

  const classes = cx("gl-button", "gl-button-group-item", className);
  const face = opening ? (
    <RevealFace word={reveal} shown={open} size={size}>
      {children}
    </RevealFace>
  ) : (
    <SwapFace size={size} tempo={tempo}>
      {children}
    </SwapFace>
  );

  const reach = {
    ...(opening ? { "aria-label": reveal } : null),
    ...plain,
    ...(bar
      ? {
          "aria-disabled": isDisabled || undefined,
          "data-disabled": isDisabled ? "" : undefined,
        }
      : { disabled: isDisabled }),
    style: itemStyle,
    ...handlers,
  };

  // In a group it is an item of the toolbar: the arrow keys reach it, and it
  // holds the tab stop when it was focused last. A link stays a link. (The
  // child's own classes are merged in.)
  if (bar) {
    return (
      <RadixToolbar.Button
        ref={ref}
        asChild={asChild}
        type={asChild ? undefined : type}
        className={classes}
        data-size={size === "md" ? undefined : size}
        {...reach}
      >
        {asChild ? (Children.only(children) as ReactElement) : face}
      </RadixToolbar.Button>
    );
  }
  // On its own, outside any group: a plain button.
  if (asChild) {
    const child = Children.only(children) as ReactElement<{
      className?: string;
      style?: CSSProperties;
      onFocus?: (event: FocusEvent<HTMLButtonElement>) => void;
      onBlur?: (event: FocusEvent<HTMLButtonElement>) => void;
      onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
    }>;
    return cloneElement(child, {
      ...reach,
      ref,
      className: cx(classes, child.props.className),
      style: { ...itemStyle, ...child.props.style },
      onFocus: (event: FocusEvent<HTMLButtonElement>) => {
        child.props.onFocus?.(event);
        handlers.onFocus(event);
      },
      onBlur: (event: FocusEvent<HTMLButtonElement>) => {
        child.props.onBlur?.(event);
        handlers.onBlur(event);
      },
      onClick: (event: MouseEvent<HTMLButtonElement>) => {
        if (isDisabled) {
          event.preventDefault();
          event.stopPropagation();
          return;
        }
        child.props.onClick?.(event);
        onClick?.(event);
      },
    } as Record<string, unknown>);
  }
  return (
    <button
      ref={ref}
      type={type}
      className={classes}
      data-size={size === "md" ? undefined : size}
      {...reach}
    >
      {face}
    </button>
  );
});

/** A hairline between two items. It turns with the group. */
export const ButtonGroupSeparator: ForwardRefExoticComponent<
  ButtonGroupSeparatorProps & RefAttributes<HTMLSpanElement>
> = /* @__PURE__ */ forwardRef<HTMLSpanElement, ButtonGroupSeparatorProps>(
  function ButtonGroupSeparator({ className, style, ...rest }, ref) {
    const { size, vertical } = useContext(GroupContext);
    return (
      <span
        ref={ref}
        role="separator"
        aria-orientation={vertical ? "horizontal" : "vertical"}
        className={cx("gl-button-group-separator", className)}
        style={{
          flexShrink: 0,
          background: "currentColor",
          opacity: 0.2,
          ...(vertical
            ? { height: 1, marginInline: 10, marginBlock: 2, alignSelf: "stretch" }
            : { width: 1, height: rules[size], marginInline: 2, alignSelf: "center" }),
          ...style,
        }}
        {...rest}
      />
    );
  },
);

/** Text that is not a button: a unit, a count, a label for the items next to it. */
export const ButtonGroupText: ForwardRefExoticComponent<
  ButtonGroupTextProps & RefAttributes<HTMLSpanElement>
> = /* @__PURE__ */ forwardRef<HTMLSpanElement, ButtonGroupTextProps>(function ButtonGroupText(
  { className, style, children, ...rest },
  ref,
) {
  const { size } = useContext(GroupContext);
  const metric = items[size];
  return (
    <span
      ref={ref}
      className={cx("gl-button", "gl-button-group-text", className)}
      data-size={size === "md" ? undefined : size}
      style={{
        display: "inline-flex",
        flexShrink: 0,
        alignItems: "center",
        justifyContent: "center",
        height: metric.height,
        minWidth: metric.minWidth,
        gap: metric.gap,
        paddingInline: metric.pad,
        paddingBlock: 0,
        background: "transparent",
        color: "inherit",
        fontSize: metric.fontSize,
        fontWeight: 500,
        lineHeight: 1,
        whiteSpace: "nowrap",
        opacity: 0.7,
        cursor: "default",
        ["--gl-icon-sm" as string]: "14px",
        ["--gl-icon-md" as string]: "16px",
        ["--gl-icon-lg" as string]: "18px",
        ...style,
      }}
      {...rest}
    >
      {children}
    </span>
  );
});
