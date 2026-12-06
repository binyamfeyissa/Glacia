import { Platform } from "react-native";

import { ExpoLiquidGlassModule } from "../modules";

/**
 * Whether this device has Apple's *native* glass material (`UIGlassEffect`, iOS 26+).
 *
 * This is a layout question, not a rendering one: consumers switch tab-bar strategies on it
 * (system NativeTabs vs a floating glass pill). It says nothing about whether `LiquidGlassView`
 * will draw glass — below iOS 26 it will, via the Metal renderer. Use {@link supportsGlass} for
 * that. On Android the two flags are identical (API 29+, where `RenderNode` makes a live
 * backdrop possible); Apple's material never exists there.
 */
const supportsNativeGlass: boolean =
  (Platform.OS === "ios" || Platform.OS === "android") &&
  ExpoLiquidGlassModule?.supportsNativeGlass === true;

/**
 * Whether `LiquidGlassView` renders glass at all — native, Metal, or AGSL.
 *
 * This is the mount gate. On iOS it is true on every supported version: the view picks
 * `UIGlassEffect` on 26+, the Metal renderer below, and a blur if Metal itself is inoperable.
 * Gating the mount on {@link supportsNativeGlass} was the bug that left iOS 18–25 with plain
 * transparent `View`s — an invisible tab bar with floating icons.
 *
 * Natives older than the `supportsGlass` constant fall back to the strict flag, which restores
 * the old behaviour instead of crashing on an unregistered view manager.
 */
const supportsGlass: boolean =
  (Platform.OS === "ios" || Platform.OS === "android") &&
  (ExpoLiquidGlassModule?.supportsGlass ??
    ExpoLiquidGlassModule?.supportsNativeGlass) === true;

/**
 * Whether the active renderer is Apple's own `UIGlassEffect` (iOS 26+) — the
 * tier where the library's flat wash must go, because it sits OVER the
 * effect, including over its edge refraction zone, and flattens the bend
 * into a solid band (0.6.11 rim diagnosis: the bar rim and the TabBar pill
 * stroke are both this wash, not the glass).
 *
 * `supportsNativeGlass` alone is NOT this question: on Android it is true
 * from API 29, where it means the AGSL live backdrop, and there the wash IS
 * the body — it must stay. The platform gate is what separates Apple's
 * material from the AGSL tier. Same predicate the button/group/morph
 * components already inline as `Platform.OS === "ios" && supportsNativeGlass`;
 * a function so both branches are exercisable in tests without a device.
 *
 * It deliberately does NOT check `renderer="metal"`: a view that forces the
 * Metal renderer never mounts native glass, and its caller — the
 * SegmentedControl thumb — keeps its wash as the Metal body. Callers that
 * force a renderer must not use this to drop theirs.
 */
function isNativeGlassTier(
  platformOs: string | undefined,
  supportsNative: boolean | undefined,
): boolean {
  return platformOs === "ios" && supportsNative === true;
}

export { supportsNativeGlass, supportsGlass, isNativeGlassTier };
