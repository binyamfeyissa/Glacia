import {
  forwardRef,
  useRef,
  type ComponentPropsWithoutRef,
  type ElementRef,
  type ReactNode,
} from "react";
import { Checkbox as RadixCheckbox } from "radix-ui";

import { useControllable } from "./internal/controllable";
import { cx } from "./internal/cx";
import { useSnapshotTier } from "./internal/engine-routing";
import { roundRect, scaleOptics } from "./internal/snapshot/controls-glass/draw";
import {
  PRESS,
  pressedLens,
  saturate,
  sliderOptics,
  stepSpring,
  type Spring,
} from "./internal/snapshot/controls-glass/physics";
import type { GlassTokens } from "./internal/snapshot/controls-glass/tokens";
import { useGlassCanvas } from "./internal/snapshot/controls-glass/useGlassCanvas";
import { GlassLayer } from "./internal/snapshot/glass-layer";

// Adapted from the reference Checkbox (MIT, see NOTICE): glass cap, springs
// and check-draw copied as-is, at its default ("md", rounded) size, since
// Glacia's API is Radix Checkbox.Root's props exactly — no label/size/shape/
// colour props. The reference's UI SDK checkbox is replaced by Radix, which
// keeps role, keyboard, indeterminate state and the hidden form input. The
// control's own canvas glass is the look in both engine tiers — it refracts
// the box it draws, not the page, so it needs no snapshot; GlassLayer is
// added only in the snapshot tier, behind the box, still (no swell/pull:
// the press physics is the control's own). The old .gl-glass class is gone:
// the cap is the glass now, and the sweep must not fit a second lens to it.

const BOX_SIZE = 22; // reference size "md"
const SWELL = 1.18;
// A 100-unit glass cap over a recessed box.
const BOX = 100;
const MARGIN = { x: 40, top: 40, bottom: 120 };
// The cap overhangs the box and bends it at rest too, so the glass always reads as glass.
const CAP = 1.2;
const REST_BEND = 0.55;
const RADIUS = 30; // reference shape "rounded", in design units

/** A glass cap over a recessed box whose mark draws beneath it. (The reference shares this with its RadioGroup; kept private here to preserve Glacia's exports.) */
function useGlassCap({
  box,
  radius,
  on,
  pressed,
  swell,
  drawMark,
}: {
  box: number;
  radius: number;
  on: boolean;
  pressed: () => boolean;
  swell: number;
  drawMark: (ctx: CanvasRenderingContext2D, progress: number, cx: number, cy: number, box: number, tokens: GlassTokens) => void;
}) {
  const unit = box / BOX;
  const sim = useRef({ fill: { x: on ? 1 : 0, v: 0 } as Spring, press: { x: 0, v: 0 } as Spring });
  const size = { width: (BOX + MARGIN.x * 2) * unit, height: (BOX + MARGIN.top + MARGIN.bottom) * unit };

  const { canvasRef } = useGlassCanvas({
    ...size,
    unit,
    cursorLight: true,
    step(dt, reduced) {
      const s = sim.current;
      if (reduced) {
        s.fill = { x: on ? 1 : 0, v: 0 };
        s.press = { x: pressed() ? 1 : 0, v: 0 };
        return false;
      }
      const a = stepSpring(s.fill, on ? 1 : 0, 18, 1, dt);
      const b = stepSpring(s.press, pressed() ? 1 : 0, PRESS.omega, PRESS.zeta, dt);
      return a || b;
    },
    draw(bg, _fg, tokens) {
      const s = sim.current;
      const x = MARGIN.x * unit;
      const y = MARGIN.top * unit;
      const r = (radius / BOX) * box;
      // Recessed box, accent fill, then the mark — all beneath the glass.
      roundRect(bg, x, y, box, box, r);
      bg.fillStyle = tokens.well;
      bg.fill();
      const p = saturate(s.fill.x);
      if (p > 0) {
        bg.save();
        bg.globalAlpha = p;
        roundRect(bg, x, y, box, box, r);
        bg.fillStyle = tokens.accent;
        bg.fill();
        drawMark(bg, p, x + box / 2, y + box / 2, box, tokens);
        bg.restore();
      }
      const scaled = scaleOptics(sliderOptics, (BOX * CAP * swell) / 120);
      const o = { ...scaled, restRefraction: scaled.refraction * REST_BEND, cornerRadius: radius * CAP * swell };
      const lens = pressedLens(s.press.x, { w: BOX * CAP, h: BOX * CAP }, { w: BOX * CAP * swell, h: BOX * CAP * swell }, 0, o);
      lens.radius = radius * (lens.hy / (BOX / 2));
      return { ...lens, x: MARGIN.x + BOX / 2, y: MARGIN.top + BOX / 2, stretchX: 1, stretchY: 1, shiftX: 0 };
    },
  });

  const canvas: ReactNode = (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ pointerEvents: "none", position: "absolute", left: -MARGIN.x * unit, top: -MARGIN.top * unit, ...size }}
    />
  );
  return canvas;
}

type CheckedState = boolean | "indeterminate";

export const Checkbox = forwardRef<
  ElementRef<typeof RadixCheckbox.Root>,
  ComponentPropsWithoutRef<typeof RadixCheckbox.Root>
>(function Checkbox(
  {
    className,
    style,
    checked: checkedProp,
    defaultChecked,
    onCheckedChange,
    disabled,
    onPointerDown,
    onPointerUp,
    onPointerLeave,
    onPointerCancel,
    children: _children,
    ...props
  },
  ref,
) {
  const snapshot = useSnapshotTier();
  // Mirrored through useControllable so the canvas can read the state Radix
  // would otherwise keep to itself when uncontrolled.
  const [checked, setChecked] = useControllable<CheckedState>(checkedProp, defaultChecked ?? false, onCheckedChange);
  const pressedRef = useRef(false);
  const indeterminate = checked === "indeterminate";
  const canvas = useGlassCap({
    box: BOX_SIZE,
    radius: RADIUS,
    on: checked === true || indeterminate,
    pressed: () => pressedRef.current,
    swell: SWELL,
    drawMark(ctx, progress, cx, cy, b) {
      if (progress <= 0.02) return;
      ctx.save();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = b * 0.13;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      if (indeterminate) {
        // Radix's third state, which the reference (boolean only) has no mark
        // for: a dash that draws in like the check.
        const half = b * 0.24;
        ctx.setLineDash([half * 2, half * 2]);
        ctx.lineDashOffset = half * 2 * (1 - progress);
        ctx.beginPath();
        ctx.moveTo(cx - half, cy);
        ctx.lineTo(cx + half, cy);
        ctx.stroke();
        ctx.restore();
        return;
      }
      // The check stroke draws itself in as the fill arrives.
      const pts = [
        [-0.27, 0.02],
        [-0.08, 0.2],
        [0.29, -0.2],
      ].map(([px, py]) => [cx + px! * b, cy + py! * b] as const);
      const l1 = Math.hypot(pts[1]![0] - pts[0]![0], pts[1]![1] - pts[0]![1]);
      const l2 = Math.hypot(pts[2]![0] - pts[1]![0], pts[2]![1] - pts[1]![1]);
      ctx.setLineDash([l1 + l2, l1 + l2]);
      ctx.lineDashOffset = (l1 + l2) * (1 - progress);
      ctx.beginPath();
      ctx.moveTo(pts[0]![0], pts[0]![1]);
      ctx.lineTo(pts[1]![0], pts[1]![1]);
      ctx.lineTo(pts[2]![0], pts[2]![1]);
      ctx.stroke();
      ctx.restore();
    },
  });

  return (
    <RadixCheckbox.Root
      ref={ref}
      {...props}
      checked={checked}
      onCheckedChange={setChecked}
      disabled={disabled}
      className={cx("gl-checkbox", className)}
      onPointerDown={(e) => {
        onPointerDown?.(e);
        if (!disabled && e.button === 0) pressedRef.current = true;
      }}
      onPointerUp={(e) => {
        onPointerUp?.(e);
        pressedRef.current = false;
      }}
      onPointerLeave={(e) => {
        onPointerLeave?.(e);
        pressedRef.current = false;
      }}
      onPointerCancel={(e) => {
        onPointerCancel?.(e);
        pressedRef.current = false;
      }}
      {...(snapshot ? { "data-glass-host": true, "data-glacia-snapshot": "component" } : {})}
      style={{
        ...style,
        position: "relative",
        flexShrink: 0,
        width: BOX_SIZE,
        height: BOX_SIZE,
        borderRadius: BOX_SIZE * 0.3,
        overflow: "visible",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.4 : undefined,
      }}
    >
      {snapshot && (
        <GlassLayer swell={false} pull={false} tint={0} optics={{ shadow: 0, rim: 0, light: 0, refraction: 0, mirror: 0 }} />
      )}
      {canvas}
    </RadixCheckbox.Root>
  );
});
