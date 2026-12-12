import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ForwardRefExoticComponent,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type RefAttributes,
} from "react";

import { cx } from "./internal/cx";

export interface ToolbarItem {
  /** Icon to display. */
  icon: ReactNode;
  /** Accessible label. */
  label: string;
  /** Called on press. */
  onPress?: () => void;
  /**
   * Whether the item is currently active / selected.
   *
   * Giving an item an `active` value (or `toggle`) makes it a toggle: it
   * reports `aria-pressed` and flips its own pressed state on every press.
   * If the caller also flips `active` in response to `onPress`, that value
   * wins; if the caller leaves it unchanged, the toolbar's own state stands,
   * so a toggle can never look stuck on.
   */
  active?: boolean;
  /**
   * Make the item a toggle (Bold, Italic, …) even when it starts inactive
   * and no `active` value is passed. Items that are neither `toggle` nor
   * given `active` are plain actions (Undo, Redo, Share, …).
   */
  toggle?: boolean;
  /** Disable the item. */
  disabled?: boolean;
}

export interface ToolbarProps extends HTMLAttributes<HTMLDivElement> {
  /** Items shown in the toolbar. */
  items: ToolbarItem[];
  /** Accessible name for the toolbar. */
  "aria-label": string;
}

/**
 * A Liquid Glass toolbar — sits at the bottom of a view above the tab bar.
 *
 * Each item is a glass button with an icon. Tapping one calls its `onPress`.
 *
 * Why this is not just `active` rendered straight through: the demo (and any
 * caller like it) passed `active: true` with a no-op `onPress` for Bold, so
 * the button rendered pressed forever and pressing it changed nothing — the
 * reported bug. The component was purely presentational and the caller never
 * updated the prop. Toggles therefore keep their own pressed state, seeded
 * from `active`, flip it on press, and only defer to the prop when the
 * caller actually changes it. Actions get a brief pressed flash so every
 * button visibly answers a press, and the rail follows the toolbar keyboard
 * pattern (one tab stop, arrow keys move between items).
 */
export const Toolbar: ForwardRefExoticComponent<ToolbarProps & RefAttributes<HTMLDivElement>> = forwardRef<
  HTMLDivElement,
  ToolbarProps
>(function Toolbar({ items, className, onKeyDown, ...props }, forwardedRef) {
  // Pressed state per toggle, keyed by label so it survives re-renders with
  // a fresh items array (the usual inline-array call site).
  const [pressed, setPressed] = useState<Record<string, boolean>>({});
  // The `active` value last seen from the caller, per label. A change here
  // means the caller is driving the toggle, so their value is adopted; an
  // unchanged prop means our own flip stands.
  const lastActiveProp = useRef<Record<string, boolean | undefined>>({});
  // The action item currently flashing its pressed state, if any.
  const [flashing, setFlashing] = useState<string | null>(null);
  const flashTimer = useRef<number | undefined>(undefined);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [focusIndex, setFocusIndex] = useState(0);

  useEffect(() => {
    let changed = false;
    const next = { ...pressed };
    for (const item of items) {
      if (item.active === undefined) continue;
      if (lastActiveProp.current[item.label] !== item.active) {
        lastActiveProp.current[item.label] = item.active;
        if (next[item.label] !== item.active) {
          next[item.label] = item.active;
          changed = true;
        }
      }
    }
    if (changed) setPressed(next);
    // `pressed` is read for the comparison only; re-running on its change
    // would fight the flip that a press just made.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  useEffect(() => () => window.clearTimeout(flashTimer.current), []);

  const isToggle = (item: ToolbarItem) => item.toggle === true || item.active !== undefined;
  const isPressed = (item: ToolbarItem) =>
    pressed[item.label] ?? item.active ?? false;

  const press = (item: ToolbarItem) => {
    if (item.disabled) return;
    if (isToggle(item)) {
      setPressed((prev) => ({ ...prev, [item.label]: !(prev[item.label] ?? item.active ?? false) }));
    } else {
      // Actions (Undo, Redo, Share) have no lasting state, so they flash
      // the pressed look briefly — a press must always be visible, even
      // when the caller's handler does nothing observable.
      setFlashing(item.label);
      window.clearTimeout(flashTimer.current);
      flashTimer.current = window.setTimeout(() => setFlashing(null), 180);
    }
    item.onPress?.();
  };

  const moveFocus = (from: number, direction: 1 | -1) => {
    for (let step = 1; step <= items.length; step++) {
      const index = (from + direction * step + items.length * step) % items.length;
      if (!items[index]?.disabled) {
        setFocusIndex(index);
        buttonRefs.current[index]?.focus();
        return;
      }
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    const current = buttonRefs.current.findIndex((el) => el === document.activeElement);
    if (current < 0) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      moveFocus(current, 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveFocus(current, -1);
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const order = items.map((_, i) => i);
      if (event.key === "End") order.reverse();
      const index = order.find((i) => !items[i]?.disabled);
      if (index !== undefined) {
        setFocusIndex(index);
        buttonRefs.current[index]?.focus();
      }
    }
  };

  // The roving tab stop must land on an enabled item even if the item list
  // shrank or the focused item became disabled.
  const tabStop = items[focusIndex] && !items[focusIndex].disabled
    ? focusIndex
    : items.findIndex((item) => !item.disabled);

  return (
    <div
      ref={forwardedRef}
      role="toolbar"
      aria-orientation="horizontal"
      className={cx("gl-glass gl-toolbar", className)}
      onKeyDown={handleKeyDown}
      {...props}
    >
      {items.map((item, index) => {
        const toggle = isToggle(item);
        const active = toggle ? isPressed(item) : flashing === item.label;
        return (
          <button
            key={`${item.label}-${index}`}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            className={cx("gl-toolbar-item", active && "gl-toolbar-item-active")}
            style={{
              // The glass overlay must never swallow the press, and a tap
              // must not wait on double-tap zoom or select the glyph.
              position: "relative",
              zIndex: 1,
              touchAction: "manipulation",
              WebkitTapHighlightColor: "transparent",
              userSelect: "none",
              WebkitUserSelect: "none",
              cursor: item.disabled ? "default" : "pointer",
            }}
            onClick={() => press(item)}
            onFocus={() => setFocusIndex(index)}
            disabled={item.disabled}
            aria-label={item.label}
            title={item.label}
            aria-pressed={toggle ? isPressed(item) : undefined}
            data-active={active ? "" : undefined}
            tabIndex={index === tabStop ? 0 : -1}
          >
            {item.icon}
          </button>
        );
      })}
    </div>
  );
});
