import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type ElementRef,
} from "react";
import { ScrollArea as RadixScrollArea } from "radix-ui";
import { cx } from "./internal/cx";

export const ScrollArea = forwardRef<
  ElementRef<typeof RadixScrollArea.Root>,
  ComponentPropsWithoutRef<typeof RadixScrollArea.Root> & { variant?: "glass" | "plain" }
>(function ScrollArea({ className, style, variant = "glass", children, ...props }, ref) {
  return (
    <RadixScrollArea.Root
      ref={ref}
      className={cx("gl-scroll-area", variant === "glass" && "gl-glass", className)}
      style={{
        // .gl-scroll-area has no radius in the stylesheet, so the glass was
        // square unless the caller remembered one, and .gl-glass's inset
        // edge shadow drew a hard outline around the curve. The glass root
        // carries the standard curve itself (caller style still wins) and
        // drops the inset outline, keeping only the soft drop shadow; the
        // rim engine paints the edge light when it fits the lens.
        ...(variant === "glass"
          ? {
              borderRadius: "var(--gl-stack-radius)",
              boxShadow: "0 1px 3px var(--gl-drop)",
            }
          : null),
        ...style,
      }}
      {...props}
    >
      <RadixScrollArea.Viewport
        className="gl-scroll-viewport"
        style={{ borderRadius: "inherit" }}
      >
        {children}
      </RadixScrollArea.Viewport>
      <ScrollBar />
      <RadixScrollArea.Corner />
    </RadixScrollArea.Root>
  );
});

export const ScrollBar = forwardRef<
  ElementRef<typeof RadixScrollArea.ScrollAreaScrollbar>,
  ComponentPropsWithoutRef<typeof RadixScrollArea.ScrollAreaScrollbar>
>(function ScrollBar({ className, orientation = "vertical", ...props }, ref) {
  return (
    <RadixScrollArea.ScrollAreaScrollbar
      ref={ref}
      orientation={orientation}
      className={cx(
        "gl-scrollbar",
        orientation === "vertical" ? "gl-scrollbar-v" : "gl-scrollbar-h",
        className,
      )}
      {...props}
    >
      <RadixScrollArea.ScrollAreaThumb className="gl-glass gl-scrollbar-thumb" />
    </RadixScrollArea.ScrollAreaScrollbar>
  );
});
