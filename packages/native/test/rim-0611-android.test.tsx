// Rim fix (0.6.11) — Android AGSL tier (API 29+, the live backdrop).
//
// The companion to rim-0611-native.test.tsx and rim-0611-metal.test.tsx:
// on Android the native module ALSO reports `supportsNativeGlass: true`,
// where it means the AGSL live backdrop, and the router reports `native`
// too — the combination that dropped the Tabs pane before the platform
// gate (QA, 0.6.11). The wash must STAY here: on AGSL it IS the body.
// Separate file because the `Platform` mock is fixed per file, the same
// reason the native and Metal tiers already live in separate files.

import { act, render, screen, cleanup } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";

/**
 * A DOM stand-in for a React Native host: only the children and a flattened
 * plain-object style survive — React DOM throws on the style *arrays* and
 * the non-DOM props (metal, glow, animatedProps) a native component spreads
 * onto its hosts.
 */
const Dummy = (props: any) => {
  const { style, children } = props ?? {};
  const flat =
    style == null
      ? undefined
      : Array.isArray(style)
        ? Object.assign(
            {},
            ...style.filter((s: any) => s && typeof s === "object" && !Array.isArray(s)),
          )
        : style;
  const safe: Record<string, string | number> = {};
  if (flat && typeof flat === "object") {
    for (const [key, value] of Object.entries(flat)) {
      if (typeof value === "string" || typeof value === "number") safe[key] = value;
    }
  }
  return createElement("div", Object.keys(safe).length > 0 ? { style: safe } : null, children);
};

declare global {
  // eslint-disable-next-line no-var
  var __rim0611NativeModule: { supportsGlass: boolean; supportsNativeGlass: boolean } | null;
  // eslint-disable-next-line no-var
  var __rim0611OS: string;
  // eslint-disable-next-line no-var
  var __rim0611NativeViews: any[];
  // eslint-disable-next-line no-var
  var __rim0611AnimatedViews: any[];
  // eslint-disable-next-line no-var
  var __rim0611RouterSupported: boolean;
  // eslint-disable-next-line no-var
  var __rim0611RouterNative: boolean;
  // eslint-disable-next-line no-var
  var __rim0611OsScheme: "light" | "dark" | null;
  // eslint-disable-next-line no-var
  var __rim0611LastEngineTabBarProps: any;
}
// An iOS 17 phone: the mount gate is open, but Apple's material is not
// here — the Metal renderer runs instead.
globalThis.__rim0611NativeModule = { supportsGlass: true, supportsNativeGlass: true };
globalThis.__rim0611OS = "android";
globalThis.__rim0611NativeViews = [];
globalThis.__rim0611AnimatedViews = [];
globalThis.__rim0611RouterSupported = true;
globalThis.__rim0611RouterNative = true;
globalThis.__rim0611OsScheme = null;
globalThis.__rim0611LastEngineTabBarProps = null;

/** The native view: records the props the engine hands over, renders a plain host. */
function RecordingNativeView(moduleName: string, viewName?: string) {
  const C = (props: any) => {
    globalThis.__rim0611NativeViews.push({ view: viewName ?? moduleName, props });
    return createElement("div", { "data-native-view": viewName ?? moduleName });
  };
  C.displayName = `NativeView(${viewName ?? moduleName})`;
  return C;
}

/** An animated host: records the (executed) animated style, renders a plain host. */
function RecordingAnimated(props: any) {
  globalThis.__rim0611AnimatedViews.push(props);
  return createElement("div", { "data-animated": "true" }, props.children);
}

vi.mock("expo", () => ({
  requireOptionalNativeModule: (_name: string) => globalThis.__rim0611NativeModule,
  requireNativeView: (_module: string, _view?: string) => RecordingNativeView(_module, _view),
}));

vi.mock("react-native", () => ({
  Platform: { OS: globalThis.__rim0611OS, select: (o: any) => o.ios ?? o.default },
  // Pass-through, not the shared mock's `() => 0`: the wrapper runs
  // `processColor` over the tint on Android, and a constant 0 would make
  // "wash" and "no tint" indistinguishable at the native view.
  processColor: (c: any) => c,
  I18nManager: { isRTL: false },
  View: Dummy,
  Text: Dummy,
  Pressable: Dummy,
  Animated: {
    View: RecordingAnimated,
    Text: RecordingAnimated,
    createAnimatedComponent: (C: any) => C,
    Value: function () {},
    timing: () => ({ start: () => {} }),
    spring: () => ({ start: () => {} }),
  },
  Easing: { linear: (x: any) => x },
  StyleSheet: {
    create: (s: any) => s,
    absoluteFill: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
    flatten: (s: any) => (Array.isArray(s) ? Object.assign({}, ...s) : s),
  },
  findNodeHandle: () => null,
  UIManager: {},
  NativeModules: {},
  AccessibilityInfo: {
    isReduceTransparencyEnabled: () => Promise.resolve(false),
    addEventListener: () => ({ remove: () => {} }),
  },
  useColorScheme: () => "light",
  Dimensions: { get: () => ({ width: 390, height: 844 }) },
  useWindowDimensions: () => ({ width: 390, height: 844 }),
}));

vi.mock("react-native-svg", () => ({}));

const gestureChain = () => {
  const c: any = {};
  [
    "enabled",
    "activeOffsetX",
    "failOffsetY",
    "shouldCancelWhenOutside",
    "onBegin",
    "onStart",
    "onChange",
    "onUpdate",
    "onEnd",
    "onFinalize",
    "minDistance",
    "maxDuration",
  ].forEach((m) => {
    c[m] = function () {
      return c;
    };
  });
  return c;
};

vi.mock("react-native-gesture-handler", () => ({
  Gesture: {
    Pan: gestureChain,
    Tap: gestureChain,
    Exclusive: (..._a: any[]) => ({}),
  },
  GestureDetector: Dummy,
  GestureHandlerRootView: Dummy,
}));

vi.mock("react-native-reanimated", () => ({
  default: {
    View: RecordingAnimated,
    Text: RecordingAnimated,
    createAnimatedComponent: (C: any) => C,
  },
  // The animated styles run for real: the cutout fills' opacity is computed
  // inside `useAnimatedStyle`, so a stubbed `{}` could never show the 0.6.11
  // gate. A callback that throws under the mocks degrades to `{}` instead
  // of breaking the render.
  useAnimatedStyle: (fn: any) => {
    try {
      return fn();
    } catch {
      return {};
    }
  },
  useAnimatedProps: () => ({}),
  useSharedValue: (v: any) => ({ value: v }),
  useDerivedValue: (f: any) => ({ value: f() }),
  withSpring: (v: any) => v,
  withTiming: (v: any) => v,
  interpolateColor: () => "#000",
  interpolate: () => 0,
  runOnJS: (f: any) => f,
  Easing: {
    bezier: (..._a: any[]) => {
      const f = (x: any) => x;
      (f as any).factory = () => f;
      return f;
    },
    linear: (x: any) => x,
    out: (f: any) => f,
    in: (f: any) => f,
    inOut: (f: any) => f,
  },
  Extrapolation: { CLAMP: "clamp" },
  useAnimatedReaction: () => {},
  useFrameCallback: () => {},
  cancelAnimation: () => {},
}));

// The OS scheme is driven through a `primitives` mock, not the `react-native`
// mock above: the primitives resolver reads `react-native` with a CJS
// `require`, which bypasses `vi.mock`, so a `react-native` mock can never
// set the scheme a rendered Glacia component sees (see engine-theme-tint).
vi.mock("../src/internal/primitives", async () => {
  const actual = await vi.importActual<any>("../src/internal/primitives");
  return {
    ...actual,
    primitives: () => ({
      ...actual.primitives(),
      useColorScheme: () => globalThis.__rim0611OsScheme ?? null,
    }),
  };
});

/** The fake engine glass view: captures the props, renders a plain host. */
function FakeLiquidGlassView(props: any) {
  const { children, testID, style } = props;
  return createElement("div", { "data-liquid-glass": "true", "data-testid": testID, style }, children);
}

/** The fake engine TabBar: captures the props the library hands over. */
function FakeEngineTabBar(props: any) {
  globalThis.__rim0611LastEngineTabBarProps = props;
  return createElement("div", { "data-engine-tabbar": "true" });
}

vi.mock("../src/internal/glass-routing", async () => {
  const actual = await vi.importActual<any>("../src/internal/glass-routing");
  return {
    ...actual,
    defaultRouter: () =>
      globalThis.__rim0611RouterSupported
        ? {
            supported: true,
            LiquidGlassView: FakeLiquidGlassView,
            native: globalThis.__rim0611RouterNative === true,
            // The real router computes this from the module flag AND the
            // platform (a CJS require bypasses the ESM mock, so the mock
            // computes it from the same globals instead).
            nativeTier:
              globalThis.__rim0611OS === "ios" &&
              globalThis.__rim0611RouterNative === true,
          }
        : { supported: false, LiquidGlassView: null },
    loadEngineControl: () => FakeEngineTabBar,
  };
});

// The modules under test are imported dynamically in `beforeAll`, not
// statically: a static import would evaluate the hoisted `vi.mock`
// factories during collection, before `Dummy` above has initialised
// (the same reason engine-module.test.ts imports the engine dynamically).
// The factories themselves only run when the dynamic import lands, so the
// recorders are live by then.
let isNativeGlassTier: (os: string | undefined, supports: boolean | undefined) => boolean;
let LiquidGlassSegmentedControl: any;
let LiquidGlassTabBar: any;
let LiquidGlassToast: any;
let LiquidGlassToolbar: any;
let TabBar: any;
let Tabs: any;
let resetGlassRouter: () => void;

beforeAll(async () => {
  ({ isNativeGlassTier } = await import("../src/engine/src/core/utils/platform.utils"));
  ({
    LiquidGlassSegmentedControl,
    LiquidGlassTabBar,
    LiquidGlassToast,
    LiquidGlassToolbar,
  } = await import("../src/engine"));
  ({ TabBar, Tabs } = await import("../src"));
  ({ resetGlassRouter } = await import("../src/internal/GlassView"));
});

beforeEach(() => {
  globalThis.__rim0611NativeViews = [];
  globalThis.__rim0611AnimatedViews = [];
  globalThis.__rim0611RouterSupported = true;
  globalThis.__rim0611RouterNative = true;
  globalThis.__rim0611OsScheme = null;
  globalThis.__rim0611LastEngineTabBarProps = null;
  resetGlassRouter();
});

afterEach(() => cleanup());

/** Flattens a (possibly array) style prop into one object. */
function flatStyle(style: any): Record<string, any> {
  if (!style) return {};
  if (Array.isArray(style)) return Object.assign({}, ...style.map(flatStyle));
  return style as Record<string, any>;
}

/** The recorded animated views whose style paints `backgroundColor`. */
function fillsWith(color: string): Record<string, any>[] {
  return globalThis.__rim0611AnimatedViews
    .map((props: any) => flatStyle(props.style))
    .filter((style) => style.backgroundColor === color);
}

const LIGHT_BAR_WASH = "rgba(250,250,250,0.42)";
const LIGHT_PILL_WASH = "rgba(255,255,255,0.55)";
const DARK_BAR_WASH = "rgba(18,18,18,0.4)";


// Android (QA, 0.6.11): the native module reports `supportsNativeGlass`
// from API 29, where it means the AGSL live backdrop, and the router
// reports `native` — the combination that dropped the Tabs pane before
// the platform gate. The wash must stay on every component here.
describe("engine TabBar on the Android AGSL tier — the wash stays", () => {
  const TABS = [
    { key: "home", title: "Home" },
    { key: "search", title: "Search" },
  ];

  it("passes the default wash to the bar's native view", () => {
    render(
      <LiquidGlassTabBar tabs={TABS} selectedIndex={0} onTabSelected={() => {}} />,
    );
    expect(globalThis.__rim0611NativeViews.length).toBeGreaterThan(0);
    expect(globalThis.__rim0611NativeViews[0].props.tint).toBe(LIGHT_BAR_WASH);
  });
});

const ITEMS = [
  { id: "home", label: "Home" },
  { id: "search", label: "Search" },
  { id: "profile", label: "Profile" },
];

describe("Glacia TabBar on the Android AGSL tier — the wash stays", () => {
  it("passes the template-resolved neutral glass tint in light mode", () => {
    render(<TabBar items={ITEMS} defaultActiveId="home" isDark={false} />);
    expect(globalThis.__rim0611LastEngineTabBarProps).not.toBeNull();
    expect(globalThis.__rim0611LastEngineTabBarProps.tint).toBe(LIGHT_BAR_WASH);
  });
});

const TAB_ITEMS = [
  { id: "components", label: "Components" },
  { id: "blocks", label: "Blocks" },
  { id: "docs", label: "Docs" },
];

/** The selection pane: the absolutely-positioned 4pt-inset view in the rail. */
function paneDiv(container: HTMLElement): HTMLElement | undefined {
  return Array.from(container.querySelectorAll("div")).find((el) => {
    const style = (el as HTMLElement).style;
    return style.position === "absolute" && style.top === "4px";
  }) as HTMLElement | undefined;
}

describe("Tabs pane on the Android AGSL tier — fill and border stay", () => {
  it("keeps the fill and the border, where they are the selection cue", () => {
    const { container } = render(<Tabs items={TAB_ITEMS} />);
    const pane = paneDiv(container);
    expect(pane).toBeDefined();
    expect(pane!.style.backgroundColor).toBe("rgba(255, 255, 255, 0.72)");
    expect(pane!.style.borderWidth).toBe("0.5px");
  });
});
