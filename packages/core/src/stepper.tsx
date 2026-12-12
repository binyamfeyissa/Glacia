import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ForwardRefExoticComponent,
  type RefAttributes,
} from "react";

import { cx } from "./internal/cx";
import { usePress } from "./internal/press";

export interface StepperProps {
  /** Current value. */
  value?: number;
  /** Called with the new value when the user taps + or −. */
  onValueChange?: (value: number) => void;
  /** Smallest allowed value (default 0). */
  min?: number;
  /** Largest allowed value (default 100). */
  max?: number;
  /** Amount to add or subtract each tap (default 1). */
  step?: number;
  /** Disable both buttons. */
  disabled?: boolean;
  /** Show the current value between the − and + buttons (default true). */
  showValue?: boolean;
  className?: string;
}

export const Stepper: ForwardRefExoticComponent<StepperProps & RefAttributes<HTMLDivElement>> = forwardRef<
  HTMLDivElement,
  StepperProps
>(function Stepper(
  { value = 0, onValueChange, min = 0, max = 100, step = 1, disabled, showValue = true, className },
  forwardedRef,
) {
  const ref = useRef<HTMLDivElement>(null);
  useImperativeHandle(forwardedRef, () => ref.current!);

  const isMin = value <= min;
  const isMax = value >= max;

  const stepDown = () => {
    if (!disabled && !isMin) onValueChange?.(Math.max(min, value - step));
  };
  const stepUp = () => {
    if (!disabled && !isMax) onValueChange?.(Math.min(max, value + step));
  };

  return (
    // The glass is the capsule itself, not the two square buttons inside it:
    // backdrop-filter is not clipped by an ancestor's overflow + radius in
    // Chromium, so square glass buttons poked frosted corners out behind the
    // pill ends. One glass container (its own radius clips its backdrop)
    // plus a clip-path for the press-scale of the buttons inside.
    <div
      ref={ref}
      className={cx("gl-glass gl-stepper", className)}
      style={{ clipPath: "inset(0 round 999px)" }}
    >
      <StepperButton side="start" onClick={stepDown} disabled={disabled || isMin} aria-label="Decrease">
        <span className="gl-stepper-sign">−</span>
      </StepperButton>
      {showValue && (
        <>
          <div className="gl-stepper-divider" aria-hidden />
          <span className="gl-stepper-value" aria-live="polite">
            {value}
          </span>
          <div className="gl-stepper-divider" aria-hidden />
        </>
      )}
      {!showValue && <div className="gl-stepper-divider" aria-hidden />}
      <StepperButton side="end" onClick={stepUp} disabled={disabled || isMax} aria-label="Increase">
        <span className="gl-stepper-sign">+</span>
      </StepperButton>
    </div>
  );
});

/* One half of the capsule: transparent over the container's glass, with the
   pill radius on its outer end so its pressed tint follows the curve. The
   tint is state, not :active, because the transparent background must be
   inline to beat the stylesheet's glass fill on .gl-stepper-btn. */
function StepperButton({
  children,
  side,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { side: "start" | "end" }) {
  const ref = useRef<HTMLButtonElement>(null);
  usePress(ref);
  const [pressed, setPressed] = useState(false);
  const release = () => setPressed(false);
  return (
    <button
      ref={ref}
      type="button"
      className="gl-stepper-btn"
      style={{
        backgroundColor: pressed ? "var(--gl-glass-active)" : "transparent",
        borderRadius: side === "start" ? "999px 0 0 999px" : "0 999px 999px 0",
        boxShadow: "none",
      }}
      onPointerDown={() => setPressed(true)}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onKeyDown={(event) => {
        if (event.key === " " || event.key === "Enter") setPressed(true);
      }}
      onKeyUp={release}
      onBlur={release}
      {...props}
    >
      {children}
    </button>
  );
}