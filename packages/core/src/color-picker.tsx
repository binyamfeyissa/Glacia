import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ForwardRefExoticComponent,
  type HTMLAttributes,
  type RefAttributes,
} from "react";


import { cx } from "./internal/cx";

// The EyeDropper API ships in Chromium browsers but is not in TypeScript's DOM
// lib yet, so the shape is declared here rather than cast away at the call.
interface EyeDropperResult {
  sRGBHex: string;
}
interface EyeDropperInstance {
  open: () => Promise<EyeDropperResult>;
}
declare global {
  interface Window {
    EyeDropper?: new () => EyeDropperInstance;
  }
}

/** The 10×7 grid of palette colours. */
const SWATCHES = [
  ["#FF3B30", "#FF9500", "#FFCC00", "#34C759", "#007AFF", "#5856D6", "#AF52DE", "#FF2D55", "#A2845E", "#8E8E93"],
  ["#FF453A", "#FF9F0A", "#FFD60A", "#30D158", "#0A84FF", "#5E5CE6", "#BF5AF2", "#FF375F", "#AC8E68", "#98989D"],
  ["#CC2A23", "#CC7A00", "#CCA300", "#2AA04E", "#0066CC", "#4745C2", "#8944BA", "#CC243A", "#837058", "#6D6D72"],
  ["#99191A", "#995C00", "#997A00", "#207840", "#004C99", "#3533A0", "#663385", "#991B2B", "#625342", "#515154"],
  ["#FFB3B3", "#FFD9B3", "#FFF0B3", "#B3E6B3", "#B3D9FF", "#C2C2F0", "#D9B3F2", "#FFB3C2", "#D2C2B0", "#C7C7CC"],
  ["#E5E5EA", "#FFF3D6", "#FFF9D6", "#D6F2D6", "#D6EAFF", "#DEDEF7", "#EBD6F9", "#FFD6E0", "#E3D9CB", "#E5E5EA"],
  ["#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF", "#FFFFFF"],
];

function hexToH(query: string, fallback: string): string {
  if (/^#[0-9A-Fa-f]{6}$/.test(query)) return query;
  return fallback;
}

export interface ColorPickerProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Currently selected colour. */
  value?: string;
  /** Called with a hex string when the user picks a colour. */
  onChange?: (colour: string) => void;
  /** Hide the eyedropper for environments that cannot support it. */
  hideEyedropper?: boolean;
}

/**
 * A Liquid Glass colour grid, like the iOS Markup / Freeform colour picker.
 */
export const ColorPicker: ForwardRefExoticComponent<ColorPickerProps & RefAttributes<HTMLDivElement>> =
  forwardRef<HTMLDivElement, ColorPickerProps>(function ColorPicker(
    { value, onChange, className, hideEyedropper, ...props },
    forwardedRef,
  ) {
    const current = hexToH(value ?? "", "#007AFF");

    return (
      <div ref={forwardedRef} className={cx("gl-glass gl-color-picker", className)} {...props}>
        <div className="gl-color-picker-grid">
          {SWATCHES.map((row, r) =>
            row.map((entry, c) => {
              const colour = typeof entry === "string" ? entry : entry[0];
              const isSelected = colour.toUpperCase() === current.toUpperCase();
              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  className={cx("gl-color-swatch", isSelected && "gl-color-swatch-selected")}
                  style={{ backgroundColor: colour }}
                  aria-label={colour}
                  onClick={() => onChange?.(colour)}
                />
              );
            }),
          )}
        </div>
        <div className="gl-color-picker-foot">
          <HexInput value={current} onChange={onChange} />
          {!hideEyedropper && <EyedropperButton onPick={(colour) => onChange?.(colour)} />}
        </div>
      </div>
    );
  });

function HexInput({
  value,
  onChange,
}: {
  value: string;
  onChange?: (colour: string) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const commit = useCallback(() => {
    const raw = ref.current?.value.trim() ?? "";
    if (/^#[0-9A-Fa-f]{6}$/.test(raw)) onChange?.(raw);
  }, [onChange]);
  return (
    <div className="gl-glass gl-color-hex-field">
      <span className="gl-color-hex-pound" aria-hidden>#</span>
      <input
        ref={ref}
        type="text"
        className="gl-color-hex-input"
        defaultValue={value.replace("#", "")}
        maxLength={6}
        onBlur={commit}
        onKeyDown={(e) => { if (e.key === "Enter") commit(); }}
        aria-label="Hex colour"
      />
    </div>
  );
}
/**
 * A pen that samples a colour from anywhere on the screen.
 *
 * Uses the browser's EyeDropper where it exists (Chromium). Where it does not,
 * the button is simply not offered, because a fake eyedropper that cannot
 * sample would be worse than none.
 */
function EyedropperButton({ onPick }: { onPick: (colour: string) => void }) {
  // EyeDropper is a browser-only API, so support cannot be known during the
  // server render: reading window.EyeDropper here made the server render no
  // button while Chromium's first client render added one — a hydration
  // mismatch (React error #418) on every page that shows a ColorPicker.
  // Start unsupported (matching the server output) and check after mount, so
  // the first client render matches the server HTML. In Chromium the button
  // appears right after hydration; elsewhere it stays hidden, as before.
  const [supported, setSupported] = useState(false);
  const [picking, setPicking] = useState(false);

  useEffect(() => {
    setSupported(typeof window.EyeDropper === "function");
  }, []);

  if (!supported) return null;

  const sample = async () => {
    if (picking) return;
    setPicking(true);
    try {
      const result = await new window.EyeDropper!().open();
      if (result?.sRGBHex) onPick(result.sRGBHex.toUpperCase());
    } catch {
      // The user cancelled, or the browser refused while the tab was hidden.
      // Cancelling is not an error, so nothing is reported.
    } finally {
      setPicking(false);
    }
  };

  return (
    <button
      type="button"
      className="gl-color-eyedropper"
      onClick={sample}
      aria-label="Pick a colour from the screen"
      aria-busy={picking || undefined}
      title="Eyedropper"
    >
      {/* Hugeicons eyedropper (DropperIcon, Stroke Rounded), glyph inlined
          like every other core icon so the package takes no icon dependency. */}
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M11.2872 8.00018L4.68174 14.6057C4.05287 15.2345 3.72789 16.0522 3.70679 16.8762C3.67836 17.9861 3.66415 18.5411 3.57991 18.7373C3.49566 18.9336 3.30358 19.1257 2.91944 19.5098L2.32535 20.1039C1.89155 20.5377 1.89155 21.241 2.32535 21.6748C2.75915 22.1086 3.46247 22.1086 3.89627 21.6748L4.49036 21.0807C4.87451 20.6966 5.06658 20.5045 5.26283 20.4203C5.45909 20.336 6.01406 20.3218 7.12396 20.2934C7.94797 20.2723 8.76565 19.9473 9.39451 19.3184L11.3227 17.3903M14.4291 14.2839L16 12.713M14.4291 14.2839L12.8582 12.713M14.4291 14.2839L11.3227 17.3903M11.3227 17.3903L9.75177 15.8193" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
        <path d="M21.068 7.43213L19.5002 8.99992C18.6718 9.82837 18.6718 11.1715 19.5002 12L12 4.49979C12.8285 5.32824 14.1716 5.32824 15.0001 4.49979L16.5679 2.93201C17.8105 1.68933 19.8253 1.68933 21.068 2.93201C22.3107 4.17468 22.3107 6.18946 21.068 7.43213Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" />
      </svg>
    </button>
  );
}
