// Rim fix (0.6.11) — native tier (iOS 26, Apple's `UIGlassEffect`).
//
// The flat wash must go on this tier and stay everywhere else: the wash sits
// OVER the effect, including over its edge refraction zone, and flattens the
// bend into a solid band (the bar rim on the palm photo, the drawn stroke
// around the TabBar pill). The engine is imported for real here — only the
// native side is faked, the way engine-module.test.ts fakes it — so the tint
// the bar/toolbar/toast/track actually hand to the native view is what is
// asserted, not a resolution helper.
//
// Each test fails on the old code (the default wash reaches the native view).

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
// An iOS 26 phone: Apple's material exists, and the mount gate is open.
globalThis.__rim0611NativeModule = { supportsGlass: true, supportsNativeGlass: true };
globalThis.__rim0611OS = "ios";
globalThis.__rim0611NativeViews = [];
globalThis.__rim0611AnimatedViews = [];
globalThis.__rim0611RouterSupported = true;
globalThis.__rim0611RouterNative = false;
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
  processColor: (c: any) => 0,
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
  globalThis.__rim0611RouterNative = false;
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

describe("isNativeGlassTier — the tier-resolution function", () => {
  it("is Apple's material on iOS when the module reports it", () => {
    expect(isNativeGlassTier("ios", true)).toBe(true);
  });

  it("is NOT the native tier below iOS 26, where the Metal renderer runs", () => {
    expect(isNativeGlassTier("ios", false)).toBe(false);
  });

  it("is NOT the native tier on Android, where supportsNativeGlass means the AGSL live backdrop", () => {
    expect(isNativeGlassTier("android", true)).toBe(false);
  });

  it("is NOT the native tier off-device", () => {
    expect(isNativeGlassTier("web", true)).toBe(false);
    expect(isNativeGlassTier(undefined, true)).toBe(false);
    expect(isNativeGlassTier("ios", undefined)).toBe(false);
  });
});

describe("engine TabBar on the native tier — no wash over Apple's glass", () => {
  const TABS = [
    { key: "home", title: "Home" },
    { key: "search", title: "Search" },
  ];

  it("passes no tint to the bar's native view", () => {
    render(
      <LiquidGlassTabBar tabs={TABS} selectedIndex={0} onTabSelected={() => {}} />,
    );
    expect(globalThis.__rim0611NativeViews.length).toBeGreaterThan(0);
    expect(globalThis.__rim0611NativeViews[0].props.tint).toBeUndefined();
  });

  it("still lets an explicit tint win on the native tier", () => {
    render(
      <LiquidGlassTabBar
        tabs={TABS}
        selectedIndex={0}
        onTabSelected={() => {}}
        tint="rgba(255,0,0,0.5)"
      />,
    );
    expect(globalThis.__rim0611NativeViews[0].props.tint).toBe("rgba(255,0,0,0.5)");
  });

  it("paints no cutout wash over the pill's glass (the drawn stroke)", () => {
    render(
      <LiquidGlassTabBar tabs={TABS} selectedIndex={0} onTabSelected={() => {}} />,
    );
    // The pill — and with it the soft cutout — only mounts once the bar
    // knows its width (`tabWidth > 0`), which on a device comes from
    // `onLayout`. Fire it the way the rim-measurement test fires layout.
    const layoutHost = globalThis.__rim0611AnimatedViews.find(
      (props: any) => typeof props.onLayout === "function",
    );
    expect(layoutHost).toBeDefined();
    act(() => {
      layoutHost.onLayout({
        nativeEvent: { layout: { width: 390, height: 64, x: 0, y: 0 } },
      });
    });
    // The two soft-cutout fills: the bar's surface tint and the resting wash,
    // clipped to the pill capsule. Both must be opacity 0 on the native tier.
    const barWash = fillsWith(LIGHT_BAR_WASH);
    const pillWash = fillsWith(LIGHT_PILL_WASH);
    expect(barWash.length).toBeGreaterThan(0);
    expect(pillWash.length).toBeGreaterThan(0);
    for (const style of [...barWash, ...pillWash]) {
      expect(style.opacity).toBe(0);
    }
  });
});

describe("engine Toolbar / Toast on the native tier — no wash over Apple's glass", () => {
  it("the toolbar title capsule passes no tint", () => {
    render(<LiquidGlassToolbar title="Inbox" />);
    expect(globalThis.__rim0611NativeViews.length).toBe(1);
    expect(globalThis.__rim0611NativeViews[0].props.tint).toBeUndefined();
  });

  it("the toolbar still lets an explicit tint win", () => {
    render(<LiquidGlassToolbar title="Inbox" tint="rgba(255,0,0,0.5)" />);
    expect(globalThis.__rim0611NativeViews[0].props.tint).toBe("rgba(255,0,0,0.5)");
  });

  it("the toast pill passes no tint", () => {
    render(
      <LiquidGlassToast visible message="Saved" duration={0} onDismiss={() => {}} />,
    );
    expect(globalThis.__rim0611NativeViews.length).toBe(1);
    expect(globalThis.__rim0611NativeViews[0].props.tint).toBeUndefined();
  });

  it("the toast still lets an explicit tint win", () => {
    render(
      <LiquidGlassToast
        visible
        message="Saved"
        duration={0}
        onDismiss={() => {}}
        tint="rgba(255,0,0,0.5)"
      />,
    );
    expect(globalThis.__rim0611NativeViews[0].props.tint).toBe("rgba(255,0,0,0.5)");
  });
});

describe("engine SegmentedControl on the native tier — track only", () => {
  it("the track passes no tint, and the thumb keeps its wash (it forces renderer=metal)", () => {
    render(
      <LiquidGlassSegmentedControl
        segments={["Day", "Week"]}
        selectedIndex={0}
        onChange={() => {}}
      />,
    );
    // Two native views: the track, then the thumb. The thumb forces the
    // Metal renderer, so it never mounts native glass and its wash is its
    // body — it must NOT go tintless with the track.
    expect(globalThis.__rim0611NativeViews.length).toBe(2);
    expect(globalThis.__rim0611NativeViews[0].props.tint).toBeUndefined();
    expect(globalThis.__rim0611NativeViews[1].props.renderer).toBe("metal");
    expect(globalThis.__rim0611NativeViews[1].props.tint).toBe(LIGHT_PILL_WASH);
  });

  it("the track still lets an explicit tint win", () => {
    render(
      <LiquidGlassSegmentedControl
        segments={["Day", "Week"]}
        selectedIndex={0}
        onChange={() => {}}
        tint="rgba(255,0,0,0.5)"
      />,
    );
    expect(globalThis.__rim0611NativeViews[0].props.tint).toBe("rgba(255,0,0,0.5)");
  });
});

const ITEMS = [
  { id: "home", label: "Home" },
  { id: "search", label: "Search" },
  { id: "profile", label: "Profile" },
];

describe("Glacia TabBar on the native tier — the explicit barTint goes", () => {
  it("passes no tint when the template theme agrees with the phone", () => {
    globalThis.__rim0611RouterNative = true;
    resetGlassRouter();
    render(<TabBar items={ITEMS} defaultActiveId="home" isDark={false} />);
    expect(globalThis.__rim0611LastEngineTabBarProps).not.toBeNull();
    expect(globalThis.__rim0611LastEngineTabBarProps.tint).toBeUndefined();
  });

  it("passes no tint in dark mode too when the schemes agree", () => {
    globalThis.__rim0611RouterNative = true;
    globalThis.__rim0611OsScheme = "dark";
    resetGlassRouter();
    render(<TabBar items={ITEMS} defaultActiveId="home" isDark />);
    expect(globalThis.__rim0611LastEngineTabBarProps.tint).toBeUndefined();
  });

  it("keeps the wash when the template is light but the phone is dark: a tintless native effect follows the phone, not the template", () => {
    globalThis.__rim0611RouterNative = true;
    globalThis.__rim0611OsScheme = "dark";
    resetGlassRouter();
    render(<TabBar items={ITEMS} defaultActiveId="home" isDark={false} />);
    expect(globalThis.__rim0611LastEngineTabBarProps.tint).toBe(LIGHT_BAR_WASH);
  });

  it("keeps the wash when the template is dark but the phone is light", () => {
    globalThis.__rim0611RouterNative = true;
    globalThis.__rim0611OsScheme = "light";
    resetGlassRouter();
    render(<TabBar items={ITEMS} defaultActiveId="home" isDark />);
    expect(globalThis.__rim0611LastEngineTabBarProps.tint).toBe(DARK_BAR_WASH);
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

describe("Tabs pane on the native tier — no flat fill, no border", () => {
  it("carries no fill and no border on the native tier: the rail's refraction shows through", () => {
    globalThis.__rim0611RouterNative = true;
    resetGlassRouter();
    const { container } = render(<Tabs items={TAB_ITEMS} />);
    expect(screen.getByText("Components")).toBeTruthy();
    const pane = paneDiv(container);
    expect(pane).toBeDefined();
    expect(pane!.style.backgroundColor).toBe("");
    expect(pane!.style.borderWidth).toBe("");
  });

  // No off-tier case lives in this file: the harness models one iOS 26
  // phone, so the module flag is fixed at `supportsNativeGlass: true` and
  // the pane can only ever be on the native tier here. The fill-stays
  // counterpart is `rim-0611-metal.test.tsx` ("Tabs pane off the native
  // tier") and the Android one is `rim-0611-android.test.tsx`.
});
