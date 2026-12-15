import {
  forwardRef,
  useImperativeHandle,
  useRef,
  type ButtonHTMLAttributes,
  type ForwardRefExoticComponent,
  type PointerEvent,
  type RefAttributes,
} from "react";

import { useControllable } from "./internal/controllable";
import { cx } from "./internal/cx";
import { useSnapshotTier } from "./internal/engine-routing";
import { drawTrack, scaleOptics } from "./internal/snapshot/controls-glass/draw";
import {
  PRESS,
  pressedLens,
  saturate,
  sliderOptics,
  stepSpring,
  type Spring,
} from "./internal/snapshot/controls-glass/physics";
import { useGlassCanvas } from "./internal/snapshot/controls-glass/useGlassCanvas";
import { GlassLayer } from "./internal/snapshot/glass-layer";

export interface SwitchProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "value" | "defaultValue" | "defaultChecked" | "onChange"> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

// Adapted from the reference Switch (MIT, see NOTICE): drag, flick, springs
// and canvas lens copied as-is, at its default ("md") size and optics, since
// Glacia's API has no label/size/colour props. The reference's UI SDK switch
// is replaced by Glacia's own button (role="switch"); pointer presses toggle
// on pointerup as in the reference, and the click that follows is swallowed,
// while keyboard and label clicks toggle through onClick. The control's own
// canvas glass is the look in both engine tiers — it refracts the track it
// draws, not the page, so it needs no snapshot; GlassLayer is added only in
// the snapshot tier, behind the track, still (no swell/pull: the drag
// physics is the control's own).
//
// Design units: a 60-unit-tall track with a 51-unit frosted knob (iOS proportions).
const TRACK = { w: 137, h: 60 };
const KNOB = { w: 81, h: 51 };
const PAD = (TRACK.h - KNOB.h) / 2;
const MARGIN = { x: 60, top: 50, bottom: 130 };
const HEIGHT = 28; // reference size "md"
const LENS_SCALE = 1.55;
const REFRACTION = 26;
const KNOB_BOUNCE = 0.3;
/** A flick: let go while the knob still moves at least `speed` px per ms (over the last `window` ms), and it goes the way it was flicked. */
const FLICK = { speed: 0.11, window: 80 };

export const Switch: ForwardRefExoticComponent<SwitchProps & RefAttributes<HTMLButtonElement>> = /* @__PURE__ */ forwardRef<
  HTMLButtonElement,
  SwitchProps
>(function Switch(
  {
    checked: checkedProp,
    defaultChecked = false,
    onCheckedChange,
    className,
    style,
    disabled,
    onClick,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    onLostPointerCapture,
    ...props
  },
  forwardedRef,
) {
  const snapshot = useSnapshotTier();
  const ref = useRef<HTMLButtonElement>(null);
  const [on, setOn] = useControllable(checkedProp, defaultChecked, onCheckedChange);
  useImperativeHandle(forwardedRef, () => ref.current!);

  const unit = HEIGHT / TRACK.h;
  const w = TRACK.w * unit;
  const h = TRACK.h * unit;
  const travel = TRACK.w - KNOB.w - PAD * 2;

  const sim = useRef({
    pos: { x: on ? 1 : 0, v: 0 } as Spring,
    press: { x: 0, v: 0 } as Spring,
    pressed: false,
    dragPos: null as number | null,
  });
  // One pointer at a time (a second finger changes nothing), and where it has been lately: a flick toggles whatever the knob's place.
  const drag = useRef<{ id: number; startX: number; startY: number; startT: number; startPos: number; moved: boolean; trail: { x: number; t: number }[] } | null>(null);
  const pointerToggled = useRef(false);

  const { canvasRef } = useGlassCanvas({
    width: (TRACK.w + MARGIN.x * 2) * unit,
    height: (TRACK.h + MARGIN.top + MARGIN.bottom) * unit,
    unit,
    cursorLight: true,
    step(dt, reduced) {
      const s = sim.current;
      const target = s.dragPos ?? (on ? 1 : 0);
      if (reduced) {
        s.pos = { x: target, v: 0 };
        s.press = { x: s.pressed ? 1 : 0, v: 0 };
        return false;
      }
      // The knob swells into the clear lens while it crosses the track, then settles.
      const travelling = s.dragPos === null && Math.abs(s.pos.x - target) > 0.08;
      const a = s.dragPos !== null ? stepSpring(s.pos, target, 40, 1, dt) : stepSpring(s.pos, target, 15, 1 - KNOB_BOUNCE, dt);
      const b = stepSpring(s.press, s.pressed || travelling ? 1 : 0, PRESS.omega, PRESS.zeta, dt);
      return a || b;
    },
    draw(bg, _fg, tokens) {
      const s = sim.current;
      drawTrack(bg, {
        x: MARGIN.x * unit,
        y: (MARGIN.top + TRACK.h / 2) * unit,
        length: w,
        height: h,
        fillEnd: (MARGIN.x + TRACK.w) * unit,
        track: tokens.track,
        accent: tokens.accent,
        fillOpacity: saturate(s.pos.x),
      });
      const k = (KNOB.h * LENS_SCALE) / 120;
      const o = { ...scaleOptics(sliderOptics, k), refraction: REFRACTION, cornerRadius: 999 };
      const lens = pressedLens(s.press.x, KNOB, { w: KNOB.w * LENS_SCALE, h: KNOB.h * LENS_SCALE }, 1, o);
      return {
        ...lens,
        x: MARGIN.x + PAD + KNOB.w / 2 + s.pos.x * travel,
        y: MARGIN.top + TRACK.h / 2,
        stretchX: 1,
        stretchY: 1,
        shiftX: 0,
        // The resting knob stays a white pill in both themes.
        frostCenter: "#ffffff",
        frostEdge: "#e9ebef",
      };
    },
  });

  const localX = (e: PointerEvent<HTMLButtonElement>) => e.clientX - e.currentTarget.getBoundingClientRect().left;
  const handlePointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    onPointerDown?.(e);
    if (disabled || e.button !== 0 || drag.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    // Held first, the switch keeps the touch; a quick swipe scrolls.
    const host = e.currentTarget;
    const keepTouch = (ev: TouchEvent) => {
      if (drag.current && performance.now() - drag.current.startT > 150) ev.preventDefault();
      else host.removeEventListener("touchmove", keepTouch);
    };
    host.addEventListener("touchmove", keepTouch, { passive: false });
    sim.current.pressed = true;
    drag.current = { id: e.pointerId, startX: localX(e), startY: e.clientY, startT: performance.now(), startPos: on ? 1 : 0, moved: false, trail: [{ x: localX(e), t: e.timeStamp }] };
  };
  const handlePointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    onPointerMove?.(e);
    const d = drag.current;
    if (!d || e.pointerId !== d.id) return;
    d.trail.push({ x: localX(e), t: e.timeStamp });
    while (d.trail.length > 2 && e.timeStamp - d.trail[0]!.t > FLICK.window) d.trail.shift();
    const dx = localX(e) - d.startX;
    if (!d.moved && Math.abs(dx) < 3) return;
    d.moved = true;
    sim.current.dragPos = saturate(d.startPos + dx / (travel * unit));
  };
  const handlePointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    (e.type === "pointercancel" ? onPointerCancel : onPointerUp)?.(e);
    const d = drag.current;
    if (d && e.pointerId !== d.id) return;
    drag.current = null;
    const s = sim.current;
    s.pressed = false;
    if (!d) return;
    // Taken by the browser (a scroll, a system gesture): nothing is toggled,
    // and a click trailing the cancel must not toggle either.
    if (e.type === "pointercancel") {
      s.dragPos = null;
      pointerToggled.current = true;
      return;
    }
    // A vertical swipe is a scroll, not a toggle, however it ends.
    if (Math.abs(e.clientY - d.startY) > 24 && Math.abs(e.clientY - d.startY) > Math.abs(localX(e) - d.startX)) {
      s.dragPos = null;
      pointerToggled.current = true;
      return;
    }
    const first = d.trail[0]!;
    const span = e.timeStamp - first.t;
    const speed = span > 0 && span <= FLICK.window * 2 ? (localX(e) - first.x) / span : 0;
    const next = !d.moved ? !on : Math.abs(speed) >= FLICK.speed ? speed > 0 : (s.dragPos ?? 0) > 0.5;
    s.dragPos = null;
    pointerToggled.current = true;
    setOn(next);
  };

  return (
    <button
      ref={ref}
      type="button"
      {...props}
      role="switch"
      aria-checked={on}
      disabled={disabled}
      className={cx("gl-switch", className)}
      onClick={(e) => {
        onClick?.(e);
        // Pointer presses toggle on pointerup; keyboard and label clicks only arrive here.
        if (pointerToggled.current) pointerToggled.current = false;
        else if (!disabled) setOn(!on);
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}

      onLostPointerCapture={(e) => {
        onLostPointerCapture?.(e);
        // Capture lost mid-drag without an up/cancel: settle untoggled.
        if (drag.current) {
          drag.current = null;
          sim.current.pressed = false;
          sim.current.dragPos = null;
          pointerToggled.current = true;
        }
      }}
      {...(snapshot ? { "data-glass-host": true, "data-glacia-snapshot": "component" } : {})}
      style={{
        ...style,
        position: "relative",
        flexShrink: 0,
        width: w,
        height: h,
        borderRadius: 999,
        overflow: "visible",
        cursor: disabled ? "not-allowed" : "pointer",
        touchAction: "pan-y",
        opacity: disabled ? 0.4 : undefined,
      }}
    >
      {snapshot && (
        <GlassLayer swell={false} pull={false} tint={0} optics={{ shadow: 0, rim: 0, light: 0, refraction: 0, mirror: 0 }} />
      )}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          pointerEvents: "none",
          position: "absolute",
          left: -MARGIN.x * unit,
          top: -MARGIN.top * unit,
          width: (TRACK.w + MARGIN.x * 2) * unit,
          height: (TRACK.h + MARGIN.top + MARGIN.bottom) * unit,
        }}
      />
    </button>
  );
});
