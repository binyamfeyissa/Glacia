"use client";

import { useEffect, useRef, useState } from "react";
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Progress,
  SearchField,
  Slider,
  Switch,
  TabBar,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "glacia";
import { GlaciaMark } from "./glacia-mark";
import {
  CheckIcon,
  HomeIcon,
  SearchIcon,
  StarIcon,
  TemplateIcon,
} from "./icons";

/**
 * "Every primitive, alive." — the homepage orbit section, modelled on
 * animate-ui.com's home-orbit section (same choreography: a 300vh scroll
 * section, a sticky viewport, 9 cards that fly from a 3×3 grid onto an
 * ellipse, orbit 0→198°, then settle back into the grid; two headings
 * crossfade in the same spot).
 *
 * The 9 cards are Glacia's featured primitives (the "117 primitives. One
 * language." set), with the segmented control replaced by the TabBar —
 * 4 buttons with icons, like the mobile tab bar. Every demo auto-plays on a
 * loop while the section is in view, and hovering a card pauses its demo so
 * the visitor can play with the real control. All loops stop under
 * `prefers-reduced-motion` (and on small screens the orbit is replaced by a
 * plain stacked grid with a one-time fade-in).
 */

const CARD_W = 300;
const CARD_H = 188;
const GRID_X = 316;
const GRID_Y = 204;
const STAGE_W = 1200;
const STAGE_H = 780;
const ELLIPSE_RX = 400;
const ELLIPSE_RY = 240;
const CENTER_X = STAGE_W / 2;
const CENTER_Y = STAGE_H / 2 + 30;
const ORBIT_DEGREES = 198;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Grid position of card i (3×3), top-left corner within the stage. */
function gridPos(i: number): { x: number; y: number } {
  const col = i % 3;
  const row = Math.floor(i / 3);
  return {
    x: CENTER_X + (col - 1) * GRID_X - CARD_W / 2,
    y: CENTER_Y + (row - 1) * GRID_Y - CARD_H / 2,
  };
}

/** Ellipse position of card i at orbit rotation `rot` (radians). */
function ellipsePos(
  i: number,
  rot: number,
): { x: number; y: number; depth: number; side: number } {
  const angle = (i * 2 * Math.PI) / 9 + rot;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: CENTER_X + ELLIPSE_RX * cos - CARD_W / 2,
    y: CENTER_Y + ELLIPSE_RY * sin - CARD_H / 2,
    // 1 at the front (bottom of the ellipse), 0 at the back.
    depth: (sin + 1) / 2,
    // −1 at the left edge, +1 at the right edge (drives rotateY).
    side: cos,
  };
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

function useIsDesktop(): boolean {
  const [desktop, setDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    setDesktop(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setDesktop(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return desktop;
}

/**
 * Shared demo clock: `now` (ms) advances on rAF only while `active`.
 * Each card's time is `now` minus the ms it spent hovered (frozen while the
 * pointer is over it), so hovering a card pauses that card's demo.
 */
function useAliveClock(active: boolean) {
  const [now, setNow] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const offsetsRef = useRef<number[]>(Array(9).fill(0));
  const hoverStartRef = useRef<(number | null)[]>(Array(9).fill(null));
  const nowRef = useRef(0);

  useEffect(() => {
    if (!active) return undefined;
    let raf = 0;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = Math.min(t - last, 100);
      last = t;
      nowRef.current += dt;
      setNow(nowRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active]);

  const cardTime = (i: number): number => {
    const held =
      hovered === i && hoverStartRef.current[i] !== null
        ? now - (hoverStartRef.current[i] as number)
        : 0;
    return now - offsetsRef.current[i] - held;
  };

  const onEnter = (i: number) => {
    hoverStartRef.current[i] = nowRef.current;
    setHovered(i);
  };
  const onLeave = (i: number) => {
    const start = hoverStartRef.current[i];
    if (start !== null) {
      offsetsRef.current[i] += nowRef.current - start;
      hoverStartRef.current[i] = null;
    }
    setHovered((h) => (h === i ? null : h));
  };

  return { now, hovered, cardTime, onEnter, onLeave };
}

/* ------------------------------------------------------------------ demos */

function SwitchDemo({ t }: { t: number }) {
  const phase = Math.floor(t / 1600) % 2 === 0;
  const [manual, setManual] = useState<{ airplane?: boolean; wifi?: boolean }>({});
  const airplane = manual.airplane ?? phase;
  const wifi = manual.wifi ?? !phase;
  return (
    <div className="alive-demo-rows">
      <div className="alive-demo-row">
        <span>Airplane Mode</span>
        <Switch
          aria-label="Airplane Mode"
          checked={airplane}
          onCheckedChange={(v) => setManual((m) => ({ ...m, airplane: v }))}
        />
      </div>
      <div className="alive-demo-row">
        <span>Wi-Fi</span>
        <Switch
          aria-label="Wi-Fi"
          checked={wifi}
          onCheckedChange={(v) => setManual((m) => ({ ...m, wifi: v }))}
        />
      </div>
    </div>
  );
}

const TABS = [
  { value: "overview", label: "Overview", text: "12 active projects, 3 tasks due." },
  { value: "analytics", label: "Analytics", text: "Page views up 25% this week." },
  { value: "reports", label: "Reports", text: "5 reports are ready to export." },
];

function TabsDemo({ t }: { t: number }) {
  const auto = TABS[Math.floor((t + 300) / 1600) % 3].value;
  const [manual, setManual] = useState<string | null>(null);
  const value = manual ?? auto;
  return (
    <Tabs
      value={value}
      onValueChange={setManual}
      className="alive-tabs"
    >
      <TabsList>
        {TABS.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value}>
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {TABS.map((tab) => (
        <TabsContent key={tab.value} value={tab.value} className="alive-tab-text">
          {tab.text}
        </TabsContent>
      ))}
    </Tabs>
  );
}

const TABBAR_ITEMS = [
  { value: "home", label: "Home", icon: <HomeIcon width={17} height={17} /> },
  { value: "search", label: "Search", icon: <SearchIcon width={17} height={17} /> },
  { value: "saved", label: "Saved", icon: <StarIcon width={17} height={17} /> },
  { value: "library", label: "Library", icon: <TemplateIcon width={17} height={17} /> },
];

function TabBarDemo({ t }: { t: number }) {
  const auto = TABBAR_ITEMS[Math.floor(t / 1600) % TABBAR_ITEMS.length].value;
  const [manual, setManual] = useState<string | null>(null);
  return (
    <TabBar
      value={manual ?? auto}
      onValueChange={setManual}
      items={TABBAR_ITEMS}
      aria-label="Demo tab bar"
    />
  );
}

function SliderDemo({ t }: { t: number }) {
  const cycle = 4800;
  const phase = t % cycle;
  // 0→100 in 2s (pressed), hold 0.4s (released), 100→0 in 2s (pressed), hold 0.4s.
  let value: number;
  let pressed: boolean;
  if (phase < 2000) {
    value = (phase / 2000) * 100;
    pressed = true;
  } else if (phase < 2400) {
    value = 100;
    pressed = false;
  } else if (phase < 4400) {
    value = 100 - ((phase - 2400) / 2000) * 100;
    pressed = true;
  } else {
    value = 0;
    pressed = false;
  }
  value = Math.round(Math.max(0, Math.min(100, value)));
  const [manual, setManual] = useState<number | null>(null);
  const shown = manual ?? value;
  return (
    <div className={`alive-slider ${pressed && manual === null ? "is-pressed" : ""}`}>
      <div className="alive-slider-head">
        <span>Refraction Strength</span>
        <span>{shown}%</span>
      </div>
      <Slider
        aria-label="Refraction Strength"
        value={shown}
        onValueChange={setManual}
      />
      <span className="alive-slider-state">{pressed && manual === null ? "Dragging…" : "Released"}</span>
    </div>
  );
}

const PROGRESS_STEPS = [18, 46, 74, 100];

function ProgressDemo({ t }: { t: number }) {
  const value = PROGRESS_STEPS[Math.floor((t + 100) / 1000) % PROGRESS_STEPS.length];
  return (
    <div className="alive-progress">
      <div className="alive-slider-head">
        <span>Uploading</span>
        <span>{value}%</span>
      </div>
      <Progress value={value} />
    </div>
  );
}

function ButtonDemo({ t }: { t: number }) {
  const phase = t % 1800;
  const pressed = phase < 250;
  const saved = phase < 900;
  return (
    <Button variant="filled" className={pressed ? "alive-btn-pressed" : undefined}>
      {saved ? (
        <>
          <CheckIcon width={15} height={15} /> Saved
        </>
      ) : (
        "Save"
      )}
    </Button>
  );
}

const TYPED_QUERY = "liquid glass";

function SearchDemo({ t }: { t: number }) {
  const cycle = 2800;
  const phase = t % cycle;
  const chars = phase < 1600 ? Math.floor(phase / 133) : TYPED_QUERY.length;
  const auto = TYPED_QUERY.slice(0, Math.min(chars, TYPED_QUERY.length));
  const [manual, setManual] = useState<string | null>(null);
  return (
    <SearchField
      aria-label="Search components"
      placeholder="Search components…"
      value={manual ?? auto}
      onValueChange={setManual}
    />
  );
}

const BADGES = [
  { label: "New", variant: "default" },
  { label: "Updated", variant: "secondary" },
  { label: "Beta", variant: "outline" },
] as const;

function BadgeDemo({ t }: { t: number }) {
  const badge = BADGES[Math.floor(t / 1600) % BADGES.length];
  return (
    <span key={badge.label} className="alive-badge-pop">
      <Badge variant={badge.variant}>{badge.label}</Badge>
    </span>
  );
}

const STATUSES = [
  { label: "Online", color: "#22c55e" },
  { label: "Away", color: "#f59e0b" },
  { label: "Busy", color: "#ef4444" },
  { label: "Offline", color: "#6b7280" },
] as const;

function AvatarDemo({ t }: { t: number }) {
  const status = STATUSES[Math.floor(t / 1600) % STATUSES.length];
  return (
    <div className="alive-avatar">
      <span className="alive-avatar-wrap">
        <Avatar>
          <AvatarFallback>ST</AvatarFallback>
        </Avatar>
        <span
          className="alive-presence"
          style={{ background: status.color }}
          aria-hidden="true"
        />
      </span>
      <span className="alive-status">{status.label}</span>
    </div>
  );
}

const CARDS: { label: string; demo: (t: number) => React.ReactNode }[] = [
  { label: "Switch", demo: (t) => <SwitchDemo t={t} /> },
  { label: "Tabs", demo: (t) => <TabsDemo t={t} /> },
  { label: "TabBar", demo: (t) => <TabBarDemo t={t} /> },
  { label: "Slider", demo: (t) => <SliderDemo t={t} /> },
  { label: "Progress", demo: (t) => <ProgressDemo t={t} /> },
  { label: "Button", demo: (t) => <ButtonDemo t={t} /> },
  { label: "Search Field", demo: (t) => <SearchDemo t={t} /> },
  { label: "Badge", demo: (t) => <BadgeDemo t={t} /> },
  { label: "Avatar", demo: (t) => <AvatarDemo t={t} /> },
];

function AliveCard({
  index,
  t,
  hovered,
  onEnter,
  onLeave,
  style,
}: {
  index: number;
  t: number;
  hovered: boolean;
  onEnter: () => void;
  onLeave: () => void;
  style?: React.CSSProperties;
}) {
  const card = CARDS[index];
  return (
    <div
      className={`alive-card ${hovered ? "is-hovered" : ""}`}
      style={style}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
    >
      <div className="alive-card-inner">
        <span className="alive-card-label">{card.label}</span>
        <div className="alive-card-demo">{card.demo(t)}</div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ orbit */

function useSectionProgress(
  ref: React.RefObject<HTMLElement | null>,
  active: boolean,
  ready: boolean,
): number {
  const [target, setTarget] = useState(0);
  const [smoothP, setSmoothP] = useState(0);
  const smoothRef = useRef(0);

  useEffect(() => {
    // `ready` is the orbit section being mounted: on first render the
    // component shows the mobile fallback (useIsDesktop starts false), so
    // ref.current is null at mount and this effect must re-run once the
    // orbit section exists — otherwise the scroll listener never attaches
    // and progress stays 0 forever.
    if (!ready) return undefined;
    const el = ref.current;
    if (!el) return undefined;
    const update = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      setTarget(clamp01((vh - rect.top) / rect.height));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ref, ready]);

  useEffect(() => {
    if (!active) return undefined;
    let raf = 0;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = Math.min(t - last, 100) / 1000;
      last = t;
      // Exponential smoothing toward the scroll target (the reference uses a
      // spring at stiffness 160 / damping 32 — this reads the same).
      smoothRef.current += (target - smoothRef.current) * (1 - Math.exp(-dt * 9));
      setSmoothP(smoothRef.current);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, target]);

  return smoothP;
}

export function AliveOrbit() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduced = usePrefersReducedMotion();
  const desktop = useIsDesktop();
  const [inView, setInView] = useState(false);
  const [stageScale, setStageScale] = useState(1);

  const orbit = desktop && !reduced;
  const progress = useSectionProgress(sectionRef, inView, orbit);
  const clock = useAliveClock(inView && orbit);

  // Slow continuous drift while the section is mid-scroll (the reference
  // drifts the orbit at 8e-5 rad/ms on top of the scroll rotation).
  const driftRef = useRef(0);
  const progressRef = useRef(0);
  progressRef.current = progress;
  const [drift, setDrift] = useState(0);
  useEffect(() => {
    if (!inView || !orbit) return undefined;
    let raf = 0;
    let last = performance.now();
    const tick = (t: number) => {
      const dt = Math.min(t - last, 100);
      last = t;
      const p = progressRef.current;
      if (p > 0.02 && p < 0.86) {
        driftRef.current += 8e-5 * dt;
        setDrift(driftRef.current);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, orbit]);

  useEffect(() => {
    // Re-run when `orbit` flips: the section does not exist on first render
    // (the mobile fallback renders instead), so observing at mount would
    // find ref.current null and inView would stay false forever.
    if (!orbit) return undefined;
    const el = sectionRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      (entries) => setInView(entries.some((e) => e.isIntersecting)),
      { threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [orbit]);

  useEffect(() => {
    const update = () => {
      setStageScale(
        Math.min(1, window.innerWidth / STAGE_W, (window.innerHeight - 80) / STAGE_H),
      );
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Scroll choreography (progress p across the 300vh section).
  const p = orbit ? progress : 0;
  const blend = smooth((p - 0.12) / 0.25) * (1 - smooth((p - 0.86) / 0.12));
  const rotation = (clamp01(p / 0.86) * ORBIT_DEGREES * Math.PI) / 180 + drift;
  const heading1Opacity = 1 - smooth((p - 0.78) / 0.09);
  const heading2Opacity = smooth((p - 0.9) / 0.07);
  const logoOpacity = 1 - smooth((p - 0.86) / 0.12);
  const logoRotate = -60 + clamp01(p / 0.86) * 300;
  const logoRotateX = p < 0.43 ? lerp(24, -12, p / 0.43) : lerp(-12, 24, (p - 0.43) / 0.43);
  const logoScale = p < 0.43 ? lerp(0.8, 1, p / 0.43) : lerp(1, 0.3, (p - 0.43) / 0.43);
  const glowOpacity = (0.5 + 0.5 * clamp01(p / 0.4)) * logoOpacity;

  if (!orbit) {
    return (
      <section className="alive-fallback" aria-label="Every primitive, alive">
        <div className="section-head">
          <div className="section-head-copy">
            <h2 className="section-title">Every primitive, alive.</h2>
            <p className="section-desc">Go ahead, play with them.</p>
          </div>
        </div>
        <div className="alive-fallback-grid">
          {CARDS.map((card, i) => (
            <AliveCard
              key={card.label}
              index={i}
              t={clock.cardTime(i)}
              hovered={clock.hovered === i}
              onEnter={() => clock.onEnter(i)}
              onLeave={() => clock.onLeave(i)}
            />
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      data-slot="home-orbit"
      className="alive-orbit"
      aria-label="Every primitive, alive"
    >
      <div className="alive-sticky">
        <div className="alive-headings">
          <h2
            className="alive-heading alive-heading-1"
            style={{
              opacity: heading1Opacity,
              transform: `translateY(${(1 - heading1Opacity) * -24}px)`,
              filter: `blur(${(1 - heading1Opacity) * 8}px)`,
            }}
          >
            Every primitive, alive.
          </h2>
          <h2
            className="alive-heading alive-heading-2"
            style={{ opacity: heading2Opacity }}
            aria-hidden={heading2Opacity < 0.5}
          >
            Go ahead, play with them.
          </h2>
        </div>

        <div
          className="alive-stage"
          style={{ transform: `scale(${stageScale})` }}
        >
          <div className="alive-glow" style={{ opacity: glowOpacity }} aria-hidden="true" />
          <div
            className="alive-logo"
            style={{
              opacity: logoOpacity,
              transform: `perspective(1200px) rotate(${logoRotate}deg) rotateX(${logoRotateX}deg) scale(${logoScale})`,
            }}
            aria-hidden="true"
          >
            <GlaciaMark size={200} />
          </div>

          {CARDS.map((card, i) => {
            const grid = gridPos(i);
            const ellipse = ellipsePos(i, rotation);
            const x = lerp(grid.x, ellipse.x, blend);
            const y = lerp(grid.y, ellipse.y, blend);
            const depth = lerp(1, ellipse.depth, blend);
            const scale = lerp(1, 0.7 + 0.3 * depth, blend);
            const blur = lerp(0, (1 - depth) * 9.6, blend);
            const opacity = lerp(1, 0.55 + 0.45 * depth, blend);
            const rotateY = lerp(0, ellipse.side * 24, blend);
            return (
              <AliveCard
                key={card.label}
                index={i}
                t={clock.cardTime(i)}
                hovered={clock.hovered === i}
                onEnter={() => clock.onEnter(i)}
                onLeave={() => clock.onLeave(i)}
                style={{
                  left: x,
                  top: y,
                  zIndex: 20 + Math.round(depth * 10),
                  opacity,
                  transform: `perspective(1200px) rotateY(${rotateY}deg) scale(${scale})`,
                  filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : undefined,
                }}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
