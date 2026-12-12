import {
  forwardRef,
  type ElementRef,
  type ComponentPropsWithoutRef,
} from "react";
import { HoverCard as HoverCardPrimitive } from "radix-ui";
import { cx } from "./internal/cx";
import { popperViewportStyle, usePopperZoomRef } from "./popover";

export const HoverCard = HoverCardPrimitive.Root;
export const HoverCardTrigger = HoverCardPrimitive.Trigger;
export const HoverCardPortal = HoverCardPrimitive.Portal;

export const HoverCardContent = forwardRef<
  ElementRef<typeof HoverCardPrimitive.Content>,
  ComponentPropsWithoutRef<typeof HoverCardPrimitive.Content>
>(
  function HoverCardContent(
    {
      className,
      align = "center",
      sideOffset = 6,
      collisionPadding = 8,
      style,
      children,
      ...props
    },
    ref,
  ) {
    const zoomRef = usePopperZoomRef(ref);
    return (
      <HoverCardPrimitive.Portal>
        <HoverCardPrimitive.Content
          ref={zoomRef}
          align={align}
          sideOffset={sideOffset}
          collisionPadding={collisionPadding}
          style={{ ...popperViewportStyle, maxWidth: "calc((100vw - 16px) / var(--gl-popper-zoom, 1))", ...style }}
          className={cx("gl-glass gl-hover-card-content", className)}
          {...props}
        >
          {children}
        </HoverCardPrimitive.Content>
      </HoverCardPrimitive.Portal>
    );
  },
);
