import {
  forwardRef,
  type ElementRef,
  type ComponentPropsWithoutRef,
} from "react";
import { Collapsible as CollapsiblePrimitive } from "radix-ui";
import { cx } from "./internal/cx";
import { useRefraction } from "./internal/refraction";
import { useImperativeHandle, useRef } from "react";

/* The root is the surface, as AccordionItem is: standard glass
   (var(--gl-glass) via .gl-glass, same material as Card) on the stack
   radius, clipped to the curve. It used to be the bare Radix root with no
   glass at all, so it rendered far lighter than every other surface and
   only whatever border the caller added showed. Caller className/style
   still apply on top. */
export const Collapsible = forwardRef<
  ElementRef<typeof CollapsiblePrimitive.Root>,
  ComponentPropsWithoutRef<typeof CollapsiblePrimitive.Root>
>(function Collapsible({ className, style, ...props }, ref) {
  const innerRef = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => innerRef.current as never);
  useRefraction(innerRef);
  return (
    <CollapsiblePrimitive.Root
      ref={innerRef}
      className={cx("gl-glass gl-collapsible", className)}
      style={{
        color: "var(--gl-foreground)",
        borderRadius: "var(--gl-stack-radius)",
        overflow: "hidden",
        ...style,
      }}
      {...props}
    />
  );
});

export const CollapsibleTrigger = forwardRef<
  ElementRef<typeof CollapsiblePrimitive.Trigger>,
  ComponentPropsWithoutRef<typeof CollapsiblePrimitive.Trigger>
>(function CollapsibleTrigger({ className, children, ...props }, ref) {
  return (
    <CollapsiblePrimitive.Trigger
      ref={ref}
      className={cx("gl-collapsible-trigger", className)}
      {...props}
    >
      {children}
    </CollapsiblePrimitive.Trigger>
  );
});

export const CollapsibleContent = forwardRef<
  ElementRef<typeof CollapsiblePrimitive.Content>,
  ComponentPropsWithoutRef<typeof CollapsiblePrimitive.Content>
>(function CollapsibleContent({ className, children, ...props }, ref) {
  return (
    <CollapsiblePrimitive.Content
      ref={ref}
      className={cx("gl-collapsible-content", className)}
      {...props}
    >
      {children}
    </CollapsiblePrimitive.Content>
  );
});
