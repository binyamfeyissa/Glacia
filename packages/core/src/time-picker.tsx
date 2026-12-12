import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ForwardRefExoticComponent,
  type PointerEvent as ReactPointerEvent,
  type RefAttributes,
} from "react";

import { cx } from "./internal/cx";

export interface TimePickerProps {
  /** Value as "HH:MM" (24h) or "h:MM AM" (12h). */
  value?: string;
  /** Called with the new time string. */
  onChange?: (time: string) => void;
  /** Use 12-hour display (default true). */
  twelveHour?: boolean;
  /** Minute step. 1 gives every minute; 5 gives iOS's five-minute wheel. */
  minuteStep?: number;
  className?: string;
}

const ROW_HEIGHT = 40;
/** Rows rendered either side of the centre. The column is 200px (5 rows). */
const WINDOW_ROWS = 3;

/**
 * An iOS-style Time Picker: hour, minute and period wheels on Liquid Glass.
 *
 * Each wheel is a looping drum, not a scroll container. The old version used
 * native scrolling with scroll-snap, and the reported photo shows why that
 * failed: the selected numbers (9, 38, PM) straddled the highlight box
 * instead of sitting in it, because programmatic smooth-scrolling, snap and
 * the settle debounce could leave the wheel resting half a row off, and the
 * list simply ended at 12 / 59 / PM instead of wrapping.
 *
 * Here a wheel's position is one continuous number (`pos`, in rows, with no
 * bounds). The row for integer `n` is drawn at `(n - pos) * ROW_HEIGHT`
 * from the centre, so when `pos` is an integer that row is centred in the
 * highlight box by construction, and its label is `items[n mod length]` —
 * the loop is arithmetic, not duplicated DOM. Dragging (pointer, so mouse
 * and touch alike), the mouse wheel / trackpad, clicking a row and the
 * arrow keys all move `pos`; on release it snaps to the nearest row (with a
 * little flick momentum) and reports how many rows it travelled. The parent
 * turns rows travelled into minutes, so wrapping carries naturally:
 * minutes past 59 advance the hour, hours past 11 flip AM/PM.
 */
export const TimePicker: ForwardRefExoticComponent<
  TimePickerProps & RefAttributes<HTMLDivElement>
> = forwardRef<HTMLDivElement, TimePickerProps>(function TimePicker(
  { value, onChange, twelveHour = true, minuteStep = 1, className },
  forwardedRef,
) {
  // Time is held as minutes since midnight, which makes every edit and every
  // parse comparable without juggling AM/PM. The given value is parsed
  // synchronously for the first render, so each wheel starts centred on it
  // in the highlight box; applying it in an effect instead would paint
  // 09:41 first and then spin to the value. 09:41 — the time Apple shows on
  // its own marketing shots — is only the fallback when no (parseable)
  // value is given. The effect below then follows later value changes.
  const [minutes, setMinutes] = useState(
    () => (value ? parseTime(value, twelveHour) : null) ?? 9 * 60 + 41,
  );

  useEffect(() => {
    if (!value) return;
    const parsed = parseTime(value, twelveHour);
    if (parsed != null) setMinutes(parsed);
  }, [value, twelveHour]);

  const hour24 = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const period: "AM" | "PM" = hour24 >= 12 ? "PM" : "AM";

  const commit = useCallback(
    (next: number) => {
      const wrapped = ((next % 1440) + 1440) % 1440;
      setMinutes(wrapped);
      onChange?.(formatTime(wrapped, twelveHour));
    },
    [onChange, twelveHour],
  );

  const hours = useMemo(
    () =>
      twelveHour
        ? ["12", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11"]
        : Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0")),
    [twelveHour],
  );

  const step = Math.max(1, Math.min(30, Math.round(minuteStep)));
  const minuteValues = useMemo(() => {
    const out: string[] = [];
    for (let m = 0; m < 60; m += step) out.push(String(m).padStart(2, "0"));
    return out;
  }, [step]);

  // Index of the current minute inside a stepped wheel (60 with step 1).
  const minuteIndex = Math.min(
    Math.round(minute / step),
    minuteValues.length - 1,
  );

  return (
    <div ref={forwardedRef} className={cx("gl-glass gl-time-picker", className)}>
      <Wheel
        label="Hour"
        items={hours}
        // The wheel reads 12, 1, 2 … 11, so hour h sits at index h % 12.
        selectedIndex={twelveHour ? hour24 % 12 : hour24}
        onCommit={(rowsTravelled) => {
          // One row is one hour, in either direction, without end: 11 -> 12
          // carries into the next period, 12 -> 11 back into the previous.
          if (rowsTravelled !== 0) commit(minutes + rowsTravelled * 60);
        }}
      />

      <div className="gl-time-separator" aria-hidden>
        :
      </div>

      <Wheel
        label="Minute"
        items={minuteValues}
        selectedIndex={minuteIndex}
        onCommit={(rowsTravelled, targetIndex) => {
          if (rowsTravelled === 0) return;
          // Whole turns of the minute drum carry into the hour; the resting
          // row gives the minute itself, so a step that does not divide 60
          // still lands exactly on a listed minute after wrapping.
          const cycles = Math.round(
            (rowsTravelled - (targetIndex - minuteIndex)) / minuteValues.length,
          );
          commit(hour24 * 60 + cycles * 60 + targetIndex * step);
        }}
      />

      {twelveHour && (
        <Wheel
          label="Period"
          items={["AM", "PM"]}
          selectedIndex={period === "AM" ? 0 : 1}
          onCommit={(rowsTravelled) => {
            // Each row flips the period; two rows is a full turn back.
            if (rowsTravelled !== 0) commit(minutes + rowsTravelled * 12 * 60);
          }}
        />
      )}

      <span className="gl-sr-only" role="status">
        {formatTime(minutes, twelveHour)}
      </span>
    </div>
  );
});

/**
 * One looping wheel.
 *
 * `pos` is the drum position in rows (fractional while moving, unbounded).
 * `settled` is the integer row last reported to the parent; a gesture
 * reports `target - settled` rows once, when it comes to rest. When the
 * parent changes the value itself, the drum moves to the nearest row that
 * shows the new index, so it never spins the long way round and never
 * echoes the change back as a fresh commit.
 */
function Wheel({
  items,
  selectedIndex,
  onCommit,
  label,
}: {
  items: string[];
  selectedIndex: number;
  onCommit: (rowsTravelled: number, targetIndex: number) => void;
  label: string;
}) {
  const length = items.length;
  const [pos, setPos] = useState(selectedIndex);
  const posRef = useRef(selectedIndex);
  const settledRef = useRef(selectedIndex);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);

  const drumRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | undefined>(undefined);
  // Row the drum is currently animating to, so rapid arrow keys accumulate
  // instead of each re-aiming at the same next row.
  const pendingTargetRef = useRef<number | null>(null);
  const wheelTimerRef = useRef<number | undefined>(undefined);
  const dragRef = useRef<{
    pointerId: number;
    startY: number;
    startPos: number;
    lastY: number;
    lastTime: number;
    velocity: number; // rows per second, signed like pos
    moved: number;
  } | null>(null);
  // A drag that ends on a row must not also click that row.
  const suppressClickUntil = useRef(0);

  const setPosition = useCallback((next: number) => {
    posRef.current = next;
    setPos(next);
  }, []);

  const cancelAnimation = useCallback(() => {
    pendingTargetRef.current = null;
    if (animationRef.current !== undefined) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = undefined;
    }
  }, []);

  /**
   * Come to rest on `target` (an integer row). Gestures report the rows
   * travelled; following a value the parent set (including another wheel
   * carrying into this one) must not, or the carry would be applied twice —
   * minutes wrapping 59 -> 00 would advance the hour, whose wheel would
   * then report its own move and advance it again.
   */
  const settleAt = useCallback(
    (target: number, report = true) => {
      const travelled = target - settledRef.current;
      settledRef.current = target;
      pendingTargetRef.current = null;
      setPosition(target);
      if (report && travelled !== 0) {
        onCommit(travelled, ((target % length) + length) % length);
      }
    },
    [length, onCommit, setPosition],
  );

  /** Ease the drum to an integer row, then report it. */
  const animateTo = useCallback(
    (target: number, report = true) => {
      cancelAnimation();
      pendingTargetRef.current = target;
      const from = posRef.current;
      const distance = target - from;
      const reduced =
        typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced || Math.abs(distance) < 0.001) {
        settleAt(target, report);
        return;
      }
      const duration = Math.min(420, 160 + Math.abs(distance) * 70);
      // The start is taken from the first frame's own timestamp, never
      // performance.now(): the two clocks are not guaranteed the same
      // origin (jsdom's are seconds apart), and mixing them makes t
      // negative, the easing overshoot wildly and the settle — which is
      // what reports the value — arrive seconds late.
      let start: number | undefined;
      const tick = (now: number) => {
        start ??= now;
        const t = Math.max(0, Math.min(1, (now - start) / duration));
        const eased = 1 - Math.pow(1 - t, 3);
        if (t < 1) {
          setPosition(from + distance * eased);
          animationRef.current = requestAnimationFrame(tick);
        } else {
          animationRef.current = undefined;
          settleAt(target, report);
        }
      };
      animationRef.current = requestAnimationFrame(tick);
    },
    [cancelAnimation, setPosition, settleAt],
  );

  // The value changed outside this wheel (the parent set it, or another
  // wheel carried into this one — minutes wrapping advances the hour and
  // may flip the period). Move to the nearest row showing the new index.
  // Our own commits update `settledRef` before reporting, so they arrive
  // here already matching and are ignored: no echo, no feedback loop.
  const previousLength = useRef(length);
  useEffect(() => {
    const currentIndex = ((settledRef.current % length) + length) % length;
    if (previousLength.current !== length) {
      // The drum itself changed size (12h <-> 24h, minute step): row
      // numbers from the old drum mean nothing, so start from the value.
      previousLength.current = length;
      settledRef.current = selectedIndex;
      cancelAnimation();
      setPosition(selectedIndex);
      return;
    }
    if (currentIndex === selectedIndex) return;
    if (dragRef.current) return; // never fight a finger on the drum
    let delta = selectedIndex - currentIndex;
    if (length === 2) {
      delta = 1; // AM <-> PM: either way is one row; go forwards.
    } else {
      // Shortest way round the drum.
      delta = ((delta % length) + length + Math.floor(length / 2)) % length
        - Math.floor(length / 2);
      if (delta === -Math.floor(length / 2) && length % 2 === 0) delta = length / 2;
    }
    animateTo(settledRef.current + delta, false);
  }, [animateTo, cancelAnimation, length, selectedIndex, setPosition]);

  useEffect(
    () => () => {
      cancelAnimation();
      window.clearTimeout(wheelTimerRef.current);
    },
    [cancelAnimation],
  );

  // Mouse wheel / trackpad. A native listener, because React's onWheel is
  // passive at the root and could not stop the page scrolling underneath.
  useEffect(() => {
    const el = drumRef.current;
    if (!el) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      cancelAnimation();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? ROW_HEIGHT * 5 : 1;
      // Wheel down moves to the next value, as scrolling the old list did.
      setPosition(posRef.current + (event.deltaY * unit) / ROW_HEIGHT);
      window.clearTimeout(wheelTimerRef.current);
      wheelTimerRef.current = window.setTimeout(() => {
        animateTo(Math.round(posRef.current));
      }, 120);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [animateTo, cancelAnimation, setPosition]);

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== undefined && event.button !== 0) return;
    cancelAnimation();
    window.clearTimeout(wheelTimerRef.current);
    dragRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startPos: posRef.current,
      lastY: event.clientY,
      lastTime: performance.now(),
      velocity: 0,
      moved: 0,
    };
    setDragging(true);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const now = performance.now();
    const dy = event.clientY - drag.startY;
    drag.moved = Math.max(drag.moved, Math.abs(dy));
    // Dragging up brings the next value into the centre, like iOS.
    const next = drag.startPos - dy / ROW_HEIGHT;
    const elapsed = (now - drag.lastTime) / 1000;
    if (elapsed > 0.001) {
      const instant = (next - posRef.current) / elapsed;
      // Smooth the flick velocity so one jittery sample cannot launch it.
      drag.velocity = drag.velocity * 0.7 + instant * 0.3;
    }
    drag.lastY = event.clientY;
    drag.lastTime = now;
    setPosition(next);
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    if (drag.moved > 4) suppressClickUntil.current = performance.now() + 350;
    // A flick carries a little past the release point, then snaps.
    // A finger that stopped before lifting is not a flick.
    const velocity = performance.now() - drag.lastTime > 80 ? 0 : drag.velocity;
    const projected = cancelled
      ? posRef.current
      : posRef.current + Math.max(-6, Math.min(6, velocity * 0.16));
    animateTo(Math.round(projected));
  };

  const centreRow = Math.round(pos);
  const rows: number[] = [];
  for (let n = centreRow - WINDOW_ROWS; n <= centreRow + WINDOW_ROWS; n++) rows.push(n);

  return (
    <div className="gl-time-column">
      <div className="gl-time-column-glass" aria-hidden>
        <div className="gl-time-column-highlight" />
      </div>
      <div
        ref={drumRef}
        className="gl-time-column-scroll"
        role="listbox"
        aria-label={label}
        aria-activedescendant={`${label}-${((centreRow % length) + length) % length}`}
        tabIndex={0}
        style={{
          // Inline, so the geometry holds whatever the shared stylesheet
          // does: no native scrolling, no snap, the drum is transformed.
          position: "relative",
          height: "100%",
          overflow: "hidden",
          touchAction: "none",
          cursor: dragging ? "grabbing" : "grab",
          userSelect: "none",
          WebkitUserSelect: "none",
          WebkitTapHighlightColor: "transparent",
          outline: "none",
          boxShadow: focused ? "inset 0 0 0 2px var(--gl-ring)" : undefined,
          borderRadius: 12,
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(event) => endDrag(event, false)}
        onPointerCancel={(event) => endDrag(event, true)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            // Arrows wrap like everything else: Down from 11 is 12 (and the
            // period flips), Up from 00 minutes is 59 of the previous hour.
            animateTo((pendingTargetRef.current ?? Math.round(posRef.current)) + (event.key === "ArrowDown" ? 1 : -1));
          } else if (event.key === "PageDown" || event.key === "PageUp") {
            event.preventDefault();
            animateTo((pendingTargetRef.current ?? Math.round(posRef.current)) + (event.key === "PageDown" ? 5 : -5));
          }
        }}
      >
        {rows.map((n) => {
          const index = ((n % length) + length) % length;
          const offset = n - pos; // rows from the centre; 0 is centred
          const isCentre = n === centreRow;
          return (
            <div
              key={n}
              id={isCentre ? `${label}-${index}` : undefined}
              role="option"
              aria-selected={isCentre}
              className={cx(
                "gl-time-column-item",
                isCentre && "gl-time-column-selected",
              )}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                // The row's box is exactly the highlight box when centred:
                // top edge half a row above the column's centre, one row
                // tall, shifted by whole/fractional rows from there.
                top: "50%",
                height: ROW_HEIGHT,
                marginTop: -ROW_HEIGHT / 2,
                transform: `translateY(${offset * ROW_HEIGHT}px)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                lineHeight: 1,
                opacity: Math.max(0.22, 1 - Math.abs(offset) * 0.3),
                fontVariantNumeric: "tabular-nums",
              }}
              onClick={() => {
                if (performance.now() < suppressClickUntil.current) return;
                if (n !== Math.round(posRef.current)) animateTo(n);
              }}
            >
              {items[index]}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Reads "14:05", "2:05 PM" or "2:05PM"; null when the text is not a time. */
function parseTime(value: string, twelveHour: boolean): number | null {
  const match = /^(\d{1,2}):(\d{2})(?:\s*([AaPp][Mm]))?$/.exec(value.trim());
  if (!match) return null;
  let hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  const suffix = match[3]?.toUpperCase();
  if (twelveHour && suffix) {
    const isPm = suffix === "PM";
    hour = (hour % 12) + (isPm ? 12 : 0);
  }
  return hour * 60 + minute;
}

function formatTime(minutes: number, twelveHour: boolean): string {
  const hour24 = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const mm = String(minute).padStart(2, "0");
  if (!twelveHour) return `${String(hour24).padStart(2, "0")}:${mm}`;
  const hour12 = hour24 % 12 || 12;
  return `${hour12}:${mm} ${hour24 >= 12 ? "PM" : "AM"}`;
}
