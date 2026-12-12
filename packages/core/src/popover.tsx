import {
  forwardRef,
  useCallback,
  useRef,
  type CSSProperties,
  type ComponentPropsWithoutRef,
  type ElementRef,
  type Ref,
} from "react";
import { Popover as RadixPopover } from "radix-ui";
import { cx } from "./internal/cx";

export const Popover = RadixPopover.Root;
export const PopoverTrigger = RadixPopover.Trigger;

/**
 * Cumulative CSS `zoom` on an element and its ancestors.
 *
 * `zoom` is not inherited as a computed value (each element reports only its
 * own), so the rendering scale is the product up the tree. Returns 1 when
 * nothing is zoomed, which is the common case for library consumers.
 */
export function effectiveZoom(element: Element | null): number {
  if (!element || typeof window === "undefined") return 1;
  let zoom = 1;
  for (let node: Element | null = element; node; node = node.parentElement) {
    const own = parseFloat(window.getComputedStyle(node).zoom);
    if (Number.isFinite(own) && own > 0) zoom *= own;
  }
  return zoom;
}

/**
 * Keeps a Radix popper anchored to its trigger under CSS `zoom`.
 *
 * Root cause of every offset menu on the docs site (html { zoom: 1.1 }):
 * Floating UI measures the trigger with getBoundingClientRect(), which
 * reports already-zoomed viewport pixels, then writes that coordinate as a
 * transform on Radix's fixed popper wrapper. The wrapper lives inside the
 * zoomed root, so the browser zooms the transform a second time and the
 * panel lands 10% of its distance from the top-left corner too far down
 * and to the right.
 *
 * The correction counter-zooms the wrapper (1/z, so its transform renders
 * 1:1 in viewport pixels and lands exactly on the measured anchor) and
 * re-zooms the content itself (z, so the panel keeps the same visual size
 * and type scale as the trigger). Net content zoom is unchanged, so
 * Floating UI's size/collision measurements stay valid. With no zoom
 * anywhere this is a no-op.
 *
 * Applied from the ref callback, which React runs before layout effects,
 * so Floating UI's first measurement already sees the corrected tree.
 * `--gl-popper-zoom` is published on the content so viewport-derived
 * lengths (the --radix-popper-available-* vars, also in zoomed pixels) can
 * be divided back into local pixels where they are consumed.
 */
export function usePopperZoomRef<T extends HTMLElement>(
  forwardedRef: Ref<T> | undefined,
): (node: T | null) => void {
  const forwarded = useRef(forwardedRef);
  forwarded.current = forwardedRef;
  const applied = useRef<{
    node: T;
    wrapper: HTMLElement;
    wrapperZoom: string;
    contentZoom: string;
  } | null>(null);

  return useCallback((node: T | null) => {
    const ref = forwarded.current;
    if (typeof ref === "function") {
      (ref as (instance: T | null) => void)(node);
    } else if (ref && typeof ref === "object") {
      (ref as { current: T | null }).current = node;
    }

    if (!node) {
      const previous = applied.current;
      if (previous) {
        previous.wrapper.style.zoom = previous.wrapperZoom;
        previous.node.style.zoom = previous.contentZoom;
        previous.node.style.removeProperty("--gl-popper-zoom");
        applied.current = null;
      }
      return;
    }

    const wrapper = node.parentElement;
    if (!wrapper?.hasAttribute("data-radix-popper-content-wrapper")) return;
    if (applied.current?.node === node) return;

    const zoom = effectiveZoom(wrapper);
    if (Math.abs(zoom - 1) < 0.001) return;

    const userZoom = parseFloat(node.style.zoom);
    applied.current = {
      node,
      wrapper,
      wrapperZoom: wrapper.style.zoom,
      contentZoom: node.style.zoom,
    };
    wrapper.style.zoom = String(1 / zoom);
    node.style.zoom = String(zoom * (Number.isFinite(userZoom) && userZoom > 0 ? userZoom : 1));
    node.style.setProperty("--gl-popper-zoom", String(zoom));

    // Floating UI's shift middleware does not clamp under the counter-zoom
    // (a context menu opened near the right edge on a phone ran 5px past
    // it), so clamp horizontally once it has positioned: the wrapper is
    // counter-zoomed, so its transform is in viewport pixels 1:1.
    const clamp = () => {
      if (!node.isConnected) return;
      const rect = node.getBoundingClientRect();
      const overflowRight = rect.right - (window.innerWidth - 8);
      const overflowLeft = 8 - rect.left;
      const shift = overflowRight > 0 ? -overflowRight : overflowLeft > 0 ? overflowLeft : 0;
      if (!shift) return;
      const match = /translate\((-?[\d.]+)px,\s*(-?[\d.]+)px\)/.exec(wrapper.style.transform);
      if (!match || match[1] === undefined || match[2] === undefined) return;
      wrapper.style.transform = `translate(${parseFloat(match[1]) + shift}px, ${match[2]}px)`;
    };
    requestAnimationFrame(clamp);
    window.setTimeout(clamp, 60);
  }, []);
}

/**
 * Caps a popper panel at the space Floating UI says is available, so it
 * flips/shrinks/scrolls inside the viewport instead of running off it.
 * The available-* vars are zoomed viewport pixels; dividing by
 * --gl-popper-zoom (set by usePopperZoomRef) converts them to the local
 * pixels this element's own zoom will render at the intended size.
 */
export const popperViewportStyle: CSSProperties = {
  maxWidth:
    "calc(var(--radix-popper-available-width, 100vw) / var(--gl-popper-zoom, 1))",
  maxHeight:
    "calc(var(--radix-popper-available-height, 100vh) / var(--gl-popper-zoom, 1))",
  overflowY: "auto",
};

/**
 * A positioning anchor that is not a visible control.
 *
 * `Anchor` renders a real element, so exporting it raw put a second marker on
 * screen next to the trigger — the "two arrows" bug. It is display: none here,
 * which is what an anchor is for: it marks a point for the popover to line up
 * with, and nothing else.
 */
export const PopoverAnchor = forwardRef<
  ElementRef<typeof RadixPopover.Anchor>,
  ComponentPropsWithoutRef<typeof RadixPopover.Anchor>
>(function PopoverAnchor({ className, ...props }, ref) {
  return (
    <RadixPopover.Anchor
      ref={ref}
      className={cx("gl-popover-anchor", className)}
      {...props}
    />
  );
});

export const PopoverContent = forwardRef<
  ElementRef<typeof RadixPopover.Content>,
  ComponentPropsWithoutRef<typeof RadixPopover.Content>
>(function PopoverContent(
  { className, align = "center", sideOffset = 6, collisionPadding = 8, style, children, ...props },
  ref,
) {
  const zoomRef = usePopperZoomRef(ref);
  return (
    <RadixPopover.Portal>
      <RadixPopover.Content
        ref={zoomRef}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        style={{ ...popperViewportStyle, ...style }}
        className={cx("gl-glass gl-popover-content", className)}
        {...props}
      >
        {children}
      </RadixPopover.Content>
    </RadixPopover.Portal>
  );
});
