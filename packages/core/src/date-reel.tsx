"use client";

// DateReel — a date and time picker of wheels that turn through one band across
// them. Adapted from bilalgursen/liquid-glass (MIT, see NOTICE); the segment
// behaviour UI SDK owned there (keyboard, typing, ARIA spinbuttons, the form
// value) is a native implementation here, and the drum motion is the
// reference's, measured frame by frame on Arc UI's Date reel.
//
//        Sep   24   2026    8   55   AM
//      ( Oct   25   2027    9   00   PM )      ← the band: one quiet fill across every reel
//        Nov   26   2028   10   05
//
//   <DateReel aria-label="Send at" defaultValue="2026-12-10T09:00" />
//   <DateReel mode="date" min="2026-01-01" max="2027-12-31" />
//   <DateReel mode="time" minuteStep={5} hourCycle={24} />
//
// Every reel is a segment: the segment's own spinbutton input lies over its
// reel, so the keyboard, typing, the form and assistive technology use it, and
// the reels are drawn over it. The value is an ISO string ("2026-12-10T09:00",
// "2026-12-10" or "09:00"), and `onValueChange` runs once a reel has come to
// rest, and on every change from the keyboard. Flick a reel and it glides on
// and lands on an entry; drag it past its first or last entry and it stretches
// and comes back; a tap above or below the band turns that entry in; the wheel
// turns it too. The month, the day, the hour and the minute go round; the year
// and AM/PM end.
//
// The band is not glass: a flat fill, no engine, no picture of the page. Above
// it, a sharp copy of the reels shows what the band holds.

import {
  forwardRef,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type FocusEvent,
  type ForwardRefExoticComponent,
  type KeyboardEvent,
  type PointerEvent,
  type RefAttributes,
} from "react";

import { cx } from "./internal/cx";
import { rubberBand, stepSpring, type Spring } from "./internal/snapshot/engine";

export type DateReelMode = "datetime" | "date" | "time";

/** Sets the value from elsewhere: the reels turn to it. Make one with `createDateReelController()`. */
export interface DateReelController {
  /** Turn the picker to an ISO value (or clear it with `null`). Returns false for a malformed value. */
  setValue: (value: string | null) => boolean;
  /** The picker's current ISO value, or the last value set before it mounted. */
  getValue: () => string | null;
}

type InternalController = DateReelController & {
  _handlers: Set<(value: string | null) => boolean>;
  _pending: string | null | undefined;
  _current: string | null | undefined;
};

const ISO_SHAPE = /^\d{4}-\d{2}-\d{2}([T ]\d{2}:\d{2})?$|^\d{2}:\d{2}$/;

export function createDateReelController(): DateReelController {
  const controller: InternalController = {
    _handlers: new Set(),
    _pending: undefined,
    _current: undefined,
    setValue(value) {
      if (value !== null && !ISO_SHAPE.test(value)) return false;
      controller._current = value;
      if (!controller._handlers.size) {
        controller._pending = value;
        return true;
      }
      let ok = true;
      for (const handler of controller._handlers) ok = handler(value) && ok;
      return ok;
    },
    getValue() {
      return controller._current ?? controller._pending ?? null;
    },
  };
  return controller;
}

export interface DateReelProps {
  /** Which reels: date and time (default), the date alone, or the time alone. */
  mode?: DateReelMode;
  /** The value, as an ISO string: `"2026-12-10T09:00"`, `"2026-12-10"` or `"09:00"`. Pass it to control the picker. */
  value?: string | null;
  /** The value it starts with when uncontrolled. Left out, the reels start at now; `null` starts empty. */
  defaultValue?: string | null;
  /** Runs once a reel has come to rest on a new entry, and on every change from the keyboard. */
  onValueChange?: (value: string | null) => void;
  /** The earliest value (ISO). Also where the year reel begins (default: 100 years back). */
  min?: string;
  /** The latest value (ISO). Also where the year reel ends (default: 20 years ahead). */
  max?: string;
  /** A 12 or 24 hour clock. Defaults to the locale's. */
  hourCycle?: 12 | 24;
  /** The language for the reels' order, month names and AM/PM. Defaults to the page's. */
  locale?: string;
  /**
   * Dates that can't be chosen: a predicate over the ISO date (`"2026-12-10"`),
   * or a list of them. Date modes only. Choosing one marks the picker invalid
   * (red band text, form validity) but still reports the value, so the user
   * can turn away from it.
   */
  unavailable?: ((date: string) => boolean) | readonly string[];
  /** Minutes between two entries of the minute reel: 1 (default), 5, 10, 15 or 30. */
  minuteStep?: 1 | 5 | 10 | 15 | 30;
  /** The reels turn in, one after another, the first time the picker is seen. Default `true`. */
  intro?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  /** Submits the ISO value under this name. */
  name?: string;
  form?: string;
  /** A controller from `createDateReelController()`, to set the value from elsewhere: the reels turn to it. */
  controller?: DateReelController;
  id?: string;
  className?: string;
  /** On the picker: its width (it is as wide as its reels by default). */
  style?: CSSProperties;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
}

/**
 * The reels' geometry and motion, in rows (one row = `row` px). Measured on
 * Arc UI's Date reel: do not tune casually.
 *   angle   — a row turns the drum this far (radians: 20°)
 *   radius  — the drum's radius, in rows
 *   depth   — how far the eye is, in radii (the perspective that narrows a row as it turns away)
 *   fade    — a row's opacity is cos(angle)^fade
 *   drag    — px the finger moves for one row (about a row of the drum's arc at the band)
 *   friction — a flick glides on with velocity × e^(−friction·t), and lands on the entry it reaches
 *   spring  — a reel let go or stepped by a key settles on this spring
 *   set     — a value set from outside (the controller, a reset) turns the reels on this softer one
 *   stretch — past its first or last entry a reel follows the finger through rubberBand(d, limit, resistance)
 *   wheel   — px of a wheel's deltaY for one row, followed on a stiffer spring (`wheelSpring`)
 *   stagger — seconds between two reels setting off together (the way in, a value set from outside)
 *   intro   — rows each reel turns on its way in (one more for each reel after the first)
 *   reveal  — the reels' fade on their way in: its length, its curve, and how long after its start the reel turns
 */
export const DATE_REEL = {
  row: 36,
  angle: (20 * Math.PI) / 180,
  radius: 3.36,
  depth: 4,
  fade: 1.5,
  drag: 42,
  friction: 3,
  spring: { omega: 17.5, zeta: 1.04 },
  set: { omega: 12.75, zeta: 1.04 },
  stretch: { limit: 3, resistance: 0.5 },
  wheel: 60,
  wheelSpring: { omega: 52.5, zeta: 1.18 },
  stagger: 0.07,
  intro: 6,
  reveal: { duration: 0.36, ease: "cubic-bezier(.22,1,.36,1)", turn: 0.12 },
};

// Rows drawn on each side of the band: past 4, a row has turned away (its angle passes 90°).
const SIDE = 5;
const NODES = SIDE * 2 + 1;

/** Calls `change` whenever the page's language (`<html lang>`) changes: a site that switches language without a reload. */
const onPageLang = (change: () => void) => {
  const watch = new MutationObserver(change);
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  return () => watch.disconnect();
};
/** The fade of a reel on its way in, after the reels before it. */
const fade = (order: number) =>
  `opacity ${DATE_REEL.reveal.duration}s ${DATE_REEL.reveal.ease} ${order * DATE_REEL.stagger}s`;
const mod = (a: number, n: number) => ((a % n) + n) % n;
const pad2 = (v: number) => String(v).padStart(2, "0");
const daysIn = (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate();

type SegmentType = "month" | "day" | "year" | "hour" | "minute" | "dayPeriod";

/** The picker's fields, canonical: the hour is 0–23 whatever the clock shows. */
type Fields = {
  year: number | null;
  month: number | null;
  day: number | null;
  hour24: number | null;
  minute: number | null;
};

const EMPTY: Fields = { year: null, month: null, day: null, hour24: null, minute: null };

function parseValue(value: string | null | undefined, mode: DateReelMode): Fields | null {
  if (value === null || value === undefined) return { ...EMPTY };
  const text = value.trim();
  if (mode === "time") {
    const match = /^(\d{1,2}):(\d{2})$/.exec(text);
    if (!match) return null;
    const hour24 = Number(match[1]);
    const minute = Number(match[2]);
    if (hour24 > 23 || minute > 59) return null;
    return { ...EMPTY, hour24, minute };
  }
  const match =
    mode === "date"
      ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(text)
      : /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/.exec(text);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour24 = mode === "date" ? 0 : Number(match[4]);
  const minute = mode === "date" ? 0 : Number(match[5]);
  if (month < 1 || month > 12 || day < 1 || day > daysIn(year, month) || hour24 > 23 || minute > 59)
    return null;
  return { year, month, day, hour24, minute };
}

function formatValue(fields: Fields, mode: DateReelMode): string | null {
  const { year, month, day, hour24, minute } = fields;
  if (mode === "time") {
    if (hour24 === null || minute === null) return null;
    return `${pad2(hour24)}:${pad2(minute)}`;
  }
  if (year === null || month === null || day === null) return null;
  const date = `${String(year).padStart(4, "0")}-${pad2(month)}-${pad2(Math.min(day, daysIn(year, month)))}`;
  if (mode === "date") return date;
  if (hour24 === null || minute === null) return null;
  return `${date}T${pad2(hour24)}:${pad2(minute)}`;
}

/** Empty fields take now (the minute takes 0), as the reference's compose does. */
function fillEmpty(fields: Fields): Required<Fields> {
  const now = new Date();
  return {
    year: fields.year ?? now.getFullYear(),
    month: fields.month ?? now.getMonth() + 1,
    day: fields.day ?? now.getDate(),
    hour24: fields.hour24 ?? now.getHours(),
    minute: fields.minute ?? 0,
  };
}

/** Now, as fields, on the minute step. */
function nowFields(step: number): Fields {
  const d = new Date();
  d.setMinutes(Math.round(d.getMinutes() / step) * step, 0, 0);
  return {
    year: d.getFullYear(),
    month: d.getMonth() + 1,
    day: d.getDate(),
    hour24: d.getHours(),
    minute: d.getMinutes(),
  };
}

/** A segment's value in its own units (the hour as the clock shows it), or null when empty. */
function segmentValue(type: SegmentType, fields: Fields, cycle: 12 | 24): number | null {
  switch (type) {
    case "month":
      return fields.month;
    case "day":
      return fields.day;
    case "year":
      return fields.year;
    case "minute":
      return fields.minute;
    case "hour":
      return fields.hour24 === null ? null : cycle === 12 ? fields.hour24 % 12 || 12 : fields.hour24;
    case "dayPeriod":
      return fields.hour24 === null ? null : fields.hour24 >= 12 ? 1 : 0;
  }
}

/** Fields with one segment set (empty fields first filled from now), the day clamped to its month. */
function withSegment(
  fields: Fields,
  type: SegmentType,
  value: number,
  cycle: 12 | 24,
): Required<Fields> {
  const next = fillEmpty(fields);
  switch (type) {
    case "month":
      next.month = value;
      break;
    case "day":
      next.day = value;
      break;
    case "year":
      next.year = value;
      break;
    case "minute":
      next.minute = value;
      break;
    case "hour":
      next.hour24 = cycle === 12 ? (value % 12) + ((next.hour24 ?? 0) >= 12 ? 12 : 0) : value;
      break;
    case "dayPeriod":
      next.hour24 = ((next.hour24 ?? 0) % 12) + value * 12;
      break;
  }
  next.day = Math.min(next.day ?? 1, daysIn(next.year ?? 2000, next.month ?? 1));
  return next;
}

/** Fields with one segment cleared. Clearing the hour or AM/PM clears the hour. */
function withoutSegment(fields: Fields, type: SegmentType): Fields {
  const next = { ...fields };
  if (type === "month") next.month = null;
  else if (type === "day") next.day = null;
  else if (type === "year") next.year = null;
  else if (type === "minute") next.minute = null;
  else next.hour24 = null;
  return next;
}

/** The reels' order in this locale, from Intl's own part order. */
function segmentOrder(mode: DateReelMode, locale: string, cycle: 12 | 24): SegmentType[] {
  const options: Intl.DateTimeFormatOptions =
    mode === "date"
      ? { year: "numeric", month: "short", day: "numeric" }
      : mode === "time"
        ? { hour: "numeric", minute: "2-digit", hourCycle: cycle === 12 ? "h12" : "h23" }
        : {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
            hourCycle: cycle === 12 ? "h12" : "h23",
          };
  const wanted = new Set<string>(["month", "day", "year", "hour", "minute", "dayPeriod"]);
  const order: SegmentType[] = [];
  try {
    for (const part of new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).formatToParts(
      Date.UTC(2001, 0, 2, 13, 5),
    )) {
      if (wanted.has(part.type) && !order.includes(part.type as SegmentType))
        order.push(part.type as SegmentType);
    }
  } catch {
    // A locale Intl refuses: fall through to the default order below.
  }
  if (!order.length) {
    if (mode !== "time") order.push("month", "day", "year");
    if (mode !== "date") order.push("hour", "minute");
  }
  if (cycle === 24) return order.filter((type) => type !== "dayPeriod");
  if (mode !== "date" && !order.includes("dayPeriod")) {
    const at = order.indexOf("minute");
    order.splice(at >= 0 ? at + 1 : order.length, 0, "dayPeriod");
  }
  return order;
}

function resolveHourCycle(locale: string, own?: 12 | 24): 12 | 24 {
  if (own) return own;
  try {
    const cycle = new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hourCycle;
    return cycle === "h11" || cycle === "h12" ? 12 : 24;
  } catch {
    return 12;
  }
}

const SEGMENT_NAMES: Record<SegmentType, string> = {
  month: "Month",
  day: "Day",
  year: "Year",
  hour: "Hour",
  minute: "Minute",
  dayPeriod: "AM/PM",
};

function segmentName(type: SegmentType, locale: string): string {
  try {
    const names = new Intl.DisplayNames(locale, { type: "dateTimeField" });
    const name = names.of(type);
    return name ? name.charAt(0).toUpperCase() + name.slice(1) : SEGMENT_NAMES[type];
  } catch {
    return SEGMENT_NAMES[type];
  }
}

/** What a reel shows: its entries (min + i × step, i < count), whether it goes round, and their names. */
type Spec = {
  type: SegmentType;
  min: number;
  count: number;
  step: number;
  cyclic: boolean;
  /** The largest value typing and ARIA admit (the minute's is 59 whatever its step). */
  maxValue: number;
  label: (value: number) => string;
};

type Reel = {
  spec: Spec;
  /** Position in entries (fractional while it turns; a cyclic reel's may leave 0…count, its names go round). */
  pos: number;
  /** The entry the reel was last sent to (an index), and the value the picker holds for it. */
  target: number;
  value: number | null;
  motion: "rest" | "drag" | "glide" | "spring" | "wheel";
  spring: Spring;
  /** The spring it settles on (DATE_REEL.spring, or DATE_REEL.set for a value set from outside). */
  pace: { omega: number; zeta: number };
  /** Glide: the rate the remaining distance falls at (per second). */
  rate: number;
  /** Seconds before its motion starts (a stagger). */
  wait: number;
  /** The motion is the user's: commit the entry it lands on. */
  commit: boolean;
  wheelTarget: number;
  wheelIdle: number;
  drag: { y0: number; pos0: number; samples: { t: number; y: number }[]; moved: number; pointer: number } | null;
  el: HTMLElement | null;
  drum: HTMLElement[];
  lens: HTMLElement[];
  shown: string[];
};

const indexOf = (spec: Spec, value: number) => Math.round((value - spec.min) / spec.step);
const valueAt = (spec: Spec, i: number) =>
  spec.min + (spec.cyclic ? mod(i, spec.count) : Math.max(0, Math.min(spec.count - 1, i))) * spec.step;

/** All the reels of one picker, and the one loop that turns them. */
class Reels {
  reels = new Map<SegmentType, Reel>();
  raf = 0;
  last = 0;
  reduced = false;
  commit: (type: SegmentType, value: number) => void = () => {};
  /** When a key last went down in a reel: a value that changes just after it is the key's. */
  keyAt = -Infinity;

  wake() {
    if (this.raf || typeof window === "undefined") return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  frame = (now: number) => {
    this.raf = 0;
    const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    let moving = false;
    for (const reel of this.reels.values()) {
      if (this.step(reel, dt)) moving = true;
      this.draw(reel);
    }
    if (moving) this.wake();
  };

  /** Sends a reel to an entry on the spring, from where it is and as fast as it goes. */
  settle(reel: Reel, target: number, { commit = false, wait = 0, pace = DATE_REEL.spring } = {}) {
    reel.target = target;
    reel.pace = pace;
    reel.commit = commit;
    reel.wait = wait;
    reel.motion = "spring";
    reel.spring.x = reel.pos;
    if (this.reduced) reel.wait = 0;
    this.wake();
  }

  /** The entry a reel would land on from where it is, going `delta` entries on (clamped when it ends). */
  land(reel: Reel, at: number) {
    const i = Math.round(at);
    return reel.spec.cyclic ? i : Math.max(0, Math.min(reel.spec.count - 1, i));
  }

  step(reel: Reel, dt: number): boolean {
    if (reel.motion === "rest" || reel.motion === "drag") return false;
    if (reel.wait > 0) {
      reel.wait -= dt;
      return true;
    }
    if (this.reduced) {
      reel.pos = reel.target;
      return this.rest(reel);
    }
    if (reel.motion === "glide") {
      const left = (reel.target - reel.pos) * Math.exp(-reel.rate * dt);
      reel.pos = reel.target - left;
      reel.spring.v = reel.rate * left;
      if (Math.abs(left) < 0.002) {
        reel.pos = reel.target;
        return this.rest(reel);
      }
      return true;
    }
    if (reel.motion === "wheel") {
      reel.wheelIdle += dt;
      if (reel.wheelIdle > 0.15) reel.wheelTarget = this.land(reel, reel.wheelTarget);
      const moving = stepSpring(reel.spring, reel.wheelTarget, DATE_REEL.wheelSpring, dt);
      reel.pos = reel.spring.x;
      if (!moving && reel.wheelIdle > 0.15) {
        reel.target = reel.wheelTarget;
        return this.rest(reel);
      }
      return true;
    }
    const moving = stepSpring(reel.spring, reel.target, reel.pace, dt);
    reel.pos = reel.spring.x;
    return moving || !this.rest(reel);
  }

  /** The reel has landed: keep its position small, and hand the picker the entry if the user turned it there. */
  rest(reel: Reel) {
    const { spec } = reel;
    reel.motion = "rest";
    reel.spring.v = 0;
    if (spec.cyclic) {
      const wrapped = mod(reel.target, spec.count);
      reel.pos += wrapped - reel.target;
      reel.target = wrapped;
    }
    reel.spring.x = reel.pos;
    if (reel.commit) {
      reel.commit = false;
      const value = valueAt(spec, reel.target);
      if (value !== reel.value) {
        reel.value = value;
        this.commit(spec.type, value);
      }
    }
    return false;
  }

  /** Lays the reel's rows on the drum: up and down a circle, narrowed by perspective, faded as they turn away. */
  draw(reel: Reel) {
    const { row, angle, radius, depth, fade: fadePower } = DATE_REEL;
    const R = radius * row;
    const D = depth * R;
    const base = Math.round(reel.pos);
    for (let k = -SIDE; k <= SIDE; k++) {
      const i = base + k;
      const slot = mod(i, NODES);
      const off = i - reel.pos;
      const theta = off * angle;
      const inside = reel.spec.cyclic || (i >= 0 && i < reel.spec.count);
      const text = inside ? reel.spec.label(valueAt(reel.spec, i)) : "";
      const visible = Math.abs(theta) < Math.PI / 2 - 1e-3;
      const cos = Math.cos(theta);
      const p = D / (D + R * (1 - cos));
      const transform = visible
        ? `translate3d(0px, ${(R * Math.sin(theta)).toFixed(2)}px, 0px) scale(${p.toFixed(4)}, ${(p * cos).toFixed(4)})`
        : "scale(0)";
      const opacity = visible ? Math.pow(cos, fadePower).toFixed(3) : "0";
      for (const [nodes, lens] of [
        [reel.drum, false],
        [reel.lens, true],
      ] as const) {
        const node = nodes[slot];
        if (!node) continue;
        if (reel.shown[slot + (lens ? NODES : 0)] !== text) {
          node.textContent = text;
          reel.shown[slot + (lens ? NODES : 0)] = text;
        }
        node.style.transform = transform;
        node.style.opacity = lens ? (visible ? "1" : "0") : opacity;
      }
    }
  }
}

/** The names of a type's entries in this locale. */
function specOf(
  type: SegmentType,
  locale: string,
  step: number,
  years: [number, number],
  cycle: 12 | 24,
  dayCount: number,
): Spec {
  if (type === "month") {
    const fmt = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" });
    const names = Array.from({ length: 12 }, (_, m) => fmt.format(Date.UTC(2001, m, 1)));
    return { type, min: 1, count: 12, step: 1, cyclic: true, maxValue: 12, label: (v) => names[v - 1] ?? "" };
  }
  if (type === "year")
    return {
      type,
      min: years[0],
      count: years[1] - years[0] + 1,
      step: 1,
      cyclic: false,
      maxValue: years[1],
      label: String,
    };
  if (type === "dayPeriod") {
    const fmt = new Intl.DateTimeFormat(locale, { hour: "numeric", hour12: true, timeZone: "UTC" });
    const name = (h: number) =>
      fmt.formatToParts(Date.UTC(2001, 0, 1, h)).find((p) => p.type === "dayPeriod")?.value ??
      (h < 12 ? "AM" : "PM");
    const names = [name(9), name(21)];
    return { type, min: 0, count: 2, step: 1, cyclic: false, maxValue: 1, label: (v) => names[v] ?? "" };
  }
  if (type === "day")
    return { type, min: 1, count: dayCount, step: 1, cyclic: true, maxValue: dayCount, label: String };
  if (type === "hour") {
    const min = cycle === 12 ? 1 : 0;
    const max = cycle === 12 ? 12 : 23;
    return {
      type,
      min,
      count: max - min + 1,
      step: 1,
      cyclic: true,
      maxValue: max,
      label: (v) => (cycle === 24 ? pad2(v) : String(v)),
    };
  }
  return {
    type,
    min: 0,
    count: Math.floor(59 / step) + 1,
    step,
    cyclic: true,
    maxValue: 59,
    label: pad2,
  };
}

/** The labels a column must be as wide as: every entry when there are few, else the longest ones. */
function sizerLabels(spec: Spec): string[] {
  if (spec.count <= 60)
    return Array.from({ length: spec.count }, (_, i) => spec.label(spec.min + i * spec.step));
  let longest = 0;
  const labels: string[] = [];
  for (let i = 0; i < spec.count; i++) {
    const label = spec.label(spec.min + i * spec.step);
    if (label.length > longest) {
      longest = label.length;
      labels.length = 0;
      labels.push(label);
    } else if (label.length === longest && !labels.includes(label) && labels.length < 24) {
      labels.push(label);
    }
  }
  return labels;
}

type Segment = { type: SegmentType; value: number | null };

type Actions = {
  commitSegment: (type: SegmentType, value: number) => void;
  clearSegment: (type: SegmentType) => void;
  focusSegment: (from: SegmentType, direction: 1 | -1) => void;
  registerInput: (type: SegmentType, node: HTMLInputElement | null) => void;
};

export const DateReel: ForwardRefExoticComponent<DateReelProps & RefAttributes<HTMLDivElement>> =
  /* @__PURE__ */ forwardRef<HTMLDivElement, DateReelProps>(function DateReel(
    {
      mode = "datetime",
      value,
      defaultValue,
      onValueChange,
      min,
      max,
      hourCycle,
      locale,
      unavailable,
      minuteStep = 1,
      intro = true,
      disabled = false,
      readOnly = false,
      required = false,
      name,
      form,
      controller,
      id,
      className,
      style,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
    },
    forwardedRef,
  ) {
    const reels = useMemo(() => new Reels(), []);
    // Month names and AM/PM in the page's language; English on the server and
    // while hydrating. Followed while the picker is on the page: a site that
    // switches language without a reload reorders the reels and, where the
    // locale's clock differs, gains or loses the AM/PM reel.
    const names = useSyncExternalStore(
      onPageLang,
      () => locale ?? (document.documentElement.lang || navigator.language),
      () => locale ?? "en-US",
    );
    const cycle = resolveHourCycle(names, hourCycle);
    const order = useMemo(() => segmentOrder(mode, names, cycle), [mode, names, cycle]);

    const [fields, setFields] = useState<Fields>(() => {
      if (value !== undefined) return parseValue(value, mode) ?? { ...EMPTY };
      if (defaultValue !== undefined) return parseValue(defaultValue, mode) ?? { ...EMPTY };
      return nowFields(minuteStep);
    });
    const fieldsRef = useRef(fields);
    fieldsRef.current = fields;
    const currentValue = formatValue(fields, mode);
    const lastNotified = useRef<string | null>(currentValue);
    const root = useRef<HTMLDivElement | null>(null);
    const formInput = useRef<HTMLInputElement | null>(null);
    const inputs = useRef(new Map<SegmentType, HTMLInputElement>());
    const [introState, setIntro] = useState<"wait" | "play" | "done">(intro ? "wait" : "done");

    const setRootRef = (node: HTMLDivElement | null) => {
      root.current = node;
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    };

    /** Hands the picker new fields; reports the value when it changed and the change is the user's. */
    const applyFields = (next: Fields, notify: boolean) => {
      fieldsRef.current = next;
      setFields(next);
      const iso = formatValue(next, mode);
      const internal = controller as InternalController | undefined;
      if (internal && "_current" in internal) internal._current = iso;
      if (notify && iso !== lastNotified.current) {
        lastNotified.current = iso;
        onValueChange?.(iso);
      } else if (!notify) {
        lastNotified.current = iso;
      }
    };
    const applyRef = useRef(applyFields);
    applyRef.current = applyFields;

    // A reel that has come to rest commits its entry; empty fields fill from now.
    reels.commit = (type, segment) => {
      applyRef.current(withSegment(fieldsRef.current, type, segment, cycle), true);
    };

    const actions: Actions = {
      commitSegment: (type, segment) =>
        applyFields(withSegment(fieldsRef.current, type, segment, cycle), true),
      clearSegment: (type) => applyFields(withoutSegment(fieldsRef.current, type), true),
      focusSegment: (from, direction) => {
        const at = order.indexOf(from);
        const next = order[at + direction];
        if (next) inputs.current.get(next)?.focus();
      },
      registerInput: (type, node) => {
        if (node) inputs.current.set(type, node);
        else inputs.current.delete(type);
      },
    };

    // Controlled: a new `value` from the parent turns the reels to it (the
    // softer spring, through ReelRow). It is not reported back.
    const lastProp = useRef(value);
    useLayoutEffect(() => {
      if (value === lastProp.current) return;
      lastProp.current = value;
      if (value !== undefined) applyRef.current(parseValue(value, mode) ?? { ...EMPTY }, false);
    }, [value, mode]);

    // The controller: setValue from elsewhere turns the reels and reports, as
    // the reference's does. A value set before mount is applied on mount.
    useEffect(() => {
      if (!controller) return;
      const internal = controller as InternalController;
      if (!("_handlers" in internal)) {
        const preset = controller.getValue();
        if (preset !== null && preset !== formatValue(fieldsRef.current, mode)) {
          const parsed = parseValue(preset, mode);
          if (parsed) applyRef.current(parsed, true);
        }
        return;
      }
      const handler = (next: string | null) => {
        const parsed = parseValue(next, mode);
        if (!parsed) return false;
        applyRef.current(parsed, true);
        return true;
      };
      internal._handlers.add(handler);
      if (internal._pending !== undefined) {
        const pending = internal._pending;
        internal._pending = undefined;
        if (pending !== formatValue(fieldsRef.current, mode)) handler(pending);
      } else {
        internal._current = formatValue(fieldsRef.current, mode);
      }
      return () => {
        internal._handlers.delete(handler);
      };
      // Mount and controller identity only: mode changes keep the same handler
      // shape, and the handler reads the mode it was made with.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [controller]);

    useEffect(() => {
      if (typeof window.matchMedia !== "function") return;
      const media = window.matchMedia("(prefers-reduced-motion: reduce)");
      const read = () => (reels.reduced = media.matches);
      read();
      media.addEventListener("change", read);
      return () => {
        media.removeEventListener("change", read);
        reels.stop();
      };
    }, [reels]);

    // The way in: the first time half of it is on screen, each reel turns in
    // from DATE_REEL.intro rows back (a reel that ends comes from its other
    // end), one after another, as it fades in.
    useEffect(() => {
      if (introState !== "wait" || !root.current) return;
      if (reels.reduced || typeof IntersectionObserver === "undefined") {
        setIntro("done");
        return;
      }
      const el = root.current;
      const io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          io.disconnect();
          let at = 0;
          for (const reel of reels.reels.values()) {
            const { spec } = reel;
            const to = reel.target;
            let from = to - DATE_REEL.intro - at;
            if (!spec.cyclic && from < 0)
              from =
                to + DATE_REEL.intro + at < spec.count
                  ? to + DATE_REEL.intro + at
                  : to === 0
                    ? Math.min(spec.count - 1, 1)
                    : 0;
            reel.pos = from;
            reel.motion = "glide";
            reel.rate = DATE_REEL.friction;
            reel.wait = at * DATE_REEL.stagger + DATE_REEL.reveal.turn;
            reel.commit = false;
            reels.draw(reel);
            at++;
          }
          setIntro("play");
          reels.wake();
        },
        { threshold: 0.5 },
      );
      io.observe(el);
      return () => io.disconnect();
    }, [introState, reels]);

    const thisYear = new Date().getFullYear();
    const years: [number, number] =
      mode === "time"
        ? [thisYear - 100, thisYear + 20]
        : [
            min ? Number(min.slice(0, 4)) || thisYear - 100 : thisYear - 100,
            max ? Number(max.slice(0, 4)) || thisYear + 20 : thisYear + 20,
          ];
    const dayCount = daysIn(fields.year ?? thisYear, fields.month ?? new Date().getMonth() + 1);
    const segments: Segment[] = order.map((type) => ({
      type,
      value: segmentValue(type, fields, cycle),
    }));

    // Invalid: outside min/max, or a date that can't be chosen. The value is
    // still reported; the band text goes red and the form input carries the
    // validity, as the reference's invalid state does.
    const bound = (limit: string | undefined, end: boolean) => {
      if (!limit) return undefined;
      if (mode === "datetime" && limit.length === 10) return limit + (end ? "T23:59" : "T00:00");
      return limit;
    };
    const unavailableDate =
      currentValue !== null &&
      mode !== "time" &&
      unavailable !== undefined &&
      (typeof unavailable === "function"
        ? unavailable(currentValue.slice(0, 10))
        : unavailable.includes(currentValue.slice(0, 10)));
    const invalid =
      currentValue !== null &&
      ((bound(min, false) !== undefined && currentValue < bound(min, false)!) ||
        (bound(max, true) !== undefined && currentValue > bound(max, true)!) ||
        unavailableDate);

    useEffect(() => {
      formInput.current?.setCustomValidity(
        invalid ? "Choose an available date and time." : "",
      );
    }, [invalid]);

    return (
      <div
        ref={setRootRef}
        id={id}
        role="group"
        aria-label={ariaLabel ?? (ariaLabelledBy ? undefined : mode === "date" ? "Date" : mode === "time" ? "Time" : "Date and time")}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        aria-disabled={disabled || undefined}
        aria-invalid={invalid || undefined}
        data-mode={mode}
        data-disabled={disabled ? "" : undefined}
        data-invalid={invalid ? "" : undefined}
        data-reel-intro={introState === "wait" ? "" : undefined}
        className={cx("gl-date-reel", className)}
        style={{
          ...style,
          position: "relative",
          display: "inline-flex",
          userSelect: "none",
          WebkitUserSelect: "none",
        }}
      >
        <div style={{ position: "relative", isolation: "isolate", display: "flex" }}>
          <ReelRow
            segments={segments}
            disabled={disabled}
            readOnly={readOnly}
            required={required}
            invalid={invalid}
            reels={reels}
            locale={names}
            step={minuteStep}
            years={years}
            cycle={cycle}
            dayCount={dayCount}
            actions={actions}
            playing={introState === "play"}
            waiting={introState === "wait"}
          />
        </div>
        {name || required ? (
          <input
            ref={formInput}
            type="text"
            name={name}
            form={form}
            value={currentValue ?? ""}
            required={required}
            disabled={disabled}
            autoComplete="off"
            tabIndex={-1}
            aria-hidden
            onChange={() => {}}
            style={{
              position: "absolute",
              width: 1,
              height: 1,
              opacity: 0,
              pointerEvents: "none",
              border: 0,
              padding: 0,
              margin: 0,
            }}
          />
        ) : null}
      </div>
    );
  });

function ReelRow({
  segments,
  disabled,
  readOnly,
  required,
  invalid,
  reels,
  locale,
  step,
  years,
  cycle,
  dayCount,
  actions,
  playing,
  waiting,
}: {
  segments: Segment[];
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  invalid: boolean;
  reels: Reels;
  locale: string;
  step: number;
  years: [number, number];
  cycle: 12 | 24;
  dayCount: number;
  actions: Actions;
  playing: boolean;
  waiting: boolean;
}) {
  const height = 2 * DATE_REEL.radius * DATE_REEL.row;

  // A value that changed from outside the reels (a key, a typed digit, the
  // controller, a month that shortens the day) turns the reels to it on the
  // spring, the shorter way round, one after another. A key or a typed digit
  // turns them on the spring a release lands on; the controller, on a softer
  // one.
  useLayoutEffect(() => {
    const pace = performance.now() - reels.keyAt < 250 ? DATE_REEL.spring : DATE_REEL.set;
    let at = 0;
    for (const segment of segments) {
      const reel = reels.reels.get(segment.type);
      if (!reel || segment.value === null) continue;
      // A value past a reel that ends (a year typed outside its wheel) holds
      // the reel at its end.
      const want = reel.spec.cyclic
        ? indexOf(reel.spec, segment.value)
        : Math.max(0, Math.min(reel.spec.count - 1, indexOf(reel.spec, segment.value)));
      const current = reel.spec.cyclic ? mod(reel.target, reel.spec.count) : reel.target;
      reel.value = segment.value;
      if (want === current) continue;
      if (reel.motion === "drag") continue;
      let to = want;
      if (reel.spec.cyclic) {
        const n = reel.spec.count;
        let d = mod(want - current, n);
        if (d > n / 2) d -= n;
        to = reel.target + d;
      }
      reels.settle(reel, to, { wait: at * DATE_REEL.stagger, pace });
      at++;
    }
  });

  return (
    <>
      {/* The band: one flat fill across every reel, behind the entry each one holds. */}
      <div
        aria-hidden
        style={{
          pointerEvents: "none",
          position: "absolute",
          insetInline: 0,
          zIndex: 1,
          borderRadius: 12,
          background: "color-mix(in srgb, var(--gl-selection) 55%, transparent)",
          top: height / 2 - DATE_REEL.row / 2,
          height: DATE_REEL.row,
        }}
      />
      {segments.map((segment, i) => (
        <ReelColumn
          key={segment.type}
          segment={segment}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          invalid={invalid}
          order={i}
          reels={reels}
          locale={locale}
          step={step}
          years={years}
          cycle={cycle}
          dayCount={dayCount}
          actions={actions}
          height={height}
          playing={playing}
          waiting={waiting}
        />
      ))}
    </>
  );
}

/** PageUp/PageDown entries, where the reference left the step to UI SDK. */
const PAGE_STEPS: Record<SegmentType, number> = {
  month: 3,
  day: 7,
  year: 5,
  hour: 3,
  minute: 10,
  dayPeriod: 1,
};

function ReelColumn({
  segment,
  disabled,
  readOnly,
  required,
  invalid,
  order,
  reels,
  locale,
  step,
  years,
  cycle,
  dayCount,
  actions,
  height,
  playing,
  waiting,
}: {
  segment: Segment;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
  invalid: boolean;
  order: number;
  reels: Reels;
  locale: string;
  step: number;
  years: [number, number];
  cycle: 12 | 24;
  dayCount: number;
  actions: Actions;
  height: number;
  playing: boolean;
  waiting: boolean;
}) {
  const el = useRef<HTMLDivElement>(null);
  const drum = useRef<HTMLSpanElement>(null);
  const lens = useRef<HTMLSpanElement>(null);
  const input = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [ring, setRing] = useState(false);
  const [buffer, setBuffer] = useState("");
  const bufferAt = useRef(0);
  const spec = useMemo(
    () => specOf(segment.type, locale, step, years, cycle, dayCount),
    [segment.type, locale, step, years, cycle, dayCount],
  );

  // The reel's model: made once, its entries kept up to date (a month changes the days).
  useLayoutEffect(() => {
    let reel = reels.reels.get(segment.type);
    const raw = segment.value === null ? 0 : indexOf(spec, segment.value);
    const at = spec.cyclic ? raw : Math.max(0, Math.min(spec.count - 1, raw));
    if (!reel) {
      reel = {
        spec,
        pos: at,
        target: at,
        value: segment.value,
        motion: "rest",
        spring: { x: at, v: 0 },
        pace: DATE_REEL.spring,
        rate: DATE_REEL.friction,
        wait: 0,
        commit: false,
        wheelTarget: at,
        wheelIdle: 0,
        drag: null,
        el: null,
        drum: [],
        lens: [],
        shown: [],
      };
      reels.reels.set(segment.type, reel);
    } else if (reel.spec !== spec) {
      const resting = reel.motion === "rest";
      reel.spec = spec;
      if (resting) reel.pos = reel.target = reel.spring.x = at;
    }
    reel.el = el.current;
    reel.drum = Array.from(drum.current?.children ?? []) as HTMLElement[];
    reel.lens = Array.from(lens.current?.children ?? []) as HTMLElement[];
    reel.shown = [];
    reels.draw(reel);
    // segment.value is read for the first position only; later values turn
    // the reel through ReelRow.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reels, segment.type, spec]);

  useEffect(() => () => void reels.reels.delete(segment.type), [reels, segment.type]);

  // The wheel turns the reel too (not the page); it lands on the nearest entry once the wheel stops.
  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const onWheel = (e: WheelEvent) => {
      const reel = reels.reels.get(segment.type);
      if (!reel || disabled || readOnly) return;
      e.preventDefault();
      const dy =
        e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * node.clientHeight : e.deltaY;
      if (reel.motion !== "wheel") {
        reel.wheelTarget = reel.motion === "rest" ? reel.target : reel.pos;
        reel.spring.x = reel.pos;
      }
      reel.motion = "wheel";
      reel.commit = true;
      reel.wait = 0;
      reel.wheelIdle = 0;
      reel.wheelTarget += dy / DATE_REEL.wheel;
      if (!spec.cyclic)
        reel.wheelTarget = Math.max(0, Math.min(spec.count - 1, reel.wheelTarget));
      reels.wake();
    };
    node.addEventListener("wheel", onWheel, { passive: false });
    return () => node.removeEventListener("wheel", onWheel);
  }, [reels, segment.type, disabled, readOnly, spec]);

  const rowPx = DATE_REEL.drag;

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const reel = reels.reels.get(segment.type);
    if (!reel || disabled || e.button !== 0) return;
    // The press focuses the reel's input (for the keyboard) without placing a
    // caret or selecting, and without the focus ring: an input shows it
    // however it was focused, so a press marks it (`data-pressed`) and the
    // ring waits for a key.
    e.preventDefault();
    if (input.current) {
      input.current.dataset.pressed = "";
      input.current.focus({ preventScroll: true });
    }
    setRing(false);
    if (readOnly) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    // A reel caught while it turns stops where it is.
    reel.motion = "drag";
    reel.wait = 0;
    reel.drag = {
      y0: e.clientY,
      pos0: reel.pos,
      samples: [{ t: performance.now(), y: e.clientY }],
      moved: 0,
      pointer: e.pointerId,
    };
    setDragging(true);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const reel = reels.reels.get(segment.type);
    const drag = reel?.drag;
    if (!reel || !drag || drag.pointer !== e.pointerId) return;
    drag.moved = Math.max(drag.moved, Math.abs(e.clientY - drag.y0));
    drag.samples.push({ t: performance.now(), y: e.clientY });
    if (drag.samples.length > 8) drag.samples.shift();
    // One row per row of arc at the band: the drum's face moves with the finger.
    const raw = drag.pos0 - (e.clientY - drag.y0) / rowPx;
    const { limit, resistance } = DATE_REEL.stretch;
    const last = reel.spec.count - 1;
    reel.pos = reel.spec.cyclic
      ? raw
      : raw < 0
        ? -rubberBand(-raw, limit, resistance)
        : raw > last
          ? last + rubberBand(raw - last, limit, resistance)
          : raw;
    reels.draw(reel);
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const reel = reels.reels.get(segment.type);
    const drag = reel?.drag;
    if (!reel || !drag || drag.pointer !== e.pointerId) return;
    reel.drag = null;
    setDragging(false);
    const reelSpec = reel.spec;
    // A tap off the band turns the entry that was tapped in.
    if (drag.moved < 4 && e.type === "pointerup") {
      const box = e.currentTarget.getBoundingClientRect();
      const R = DATE_REEL.radius * DATE_REEL.row;
      const y = Math.max(-1, Math.min(1, (e.clientY - (box.top + box.height / 2)) / R));
      const rows = Math.asin(y) / DATE_REEL.angle;
      reels.settle(reel, reels.land(reel, reel.pos + rows), { commit: true });
      return;
    }
    // The finger's speed over its last moves (60 ms), in entries a second:
    // none if it had stopped.
    const now = performance.now();
    const recent = drag.samples.filter((s) => now - s.t < 60);
    const first = recent[0];
    const end = recent[recent.length - 1];
    const span = first && end ? (end.t - first.t) / 1000 : 0;
    const v = span > 0.004 && first && end ? -((end.y - first.y) / rowPx) / span : 0;
    reel.spring.v = v;
    const past = !reelSpec.cyclic && (reel.pos < 0 || reel.pos > reelSpec.count - 1);
    if (!past && Math.abs(v) > 0.5) {
      // A flick glides on and slows by friction; it lands on the entry it
      // reaches, and the glide is reshaped a little so that it ends there
      // exactly.
      const target = reels.land(reel, reel.pos + v / DATE_REEL.friction);
      const rate = v / (target - reel.pos);
      if (rate > 1 && rate < 8) {
        reel.target = target;
        reel.rate = rate;
        reel.motion = "glide";
        reel.commit = true;
        reel.wait = 0;
        reels.wake();
        return;
      }
      reels.settle(reel, target, { commit: true });
      reel.spring.v = v;
      return;
    }
    reels.settle(reel, reels.land(reel, reel.pos), { commit: true });
  };

  // The segment's keyboard, native: arrows step an entry (the year and AM/PM
  // end where their wheels end, the rest go round), PageUp/PageDown step
  // further, Home/End go to the ends, Left/Right move between segments,
  // digits type the entry, Backspace/Delete clear it. With a minute step,
  // the arrows go from entry to entry and a typed minute between two entries
  // is taken to the nearer one when the reel is left.
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    reels.keyAt = performance.now();
    if (e.key !== "Shift") {
      delete e.currentTarget.dataset.pressed;
      if (e.currentTarget.matches(":focus-visible")) setRing(true);
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      setBuffer("");
      actions.focusSegment(segment.type, e.key === "ArrowRight" ? 1 : -1);
      return;
    }
    if (readOnly || disabled) return;
    const reel = reels.reels.get(segment.type);
    // The entry the band holds, for stepping from an empty segment.
    const base =
      segment.value ??
      (reel ? valueAt(spec, reel.spec.cyclic ? mod(reel.target, spec.count) : reel.target) : spec.min);
    const at = indexOf(spec, base);
    const commitIndex = (to: number) => {
      e.preventDefault();
      setBuffer("");
      actions.commitSegment(segment.type, valueAt(spec, to));
    };
    switch (e.key) {
      case "ArrowUp":
        commitIndex(spec.cyclic ? at + 1 : Math.min(spec.count - 1, at + 1));
        return;
      case "ArrowDown":
        commitIndex(spec.cyclic ? at - 1 : Math.max(0, at - 1));
        return;
      case "PageUp": {
        const by = spec.type === "minute" && spec.step > 1 ? 3 : PAGE_STEPS[spec.type];
        commitIndex(spec.cyclic ? at + by : Math.min(spec.count - 1, at + by));
        return;
      }
      case "PageDown": {
        const by = spec.type === "minute" && spec.step > 1 ? 3 : PAGE_STEPS[spec.type];
        commitIndex(spec.cyclic ? at - by : Math.max(0, at - by));
        return;
      }
      case "Home":
        commitIndex(0);
        return;
      case "End":
        commitIndex(spec.count - 1);
        return;
      case "Backspace":
      case "Delete":
        e.preventDefault();
        setBuffer("");
        if (segment.value !== null) actions.clearSegment(segment.type);
        return;
      default:
        break;
    }
    if (spec.type === "dayPeriod" && /^[apAP]$/.test(e.key)) {
      e.preventDefault();
      actions.commitSegment(segment.type, e.key.toLowerCase() === "a" ? 0 : 1);
      return;
    }
    if (/^[0-9]$/.test(e.key) && spec.type !== "dayPeriod") {
      e.preventDefault();
      typeDigit(e.key);
      return;
    }
    // Nothing else edits the segment: its text is the reel's, out of sight.
    if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) e.preventDefault();
  };

  const typeDigit = (digit: string) => {
    const now = performance.now();
    const fresh = now - bufferAt.current > 1000 ? "" : buffer;
    bufferAt.current = now;
    if (spec.type === "year") {
      const next = (fresh + digit).slice(-4);
      setBuffer(next);
      if (next.length === 4) {
        setBuffer("");
        actions.commitSegment(segment.type, Number(next));
        actions.focusSegment(segment.type, 1);
      }
      return;
    }
    let next = fresh + digit;
    let value = Number(next);
    if (value > spec.maxValue || value < spec.min) {
      // Past the end: this digit starts the entry again.
      next = digit;
      value = Number(digit);
      if (value > spec.maxValue) return;
    }
    if (value < spec.min) {
      // A leading zero on its way somewhere (the hour "0" of "09"): wait.
      setBuffer(next);
      return;
    }
    setBuffer(next);
    actions.commitSegment(segment.type, value);
    const digits = String(spec.maxValue).length;
    if (next.length >= digits || value * 10 > spec.maxValue) {
      setBuffer("");
      actions.focusSegment(segment.type, 1);
    }
  };

  const onBlur = (e: FocusEvent<HTMLInputElement>) => {
    delete e.currentTarget.dataset.pressed;
    setRing(false);
    if (!readOnly && !disabled) {
      if (spec.type === "year" && buffer) {
        actions.commitSegment(segment.type, Number(buffer));
      } else if (
        spec.step > 1 &&
        segment.value !== null &&
        segment.value % spec.step !== 0
      ) {
        actions.commitSegment(segment.type, valueAt(spec, indexOf(spec, segment.value)));
      }
    }
    setBuffer("");
  };

  const labels = useMemo(() => sizerLabels(spec), [spec]);
  const itemStyle: CSSProperties = {
    position: "absolute",
    insetInline: 0,
    top: "50%",
    height: DATE_REEL.row,
    marginTop: -DATE_REEL.row / 2,
    lineHeight: `${DATE_REEL.row}px`,
    textAlign: "center",
    whiteSpace: "nowrap",
    opacity: 0,
    willChange: "transform",
  };
  const text = buffer || (segment.value === null ? "" : spec.label(segment.value));

  return (
    <div
      ref={el}
      data-reel={segment.type}
      data-dragging={dragging ? "" : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className="gl-date-reel-column"
      style={
        {
          position: "relative",
          height,
          paddingInline: 8,
          fontSize: 18,
          fontVariantNumeric: "tabular-nums",
          cursor: disabled ? "default" : dragging ? "grabbing" : "grab",
          touchAction: "none",
          opacity: disabled ? 0.5 : undefined,
          "--reel-i": order,
        } as CSSProperties
      }
    >
      {/* As wide as its widest entry. */}
      <span
        aria-hidden
        style={{
          visibility: "hidden",
          display: "grid",
          fontWeight: 500,
          height: DATE_REEL.row,
          lineHeight: `${DATE_REEL.row}px`,
          marginTop: height / 2 - DATE_REEL.row / 2,
        }}
      >
        {labels.map((label, i) => (
          <span
            key={i}
            style={{ gridColumnStart: 1, gridRowStart: 1, whiteSpace: "nowrap" }}
          >
            {label}
          </span>
        ))}
      </span>
      {/* The drum: every row, faint, under the band. */}
      <span
        ref={drum}
        aria-hidden
        data-reel-drum=""
        style={{
          pointerEvents: "none",
          position: "absolute",
          insetInline: 8,
          top: 0,
          bottom: 0,
          zIndex: 0,
          color: "var(--gl-muted)",
          opacity: waiting ? 0 : 1,
          transition: fade(playing ? order : 0),
        }}
      >
        {Array.from({ length: NODES }, (_, i) => (
          <span key={i} data-reel-item="" style={itemStyle} />
        ))}
      </span>
      {/* What the band holds, sharp, over it. */}
      <span
        ref={lens}
        aria-hidden
        data-reel-drum=""
        data-reel-window=""
        style={{
          pointerEvents: "none",
          position: "absolute",
          insetInline: 8,
          zIndex: 2,
          overflow: "hidden",
          fontWeight: 500,
          color: invalid ? "var(--gl-destructive)" : "var(--gl-foreground)",
          top: height / 2 - DATE_REEL.row / 2,
          height: DATE_REEL.row,
          opacity: waiting ? 0 : 1,
          transition: fade(playing ? order : 0),
        }}
      >
        {Array.from({ length: NODES }, (_, i) => (
          <span
            key={i}
            data-reel-item=""
            style={{ ...itemStyle, top: DATE_REEL.row / 2 }}
          />
        ))}
      </span>
      {/* The segment: the spinbutton the keyboard, the form and assistive
          technology use, over the whole reel, its text out of sight. No
          on-screen keyboard: on a phone the reel is turned. A field focused
          by a press is fully transparent (`data-pressed`), so iOS draws no
          selection box over the band while it turns; the ring waits for a
          key. */}
      <input
        ref={(node) => {
          input.current = node;
          actions.registerInput(segment.type, node);
        }}
        type="text"
        role="spinbutton"
        aria-label={segmentName(segment.type, locale)}
        aria-valuemin={spec.min}
        aria-valuemax={spec.maxValue}
        aria-valuenow={segment.value ?? undefined}
        aria-valuetext={text || undefined}
        aria-invalid={invalid || undefined}
        aria-readonly={readOnly || undefined}
        aria-required={required || undefined}
        value={text}
        disabled={disabled}
        readOnly={readOnly}
        inputMode="none"
        autoComplete="off"
        onChange={() => {}}
        onPaste={(e) => e.preventDefault()}
        onKeyDown={onKeyDown}
        onBlur={onBlur}
        onFocus={(e) => setRing(!e.currentTarget.dataset.pressed && e.currentTarget.matches(":focus-visible"))}
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 3,
          width: "100%",
          height: "100%",
          margin: 0,
          padding: 0,
          border: 0,
          borderRadius: 12,
          background: "transparent",
          color: "transparent",
          caretColor: "transparent",
          outline: "none",
          appearance: "none",
          WebkitAppearance: "none",
          font: "inherit",
          textAlign: "center",
          cursor: "inherit",
          boxShadow: ring ? "inset 0 0 0 2px #3291ff" : "none",
        }}
      />
    </div>
  );
}
