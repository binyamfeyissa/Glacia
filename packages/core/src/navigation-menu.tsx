import {
  forwardRef,
  type ElementRef,
  type ComponentPropsWithoutRef,
} from "react";
import { NavigationMenu as NavigationMenuPrimitive } from "radix-ui";
import { cx } from "./internal/cx";

/**
 * State-driven rules that inline styles cannot express (open chevron,
 * link hover/active, content motion). Kept in this file so the component
 * carries its own glass standard; selectors are namespaced to the
 * gl-navigation-menu classes and duplicate tags are harmless.
 */
const navigationMenuStyles = `
.gl-navigation-menu-trigger:focus-visible {
  outline: none;
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--gl-foreground) 35%, transparent);
}
.gl-navigation-menu-trigger:active { transform: scale(0.97); }
.gl-navigation-menu-trigger .gl-nav-chevron {
  display: inline-flex;
  opacity: 0.65;
  transition: transform 180ms ease, opacity 180ms ease;
}
.gl-navigation-menu-trigger[data-state="open"] .gl-nav-chevron {
  transform: rotate(180deg);
  opacity: 1;
}
.gl-navigation-menu-content[data-motion] {
  animation: gl-nav-content-in 180ms ease;
}
@keyframes gl-nav-content-in {
  from { opacity: 0; transform: translateY(-4px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
.gl-navigation-menu-link:hover,
.gl-navigation-menu-link:focus-visible {
  background: var(--gl-selection);
  outline: none;
}
.gl-navigation-menu-link[data-active] {
  background: var(--gl-selection);
  font-weight: 600;
}
.gl-navigation-menu-link:active { transform: scale(0.99); }
.gl-navigation-menu-indicator-arrow {
  width: 10px;
  height: 10px;
  margin-inline: auto;
  transform: rotate(45deg);
  border-radius: 2px;
  background: var(--gl-glass);
  box-shadow: inset 0 0 0 0.5px var(--gl-edge);
}
@media (prefers-reduced-motion: reduce) {
  .gl-navigation-menu-content[data-motion] { animation: none; }
  .gl-navigation-menu-trigger .gl-nav-chevron { transition: none; }
}
`;

export const NavigationMenu = forwardRef<
  ElementRef<typeof NavigationMenuPrimitive.Root>,
  ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Root>
>(function NavigationMenu({ className, children, ...props }, ref) {
  return (
    <NavigationMenuPrimitive.Root
      ref={ref}
      className={cx("gl-navigation-menu", className)}
      {...props}
    >
      <style>{navigationMenuStyles}</style>
      {children}
      <NavigationMenuViewport />
    </NavigationMenuPrimitive.Root>
  );
});

export const NavigationMenuList = forwardRef<
  ElementRef<typeof NavigationMenuPrimitive.List>,
  ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.List>
>(function NavigationMenuList({ className, style, ...props }, ref) {
  return (
    <NavigationMenuPrimitive.List
      ref={ref}
      className={cx("gl-glass gl-navigation-menu-list", className)}
      style={{
        borderRadius: 999,
        padding: 4,
        gap: 2,
        boxShadow:
          "inset 0 0 0 0.5px var(--gl-edge), 0 8px 24px var(--gl-shadow)",
        ...style,
      }}
      {...props}
    />
  );
});

export const NavigationMenuItem = NavigationMenuPrimitive.Item;

export const NavigationMenuTrigger = forwardRef<
  ElementRef<typeof NavigationMenuPrimitive.Trigger>,
  ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Trigger>
>(function NavigationMenuTrigger({ className, style, children, ...props }, ref) {
  return (
    <NavigationMenuPrimitive.Trigger
      ref={ref}
      className={cx("gl-navigation-menu-trigger", className)}
      style={{
        borderRadius: 999,
        padding: "7px 14px",
        gap: 6,
        transition:
          "background-color 140ms ease, color 140ms ease, transform 140ms ease, box-shadow 140ms ease",
        ...style,
      }}
      {...props}
    >
      {children}
      <span className="gl-nav-chevron" aria-hidden="true">
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path d="M2.5 3.5L5 6L7.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </span>
    </NavigationMenuPrimitive.Trigger>
  );
});

export const NavigationMenuContent = forwardRef<
  ElementRef<typeof NavigationMenuPrimitive.Content>,
  ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Content>
>(function NavigationMenuContent({ className, style, ...props }, ref) {
  return (
    <NavigationMenuPrimitive.Content
      ref={ref}
      // No gl-glass here: the viewport is the single glass panel. Glass on
      // both layers double-tinted the panel into a dull opaque slab.
      className={cx("gl-navigation-menu-content", className)}
      style={{
        minWidth: 220,
        padding: 16,
        color: "var(--gl-foreground)",
        ...style,
      }}
      {...props}
    />
  );
});

export const NavigationMenuLink = forwardRef<
  ElementRef<typeof NavigationMenuPrimitive.Link>,
  ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Link>
>(function NavigationMenuLink({ className, style, ...props }, ref) {
  return (
    <NavigationMenuPrimitive.Link
      ref={ref}
      className={cx("gl-navigation-menu-link", className)}
      style={{
        display: "block",
        padding: "10px 12px",
        borderRadius: 14,
        color: "inherit",
        textDecoration: "none",
        lineHeight: 1.4,
        transition: "background-color 130ms ease, transform 130ms ease",
        ...style,
      }}
      {...props}
    />
  );
});

export const NavigationMenuViewport = forwardRef<
  ElementRef<typeof NavigationMenuPrimitive.Viewport>,
  ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Viewport>
>(function NavigationMenuViewport({ className, style, ...props }, ref) {
  return (
    <div className="gl-navigation-menu-viewport-wrapper">
      <NavigationMenuPrimitive.Viewport
        ref={ref}
        className={cx("gl-glass gl-navigation-menu-viewport", className)}
        style={{
          borderRadius: 20,
          maxWidth: "calc(100vw - 32px)",
          // A touch more translucent than a plain glass slab, with the
          // library's inset edge and a real drop shadow.
          backgroundColor:
            "color-mix(in srgb, var(--gl-glass) 88%, transparent)",
          boxShadow:
            "inset 0 0 0 0.5px var(--gl-edge), 0 18px 44px var(--gl-shadow)",
          transformOrigin: "top center",
          ...style,
        }}
        {...props}
      />
    </div>
  );
});

export const NavigationMenuIndicator = forwardRef<
  ElementRef<typeof NavigationMenuPrimitive.Indicator>,
  ComponentPropsWithoutRef<typeof NavigationMenuPrimitive.Indicator>
>(function NavigationMenuIndicator({ className, ...props }, ref) {
  return (
    <NavigationMenuPrimitive.Indicator
      ref={ref}
      className={cx("gl-navigation-menu-indicator", className)}
      {...props}
    >
      <div className="gl-navigation-menu-indicator-arrow" />
    </NavigationMenuPrimitive.Indicator>
  );
});
