import {
  forwardRef,
  useImperativeHandle,
  useRef,
  type CSSProperties,
  type ForwardRefExoticComponent,
  type InputHTMLAttributes,
  type PointerEvent,
  type RefAttributes,
} from "react";

import { useControllable } from "./internal/controllable";
import { cx } from "./internal/cx";
import { useSnapshotTier } from "./internal/engine-routing";
import { drawTrack } from "./internal/snapshot/controls-glass/draw";
import {
  PRESS,
  pressedLens,
  saturate,
  sliderOptics,
  stepSpring,
  type Spring,
} from "./internal/snapshot/controls-glass/physics";
import { useGlassCanvas } from "./internal/snapshot/controls-glass/useGlassCanvas";
import { useElementSize } from "./internal/snapshot/controls-shared";
import { GlassLayer } from "./internal/snapshot/glass-layer";

export interface SliderProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "type" | "value" | "defaultValue" | "onChange" | "min" | "max" | "step"
  > {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
}

// Adapted from the reference RangeSlider (MIT, see NOTICE): the drag, springs
// and canvas lens are copied as-is, at its default ("md") size and optics,
// since Glacia's API has no size/label/icon/optics props. The reference's
// UI SDK slider is replaced by Glacia's native range input (kept for the
// forwarded ref, form value, keyboard steps and ARIA), made pointer-transparent
// so the reference drag owns the pointer. The control's own canvas glass is
// the look in both engine tiers — it refracts the track it draws, not the
// page, so it needs no snapshot; GlassLayer is added only in the snapshot
// tier, behind the track, still (no swell/pull: the drag physics is the
// control's own).
//
// The hero slider's design units (params.ts / engine.ts).
const TRACK = 32;
const LENS = { w: 245, h: 120 };
const REST = { w: 132, h: 68 };
const PRESS_LEAD = 22;
const MARGIN = { x: 80, top: 80, bottom: 220 };
const TRACK_HEIGHT = 12; // reference size "md"

export const Slider: ForwardRefExoticComponent<SliderProps & RefAttributes<HTMLInputElement>> = /* @__PURE__ */ forwardRef<
  HTMLInputElement,
  SliderProps
>(function Slider(
  {
    value: valueProp,
    defaultValue,
    onValueChange,
    min = 0,
    max = 100,
    step = 1,
    className,
    style,
    disabled,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    onClick,
    ...props
  },
  forwardedRef,
) {
  const snapshot = useSnapshotTier();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useControllable(valueProp, defaultValue ?? min, onValueChange);
  const [areaRef, { width: areaW }] = useElementSize<HTMLDivElement>();
  useImperativeHandle(forwardedRef, () => inputRef.current!);

  const unit = TRACK_HEIGHT / TRACK;
  const length = Math.max(areaW / unit, 1);
  const areaH = REST.h * unit + 8;
  const fraction = max > min ? saturate((value - min) / (max - min)) : 0;

  const sim = useRef({ value: { x: fraction, v: 0 } as Spring, press: { x: 0, v: 0 } as Spring, stretch: 0, pressed: false });
  // One pointer at a time (a second finger changes nothing). `before`: the value the press found, put back if the browser takes the touch for a scroll before it has moved the thumb.
  const drag = useRef<{ id: number; startX: number; startFraction: number; before: number; moved: boolean } | null>(null);

  const glassCenter = () => {
    const s = sim.current;
    const lens = pressedLens(s.press.x, REST, LENS, 1, sliderOptics);
    const pc = saturate(s.press.x);
    const inset = lens.hx * (1 - 0.44 * pc);
    return { lens, x: Math.min(length - inset, Math.max(inset, s.value.x * length - PRESS_LEAD * pc)) };
  };

  const { canvasRef } = useGlassCanvas({
    width: areaW + MARGIN.x * 2 * unit,
    height: (MARGIN.top + MARGIN.bottom) * unit,
    unit,
    cursorLight: true,
    step(dt, reduced) {
      const s = sim.current;
      const pressTarget = s.pressed ? 1 : 0;
      if (reduced) {
        s.value = { x: fraction, v: 0 };
        s.press = { x: pressTarget, v: 0 };
        s.stretch = 0;
        return false;
      }
      const moving = stepSpring(s.value, fraction, 30, 1, dt);
      // Velocity-driven squash & stretch
      const speed = s.value.v * length;
      const stretch = Math.max(-0.04, Math.min(0.04, speed * 3e-5 * 3));
      s.stretch += (stretch - s.stretch) * Math.min(1, dt * 18);
      const pressing = stepSpring(s.press, pressTarget, PRESS.omega, PRESS.zeta, dt);
      return moving || pressing || Math.abs(s.stretch) > 1e-4;
    },
    draw(bg, _fg, tokens) {
      const s = sim.current;
      drawTrack(bg, {
        x: MARGIN.x * unit,
        y: MARGIN.top * unit,
        length: areaW,
        height: TRACK * unit,
        fillEnd: (MARGIN.x + s.value.x * length) * unit,
        track: tokens.track,
        accent: tokens.accent,
      });
      const { lens, x } = glassCenter();
      return {
        ...lens,
        x: MARGIN.x + x,
        y: MARGIN.top,
        stretchX: 1 + Math.abs(s.stretch),
        stretchY: 1 - Math.abs(s.stretch) * 0.45,
        shiftX: s.stretch * -60,
        // The resting thumb is a white pill in both themes; it turns to glass only while held.
        frostCenter: "#ffffff",
        frostEdge: "#e9ebef",
      };
    },
  });

  const setFraction = (f: number) => {
    const raw = min + saturate(f) * (max - min);
    // Snap from `min`, as the native input's keyboard steps do (the reference
    // snaps from 0, which disagrees with its own keyboard when min % step).
    const snapped = step > 0 ? min + Math.round((raw - min) / step) * step : raw;
    setValue(Math.min(max, Math.max(min, Number(snapped.toFixed(10)))));
  };
  const localX = (e: PointerEvent<HTMLDivElement>) => e.clientX - e.currentTarget.getBoundingClientRect().left;

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    onPointerDown?.(e as unknown as PointerEvent<HTMLInputElement>);
    if (e.button !== 0 || drag.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    sim.current.pressed = true;
    inputRef.current?.focus({ preventScroll: true });
    const x = localX(e);
    const { lens, x: gx } = glassCenter();
    let start = fraction;
    // Clicked the track rather than the glass: jump there, then drag relative to it.
    if (Math.abs(x / unit - gx) > lens.hx + 8) {
      start = x / areaW;
      setFraction(start);
    }
    drag.current = { id: e.pointerId, startX: x, startFraction: start, before: value, moved: false };
    e.preventDefault();
  };
  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    onPointerMove?.(e as unknown as PointerEvent<HTMLInputElement>);
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    const dx = localX(e) - d.startX;
    if (Math.abs(dx) > 3) d.moved = true;
    setFraction(d.startFraction + dx / areaW);
  };
  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    (e.type === "pointercancel" ? onPointerCancel : onPointerUp)?.(e as unknown as PointerEvent<HTMLInputElement>);
    const d = drag.current;
    if (d && e.pointerId !== d.id) return;
    // A touch the page took for a scroll leaves the value as it found it.
    if (d && e.type === "pointercancel" && !d.moved) setValue(d.before);
    drag.current = null;
    sim.current.pressed = false;
  };

  return (
    <div
      ref={areaRef}
      className={cx("gl-slider", className)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onClick={(e) => {
        if (!disabled) onClick?.(e as unknown as PointerEvent<HTMLInputElement>);
      }}
      style={
        {
          ...style,
          height: areaH,
          cursor: disabled ? "default" : "grab",
          touchAction: "pan-y",
          WebkitTapHighlightColor: "transparent",
          userSelect: "none",
          "--gl-progress": fraction,
        } as CSSProperties
      }
    >
      {snapshot && (
        <span
          aria-hidden
          data-glass-host
          data-glacia-snapshot="component"
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: "50%",
            height: TRACK * unit,
            transform: "translateY(-50%)",
            borderRadius: 999,
            pointerEvents: "none",
          }}
        >
          <GlassLayer swell={false} pull={false} tint={0} optics={{ shadow: 0, rim: 0, light: 0, refraction: 0, mirror: 0 }} />
        </span>
      )}
      {/* Invisible: carries the existing .gl-slider focus-visible ring at the thumb's rest place. */}
      <span
        aria-hidden
        className="gl-slider-thumb"
        style={{
          top: "50%",
          left: `clamp(0px, calc(var(--gl-progress) * 100% - ${(REST.w * unit) / 2}px), calc(100% - ${REST.w * unit}px))`,
          width: REST.w * unit,
          height: REST.h * unit,
          transform: "translateY(-50%)",
          scale: "1",
          boxShadow: "none",
          backdropFilter: "none",
          WebkitBackdropFilter: "none",
        }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          pointerEvents: "none",
          position: "absolute",
          left: -MARGIN.x * unit,
          top: areaH / 2 - MARGIN.top * unit,
          width: areaW + MARGIN.x * 2 * unit,
          height: (MARGIN.top + MARGIN.bottom) * unit,
        }}
      />
      {/* The input carries focus, keyboard steps, the form value and ARIA; the canvas draws the glass. */}
      <input
        ref={inputRef}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => setValue(event.currentTarget.valueAsNumber)}
        {...props}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          margin: 0,
          opacity: 0,
          pointerEvents: "none",
        }}
      />
    </div>
  );
});
