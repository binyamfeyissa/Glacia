// The glass switch — the law of this library.
//
// Every glass surface in every Glacia Native component goes through the package
// surface, which routes here. The decision now comes from the engine vendored
// into this package (`src/engine` — a copy of
// https://github.com/capthndsme/expo-liquid-glass-ui, MIT), not from an external
// `@callstack/liquid-glass` package: the rebuild patches the engine's iOS capture
// code, which a dependency could not receive.
//
// The decision is split out of the React component so both branches can be
// exercised in tests: `routerFor` takes the module as an argument, and the
// default export routes on whatever the vendored engine reports. On a device
// the argument is always the vendored engine module, so the routing logic is
// unchanged; only its source moved.

declare const require: any;
declare const __DEV__: boolean | undefined;

/** Warned once per process: a dev-only signal, never production noise. */
let warnedEngineLoadFailed = false;

/**
 * Warns once (dev only) when the engine module cannot even be loaded.
 * A load failure used to be completely silent — every component fell back
 * to the flat material with nothing in the log to say why — so the next
 * device test can now see which link broke instead of guessing.
 */
function warnEngineLoadFailed(error: unknown) {
  if (warnedEngineLoadFailed) return;
  warnedEngineLoadFailed = true;
  if (typeof __DEV__ !== "undefined" && __DEV__) {
    console.warn(
      "[glacia-native] Liquid glass engine could not be loaded — rendering the fallback material. " +
        "On a device this usually means the native module (ExpoLiquidGlass) is not registered; " +
        "check that expo-module.config.json is in the published files and the app was prebuilt after installing this version.",
      error,
    );
  }
}

/**
 * The vendored engine's glass module, as the parts Glacia switches on.
 *
 * Mirrors the engine's public surface: the glass view, the merge container, the
 * backdrop provider, the stacked-glass primitive, and the capability flags the
 * renderer tier machinery fills in.
 */
export interface LiquidGlassModule {
  LiquidGlassView?: any;
  /**
   * The container that merges nearby glass elements into one connected
   * surface. The engine names it `LiquidGlassContainer`; the older bridge
   * package called it `LiquidGlassContainerView`. Both accepted.
   */
  LiquidGlassContainer?: any;
  LiquidGlassContainerView?: any;
  /**
   * Marks the content that should show through the glass (the Android backdrop
   * source). Present on the engine module; unused off the Android tier.
   */
  LiquidGlassProvider?: any;
  LiquidGlassStack?: any;
  /**
   * The iOS backdrop scope view (Metal tier). Absent on the Android and native builds; a scope
   * there would only add a view.
   */
  NativeGlassBackdropView?: any;
  /** The engine's mount gate: native (iOS 26+), Metal (iOS 16.4–25), AGSL (Android 13+). */
  supportsGlass?: boolean;
  /** Legacy spelling of the mount gate, from the older bridge package. */
  isLiquidGlassSupported?: boolean;
  /** Whether Apple's real `UIGlassEffect` is available (iOS 26+). */
  supportsNativeGlass?: boolean;
}

/** The routing decision for one glass surface. */
export interface GlassRouter {
  /** True when a glass renderer can render at all — native, Metal or AGSL. */
  supported: boolean;
  /** The engine's `LiquidGlassView`, or null when the fallback renders instead. */
  LiquidGlassView: any;
  /**
   * The engine's container that merges neighbouring glass, or null when the
   * fallback wrapper renders instead. Exposed under the historical field name so
   * the rest of the package keeps reading one decision.
   */
  LiquidGlassContainerView: any;
  /** The engine's backdrop provider, or null. */
  LiquidGlassProvider: any;
  /** The engine's stacked-glass primitive, or null. */
  LiquidGlassStack: any;
  /**
   * True when the active tier is Apple's own `UIGlassEffect` (iOS 26+) rather
   * than the engine's Metal or AGSL renderer. Optional so a routing decision
   * that only carries the mount gate — the test double, the fallback wrapper —
   * can still be read as a tier.
   */
  native?: boolean;
  /**
   * True when the active tier is Apple's own `UIGlassEffect` (iOS 26+) AND
   * the device is actually an iPhone — the gate the 0.6.11 rim fix switches
   * on. `native` alone is NOT this question: on Android the module also
   * reports `supportsNativeGlass` (there it means the AGSL live backdrop),
   * so `native` is true on Android API 29+ and a fix that switched on it
   * would drop the wash — which IS the body on AGSL — there, losing the
   * Tabs selection pane and the TabBar wash (QA, 0.6.11). Optional like
   * `native`, for the same reason.
   */
  nativeTier?: boolean;
}

/**
 * The device's platform, read the way this package always reads native
 * modules: a runtime `require`, never a static import — react-native ships
 * Flow-typed sources a plain JS bundler and the jsdom test environment
 * cannot parse (see primitives.ts). Where React Native is absent the
 * require throws and the answer is undefined, which reads as "not the
 * native tier" — the safe direction, and the one the fallback floor
 * already takes. On a device the require succeeds and the OS is real.
 * (A CJS require bypasses vitest's ESM `vi.mock`, so a mocked Platform is
 * invisible here — tests that need a platform drive it through the mocked
 * router instead. See rim-0611-native/metal/android.test.tsx.)
 */
function platformOS(): string | undefined {
  if (typeof require !== "function") return undefined;
  try {
    return require("react-native")?.Platform?.OS as string | undefined;
  } catch {
    return undefined;
  }
}

/**
 * Reads a liquid-glass module and decides which branch renders.
 *
 * A module only counts as supported when it exports the view *and* reports
 * support; a missing export falls back rather than crashing. Below every glass
 * tier the answer is `false`, which is what routes the surface to Glacia's
 * fallback floor.
 */
export function routerFor(module: LiquidGlassModule | null | undefined): GlassRouter {
  const view = module?.LiquidGlassView ?? null;
  const container = module?.LiquidGlassContainer ?? module?.LiquidGlassContainerView ?? null;
  const provider = module?.LiquidGlassProvider ?? null;
  const stack = module?.LiquidGlassStack ?? null;
  const supported =
    Boolean(module?.LiquidGlassView) &&
    (module?.supportsGlass ?? module?.isLiquidGlassSupported ?? false) === true;

  return {
    supported,
    LiquidGlassView: view,
    LiquidGlassContainerView: container,
    LiquidGlassProvider: provider,
    LiquidGlassStack: stack,
    native: module?.supportsNativeGlass === true,
    nativeTier: module?.supportsNativeGlass === true && platformOS() === "ios",
  };
}

/**
 * Loads the vendored glass engine.
 *
 * Resolved through `require` rather than a static import so the package stays
 * importable where the native module is absent (jsdom tests, web preview). The
 * engine's `supportsGlass` is a constant of the installed build — its iOS build
 * reads the native module and answers true only on iOS 26+, its Android build
 * answers for the AGSL tier — so loading it is how the verdict is learned.
 */
function requireEngineModule(): any | null {
  if (typeof require !== "function") return null;
  try {
    // Metro only bundles calls spelled literally require("<string>"): the
    // callee must be the `require` identifier AND the argument a string
    // literal. A call through a local alias or with a variable module id
    // is never collected, so the engine would be missing from the bundle
    // (UnknownModuleError at launch).
    const module = require("../engine");
    return module ?? null;
  } catch (error) {
    // The engine (or its native module) is not resolvable here: unsupported.
    // Warn once in dev — a silent catch here used to send every component
    // to the fallback with no trace of why.
    warnEngineLoadFailed(error);
    return null;
  }
}

/** The installed engine's routing decision, computed once per process. */
export function defaultRouter(): GlassRouter {
  return routerFor(loadLiquidGlass());
}

/** The installed engine's glass module, or null when it cannot be loaded. */
export function loadLiquidGlass(): LiquidGlassModule | null {
  const module = requireEngineModule();
  if (module && (module.LiquidGlassView || module.supportsGlass !== undefined)) {
    return module as LiquidGlassModule;
  }
  return null;
}

/**
 * The routing verdict, with the raw facts behind it — for a device test to
 * read when the glass does not show. `engineLoaded` false means the
 * `require("../engine")` itself failed (see the dev warning); `hasView`
 * true with `supportsGlass` false means the module loaded but the native
 * module did not report a renderer (not registered, or below every tier).
 */
export interface GlassDiagnostics {
  /** Whether `require("../engine")` returned a module at all. */
  engineLoaded: boolean;
  /** Whether any glass renderer can mount (the `supported` verdict). */
  supported: boolean;
  /** Whether Apple's own `UIGlassEffect` is the active tier (iOS 26+). */
  native: boolean;
  /** Whether the engine exports its glass view. */
  hasView: boolean;
  /** The engine's own mount gate, as the native module reported it. */
  supportsGlass: boolean | undefined;
  /** Whether Apple's material exists, as the native module reported it. */
  supportsNativeGlass: boolean | undefined;
}

export function getGlassDiagnostics(): GlassDiagnostics {
  const module = requireEngineModule() as LiquidGlassModule | null;
  const decision = routerFor(module);
  return {
    engineLoaded: module != null,
    supported: decision.supported,
    native: decision.native === true,
    hasView: Boolean(module?.LiquidGlassView),
    supportsGlass: module?.supportsGlass,
    supportsNativeGlass: module?.supportsNativeGlass,
  };
}

/**
 * The capability verdicts Glacia switches on.
 */
export interface GlassCapabilities {
  /** Whether any glass renderer (Apple's native, the Metal renderer, AGSL) exists. */
  supported: boolean;
  /** Whether Apple's own `UIGlassEffect` exists — iOS 26+ only. */
  native: boolean;
  /**
   * Whether the active tier is Apple's own `UIGlassEffect` on an iPhone —
   * the platform-gated form of `native` (see `GlassRouter.nativeTier`).
   * False on Android even though `native` is true there.
   */
  nativeTier: boolean;
}

/** Reads the capability verdicts from an explicit module, or from the engine. */
export function readCapabilities(module?: LiquidGlassModule | null): GlassCapabilities {
  const resolved = module !== undefined ? module : loadLiquidGlass();
  const supported =
    resolved != null &&
    Boolean(resolved.LiquidGlassView) &&
    (resolved.supportsGlass ?? resolved.isLiquidGlassSupported ?? false) === true;
  const native = resolved?.supportsNativeGlass === true;
  const nativeTier = native && platformOS() === "ios";
  return { supported, native, nativeTier };
}

/**
 * Whether any glass renderer is available on this device — the mount gate.
 *
 * Resolves instead of blocking: the caller renders either the glass surface or
 * the fallback floor from this, and the floor is the safe answer, so the check
 * must always be able to finish. When no renderer verdict has arrived the
 * absence *is* the verdict — unsupported — and the fallback floor renders.
 */
export function supportsGlass(module?: LiquidGlassModule | null): Promise<boolean> {
  const capabilities = readCapabilities(module);
  return Promise.resolve(capabilities.supported);
}

/**
 * Whether Apple's own glass material (`UIGlassEffect`) is available — iOS 26+.
 * The narrower question behind the mount gate; the renderer tier machinery picks
 * Metal or AGSL below that.
 */
export function supportsNativeGlass(module?: LiquidGlassModule | null): boolean {
  const resolved = module !== undefined ? module : loadLiquidGlass();
  return resolved?.supportsNativeGlass === true;
}

/**
 * The vendored engine's control components, by the Glacia-facing name.
 *
 * Every Wave 1 control is the engine's own component mounted through the same
 * capability verdict the glass surface uses, so an unsupported device (or Expo
 * Go, or Reduce Transparency) takes the Glacia fallback floor instead of the
 * engine's own degrade-to-plain-view.
 */
const ENGINE_CONTROLS: Record<string, string> = {
  Button: "LiquidGlassButton",
  IconButton: "LiquidGlassIconButton",
  Chip: "LiquidGlassChip",
  Switch: "LiquidGlassSwitch",
  Slider: "LiquidGlassSlider",
  Stepper: "LiquidGlassStepper",
  SegmentedControl: "LiquidGlassSegmentedControl",
  Input: "LiquidGlassTextInput",
  Card: "LiquidGlassCard",
  Toolbar: "LiquidGlassToolbar",
  Toast: "LiquidGlassToast",
  Sheet: "LiquidGlassSheet",
  TabBar: "LiquidGlassTabBar",
  Group: "LiquidGlassGroup",
  MorphGroup: "LiquidGlassMorphGroup",
  Scrim: "LiquidGlassScrim",
};

/**
 * The native backdrop scope, when the active tier is the Metal renderer.
 *
 * Only iOS 16.4–25 needs it: iOS 26+ reads the live window through Apple's own glass, and the
 * Android renderer already has a provider contract of its own. Off that tier this is null and
 * callers render a plain wrapper, so a `GlassBackdrop` never changes layout where it does
 * nothing.
 */
let cachedBackdropScope: any | null | undefined;

/**
 * Resolves the scope for the active tier. An explicit module is used by tests, the same way
 * `readCapabilities` takes one: the routing question must be answerable without a device.
 */
export function loadBackdropScope(module?: LiquidGlassModule | null): any | null {
  if (module !== undefined) {
    const capabilities = readCapabilities(module);
    return capabilities.supported && !capabilities.native
      ? (module as any)?.NativeGlassBackdropView ?? null
      : null;
  }
  if (cachedBackdropScope !== undefined) return cachedBackdropScope;
  const capabilities = readCapabilities();
  const engine = requireEngineModule() as any;
  const scope =
    capabilities.supported && !capabilities.native
      ? engine?.NativeGlassBackdropView ?? null
      : null;
  // Only a real scope is cached: a null verdict (unsupported, or the native
  // tier) is recomputed on the next call instead of being memoised forever,
  // so a first read that raced the native module must not poison the process.
  // The recompute is a cached require plus a pure function, so it costs
  // nothing on the non-Metal tiers.
  if (scope != null) cachedBackdropScope = scope;
  return scope;
}

/** Clears the memoised backdrop route. Tests call this after flipping the module. */
export function resetBackdropScope() {
  cachedBackdropScope = undefined;
}

/** The Glacia names of every control the vendored engine carries. */
export const ENGINE_CONTROL_NAMES: readonly string[] = Object.freeze(
  Object.keys(ENGINE_CONTROLS),
);

/** Loads one of the vendored engine's control components by Glacia-facing name. */
export function loadEngineControl(key: string): any | null {
  const engine = requireEngineModule() as any;
  const engineName = ENGINE_CONTROLS[key];
  if (!engine || !engineName) return null;
  const control = engine[engineName];
  return control ?? null;
}
