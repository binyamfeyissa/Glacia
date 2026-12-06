// The real vendored engine through the real routing decision — the seam the
// other routing tests never exercise (they mock glass-routing wholesale).
//
// The engine is imported for real; only the native side is faked: `expo`
// answers the way the native module answers on a given device, and the
// React Native / Reanimated / gesture-handler surface is stubbed just far
// enough for the engine module to evaluate. `routerFor` and
// `readCapabilities` take the module as an argument, so the decision itself
// is exercised against the real module object — exactly what a device does.
//
// What this cannot prove (and does not try to): Metro's `require("../engine")`
// in `loadLiquidGlass`, which vitest's ESM `require` cannot resolve the way
// Metro does. That link is covered by the iOS bundle check: the exported
// bundle's glass-routing module resolves `../engine` to the engine index,
// which re-exports this same module.
import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";

const Dummy = (props: any) => createElement("div", props);

declare global {
  // eslint-disable-next-line no-var
  var __glaciaNativeModule: { supportsGlass: boolean; supportsNativeGlass: boolean } | null;
}
// An iOS 26 phone: Apple's material exists, and the mount gate is open.
globalThis.__glaciaNativeModule = { supportsGlass: true, supportsNativeGlass: true };

vi.mock("expo", () => ({
  requireOptionalNativeModule: (_name: string) => globalThis.__glaciaNativeModule,
  requireNativeView: (_module: string, _view?: string) => {
    const C = (props: any) =>
      createElement("div", { ...props, "data-native-view": _view ?? _module });
    C.displayName = `NativeView(${_view ?? _module})`;
    return C;
  },
}));

vi.mock("react-native", () => ({
  Platform: { OS: "ios", select: (o: any) => o.ios ?? o.default },
  processColor: (c: any) => 0,
  I18nManager: { isRTL: false },
  View: Dummy,
  Text: Dummy,
  Pressable: Dummy,
  Animated: {
    View: Dummy,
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

vi.mock("react-native-gesture-handler", () => ({
  Gesture: {
    Pan: () => ({
      enabled: function () { return this; },
      minDistance: function () { return this; },
      shouldCancelWhenOutside: function () { return this; },
      onBegin: function () { return this; },
      onChange: function () { return this; },
      onEnd: function () { return this; },
      onFinalize: function () { return this; },
    }),
    Tap: () => ({
      enabled: function () { return this; },
      maxDuration: function () { return this; },
      onEnd: function () { return this; },
    }),
    Exclusive: (..._a: any[]) => ({}),
  },
  GestureDetector: Dummy,
  GestureHandlerRootView: Dummy,
}));

vi.mock("react-native-reanimated", () => ({
  default: { View: Dummy, createAnimatedComponent: (C: any) => C },
  useAnimatedStyle: () => ({}),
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

describe("real engine module through the real routing decision", () => {
  it("an iOS 26 native module makes the engine report support, and the router routes to it", async () => {
    const engine: any = await import("../src/engine");
    expect(engine.supportsGlass).toBe(true);
    expect(engine.supportsNativeGlass).toBe(true);
    expect(engine.LiquidGlassView).toBeTruthy();
    expect(engine.LiquidGlassSwitch).toBeTruthy();
    expect(engine.LiquidGlassSlider).toBeTruthy();
    expect(engine.LiquidGlassTabBar).toBeTruthy();

    const routing: any = await import("../src/internal/glass-routing");
    const decision = routing.routerFor(engine);
    expect(decision.supported).toBe(true);
    expect(decision.native).toBe(true);
    expect(decision.LiquidGlassView).toBe(engine.LiquidGlassView);
    expect(routing.readCapabilities(engine)).toEqual({
      supported: true,
      native: true,
      // No platform is visible here: platformOS() reads it through a CJS
      // require, which bypasses this file's ESM react-native mock — so the
      // gated tier reads false. The iOS-true case is covered by the mocked
      // router in rim-0611-native.test.tsx.
      nativeTier: false,
    });
  });

  it("a native module that reports no renderer routes everything to the fallback", async () => {
    // Below every tier the module answers false for both flags — the
    // decision must be unsupported even though the view export exists.
    const engine: any = await import("../src/engine");
    const routing: any = await import("../src/internal/glass-routing");
    const oldIos = { ...engine, supportsGlass: false, supportsNativeGlass: false };
    expect(routing.routerFor(oldIos).supported).toBe(false);
    expect(routing.readCapabilities(oldIos)).toEqual({ supported: false, native: false, nativeTier: false });
  });

  it("support claimed without the view still falls back instead of crashing", async () => {
    const routing: any = await import("../src/internal/glass-routing");
    expect(routing.routerFor({ supportsGlass: true }).supported).toBe(false);
    expect(routing.routerFor(null).supported).toBe(false);
  });
});
