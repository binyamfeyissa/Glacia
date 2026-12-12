import {
  forwardRef,
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  useId,
  useEffect,
  type ForwardRefExoticComponent,
  type RefAttributes,
  type ReactNode,
} from "react";
import { cx } from "./internal/cx";
import { useRefraction } from "./internal/refraction";
import { effectiveZoom } from "./popover";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export interface ComboboxOption {
  value: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface ComboboxProps {
  options: ComboboxOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  emptyMessage?: string;
  "aria-label"?: string;
}

export const Combobox: ForwardRefExoticComponent<
  ComboboxProps & RefAttributes<HTMLDivElement>
> = /* @__PURE__ */ forwardRef<HTMLDivElement, ComboboxProps>(
  function Combobox(
    {
      options,
      value: controlledValue,
      defaultValue = "",
      onChange,
      placeholder = "Select option...",
      disabled = false,
      className,
      emptyMessage = "No results found",
      "aria-label": ariaLabel,
    },
    ref
  ) {
    const listboxId = useId();
    const [open, setOpen] = useState(false);
    const [selectedValue, setSelectedValue] = useState(controlledValue ?? defaultValue);
    const [search, setSearch] = useState("");
    const [highlightIndex, setHighlightIndex] = useState(0);
    const [searchFocused, setSearchFocused] = useState(false);
    // Where the dropdown fits: flipped above the trigger when there is not
    // room below, capped to the available height (the options scroll), and
    // nudged sideways so it never runs off the viewport edge.
    const [placement, setPlacement] = useState<{
      up: boolean;
      maxHeight: number;
      shift: number;
    } | null>(null);

    const containerRef = useRef<HTMLDivElement>(null);
    const setContainerRef = useCallback(
      (node: HTMLDivElement | null) => {
        containerRef.current = node;
        if (typeof ref === "function") {
          (ref as (instance: HTMLDivElement | null) => void)(node);
        } else if (ref && typeof ref === "object") {
          (ref as { current: HTMLDivElement | null }).current = node;
        }
      },
      [ref],
    );
    const inputRef = useRef<HTMLInputElement>(null);
    const popoverRef = useRef<HTMLDivElement>(null);

    useRefraction(popoverRef);

    useEffect(() => {
      if (controlledValue !== undefined) {
        setSelectedValue(controlledValue);
      }
    }, [controlledValue]);

    const filtered = options.filter((opt) =>
      opt.label.toLowerCase().includes(search.toLowerCase())
    );

    const selectedOption = options.find((opt) => opt.value === selectedValue);

    const handleSelect = (val: string) => {
      setSelectedValue(val);
      onChange?.(val);
      setOpen(false);
      setSearch("");
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (!open) {
        if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setOpen(true);
        }
        return;
      }

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlightIndex((prev) => (prev + 1) % Math.max(1, filtered.length));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlightIndex((prev) => (prev - 1 + filtered.length) % Math.max(1, filtered.length));
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (filtered[highlightIndex] && !filtered[highlightIndex].disabled) {
          handleSelect(filtered[highlightIndex].value);
        }
      } else if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
      }
    };

    // Close on click outside
    useEffect(() => {
      if (!open) return;
      const handleClickOutside = (e: MouseEvent) => {
        if (
          containerRef.current &&
          !containerRef.current.contains(e.target as Node)
        ) {
          setOpen(false);
        }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [open]);

    // Fit the dropdown inside the viewport. Rects and innerWidth/Height are
    // zoomed viewport pixels; the dropdown is positioned in local pixels
    // inside the (possibly zoomed) page, so divide by the effective zoom
    // before comparing with its local max-height.
    useIsoLayoutEffect(() => {
      if (!open) {
        setPlacement(null);
        return;
      }
      const measure = () => {
        const container = containerRef.current;
        if (!container) return;
        const rect = container.getBoundingClientRect();
        const zoom = effectiveZoom(container) || 1;
        const margin = 8;
        const gap = 6;
        const desired = 240;
        // Bounds are the viewport intersected with every clipping ancestor
        // (a preview stage, a scroll container, a card with overflow
        // hidden), so the dropdown fits inside the box it visually lives
        // in, not just inside the window.
        let boundTop = 0;
        let boundBottom = window.innerHeight;
        let boundLeft = 0;
        let boundRight = window.innerWidth;
        for (
          let node = container.parentElement;
          node;
          node = node.parentElement
        ) {
          const style = window.getComputedStyle(node);
          const clips = (value: string) =>
            value === "hidden" || value === "clip" || value === "auto" || value === "scroll";
          if (!clips(style.overflowY) && !clips(style.overflowX)) continue;
          const box = node.getBoundingClientRect();
          if (clips(style.overflowY)) {
            boundTop = Math.max(boundTop, box.top);
            boundBottom = Math.min(boundBottom, box.bottom);
          }
          if (clips(style.overflowX)) {
            boundLeft = Math.max(boundLeft, box.left);
            boundRight = Math.min(boundRight, box.right);
          }
        }
        const below = (boundBottom - rect.bottom - margin) / zoom - gap;
        const above = (rect.top - boundTop - margin) / zoom - gap;
        const up = below < desired && above > below;
        let shift = 0;
        if (rect.left < boundLeft + margin) {
          shift = (boundLeft + margin - rect.left) / zoom;
        }
        if (rect.right > boundRight - margin) {
          shift = (boundRight - margin - rect.right) / zoom;
        }
        if (rect.left + shift * zoom < boundLeft + margin) {
          shift = (boundLeft + margin - rect.left) / zoom;
        }
        setPlacement({
          up,
          maxHeight: Math.max(96, Math.min(desired, up ? above : below)),
          shift: Math.round(shift),
        });
      };
      measure();
      window.addEventListener("resize", measure);
      window.addEventListener("scroll", measure, true);
      return () => {
        window.removeEventListener("resize", measure);
        window.removeEventListener("scroll", measure, true);
      };
    }, [open]);

    return (
      <div
        ref={setContainerRef}
        className={cx("gl-combobox", className)}
        data-open={open ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        onKeyDown={handleKeyDown}
      >
        <div
          className="gl-glass gl-combobox-trigger"
          onClick={() => !disabled && setOpen(!open)}
          tabIndex={disabled ? -1 : 0}
          role="combobox"
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-controls={listboxId}
          aria-label={ariaLabel || placeholder}
        >
          <span className="gl-combobox-value">
            {selectedOption ? selectedOption.label : <span className="gl-combobox-placeholder">{placeholder}</span>}
          </span>
          <span
            className="gl-combobox-icon"
            aria-hidden="true"
            style={{
              display: "inline-flex",
              transition: "transform 160ms ease",
              transform: open ? "rotate(180deg)" : undefined,
            }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>

        {open && (
          <div
            ref={popoverRef}
            className="gl-glass gl-combobox-dropdown"
            role="listbox"
            id={listboxId}
            style={{
              maxWidth: "calc(100vw - 16px)",
              ...(placement
                ? {
                    maxHeight: placement.maxHeight,
                    ...(placement.up
                      ? { top: "auto", bottom: "calc(100% + 6px)" }
                      : null),
                    ...(placement.shift
                      ? { translate: `${placement.shift}px 0` }
                      : null),
                  }
                : null),
            }}
          >
            <div className="gl-combobox-search-wrapper">
              <input
                ref={inputRef}
                autoFocus
                type="text"
                className="gl-combobox-search"
                placeholder="Search..."
                value={search}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                style={{
                  // No square/blue focus ring (a global :focus-visible rule
                  // otherwise paints one over this pill). Focus still shows
                  // as a subtle inset edge inside the pill's own radius.
                  outline: "none",
                  boxShadow: searchFocused
                    ? "inset 0 0 0 1px color-mix(in srgb, var(--gl-foreground) 32%, transparent)"
                    : undefined,
                  borderColor: searchFocused
                    ? "color-mix(in srgb, var(--gl-foreground) 32%, transparent)"
                    : undefined,
                }}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setHighlightIndex(0);
                }}
              />
            </div>
            <div
              className="gl-combobox-options"
              style={{ flex: "1 1 auto", minHeight: 0 }}
            >
              {filtered.length === 0 ? (
                <div className="gl-combobox-empty">{emptyMessage}</div>
              ) : (
                filtered.map((opt, i) => {
                  const isSelected = opt.value === selectedValue;
                  const isHighlighted = i === highlightIndex;
                  return (
                    <div
                      key={opt.value}
                      role="option"
                      aria-selected={isSelected}
                      aria-disabled={opt.disabled}
                      data-highlighted={isHighlighted ? "" : undefined}
                      className="gl-combobox-option"
                      onClick={() => !opt.disabled && handleSelect(opt.value)}
                      onMouseEnter={() => setHighlightIndex(i)}
                    >
                      {opt.icon && <span className="gl-combobox-option-icon">{opt.icon}</span>}
                      <span className="gl-combobox-option-label">{opt.label}</span>
                      {isSelected && (
                        <span className="gl-combobox-check" aria-hidden="true">
                          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                            <path d="M2.5 6L5 8.5L9.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </span>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    );
  }
);
