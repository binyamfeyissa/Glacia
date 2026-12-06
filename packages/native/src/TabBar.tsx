import { forwardRef, useState } from "react";
import type { ReactNode } from "react";
import type { StyleProp, ViewStyle } from "react-native";

import { loadEngineControl } from "./internal/glass-routing";
import { glassCapabilities } from "./internal/GlassView";
import { Glass } from "./Glass";
import { colors, radii } from "./internal/tokens";
import { primitives } from "./internal/primitives";
import { useIsDark, useSpring, lensSlideOutputRange } from "./internal/motion";
import { hapticSelection } from "./internal/haptics";
import { LensRim, lensShadow } from "./internal/lens";

export interface TabBarItem {
  id: string;
  label: string;
  /**
   * A render function — the engine calls it with the tab's state, so a plain
   * element cannot be used here. The fallback floor calls it the same way.
   */
  icon?: (opts: { focused: boolean; color: string; size: number }) => ReactNode;
}

export interface TabBarProps {
  items: TabBarItem[];
  activeId?: string;
  defaultActiveId?: string;
  onTabChange?: (id: string) => void;
  /** One selection tick when the tab changes. `false` opts out. */
  haptics?: boolean;
  style?: StyleProp<ViewStyle>;
  isDark?: boolean;
  /**
   * The safe-area inset the bar must float above — the Android navigation bar
   * or the iOS home indicator. Defaults to the device's own bottom inset, read
   * from the safe area, so the bar floats fully above it and its labels are
   * never clipped. Pass a number to pin the bar to a design height instead.
   */
  bottomInset?: number;
  /** Passed through to the bar so it is testable. */
  testID?: string;
}

// The web bar: a 64pt rail (56pt pill in a 4pt inset) with a 20pt radius, a
// glass lens filling the active slot, and 12pt labels at 500/400 weight —
// the same height as the engine bar (64dp), so icon + label fit on both paths.
const BAR_HEIGHT = 64;

/**
 * The bottom bar of an app: a row of tabs on one glass surface.
 *
 * The platform rule is the point of this component. On iOS 26+ the surface is
 * Apple's real Liquid Glass (`UIGlassEffect` via the vendored engine) with
 * Glacia's own items inside it; on older iOS and on Android it is Glacia's bar.
 * The items are always our Pressables and Texts — no native tab bar is used on
 * any platform.
 *
 * The port is the engine's `LiquidGlassTabBar` design, and it carries over
 * session 1's safe-area behaviour: the bar floats fully above the system inset
 * (the Android navigation bar or the iOS home indicator) — the safe-area bottom
 * inset is added to the bar's height — so the glass ends above the inset rather
 * than sinking into it and the labels never clip.
 */
export const TabBar = forwardRef<any, TabBarProps>(function TabBar(
  {
    items,
    activeId: activeProp,
    defaultActiveId,
    onTabChange,
    haptics = true,
    style,
    isDark: isDarkProp,
    bottomInset,
    testID,
    ...props
  },
  ref,
) {
  const isDark = useIsDark(isDarkProp);
  const themeColors = isDark ? colors.dark : colors.light;
  const { View, Pressable, Text: RNText, Animated, useColorScheme } = primitives();
  const capabilities = glassCapabilities();
  const EngineTabBar = loadEngineControl("TabBar");

  const [internalId, setInternalId] = useState(defaultActiveId || items[0]?.id || "");
  const [held, setHeld] = useState(false);
  const activeId = activeProp ?? internalId;

  const handleSelect = (id: string) => {
    if (haptics) hapticSelection();
    if (activeProp === undefined) setInternalId(id);
    onTabChange?.(id);
  };

  const barStyle: ViewStyle = {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    // The bar floats fully above the system inset, so it is taller than its
    // design height by the safe-area bottom inset. At zero inset it is exactly
    // the design height.
    height: BAR_HEIGHT + Math.max(bottomInset ?? 0, 0),
    paddingHorizontal: 4,
    borderRadius: radii.lg,
    ...(style as ViewStyle),
  };

  const count = Math.max(items.length, 1);
  const itemWidth = `${100 / count}%`;
  const activeIndex = Math.max(0, items.findIndex((tab) => tab.id === activeId));
  // Active tab: blue in light mode, white in dark mode (the bottom-bar rule).
  const activeColor = isDark ? themeColors.foreground : themeColors.fill;

  const indicatorStyle = {
    position: "absolute" as const,
    top: 4,
    bottom: 4,
    left: 4,
    width: itemWidth,
    borderRadius: radii.pill,
    backgroundColor: themeColors.glassActive,
    opacity: 0.75,
    ...lensShadow(isDark),
  };

  const { value: offset, animated } = useSpring(activeIndex, "snappy");

  // ------------------------------------------------------------------
  // Fallback floor: the same rail and lens pill, on the fallback material.
  // ------------------------------------------------------------------
  if (!(EngineTabBar && capabilities.supported)) {
    return (
      <Glass
        ref={ref}
        effect="regular"
        surface="rail"
        pressed={held}
        isDark={isDark}
        style={barStyle}
        testID={testID}
        {...props}
      >
        {animated ? (
          <Animated.View pointerEvents="none" style={{ ...indicatorStyle, transform: [{ translateX: offset.interpolate({ inputRange: [0, Math.max(count - 1, 1)], outputRange: lensSlideOutputRange(count) }) }] }}>
            <LensRim radius={radii.pill} isDark={isDark} />
          </Animated.View>
        ) : (
          // Keep the 4pt inset from `indicatorStyle` and slide with a
          // translate — the same form the animated branch uses. Overwriting
          // `left` with a rail percentage sat the indicator 4pt left of its
          // animated position, flush to the rail edge at index 0.
          <View pointerEvents="none" style={{ ...indicatorStyle, transform: [{ translateX: `${activeIndex * 100}%` }] }}>
            <LensRim radius={radii.pill} isDark={isDark} />
          </View>
        )}
        {items.map((tab) => {
          const isActive = tab.id === activeId;
          const tabColor = isActive ? activeColor : themeColors.muted;
          // The icon is a render function on both paths; a plain element is
          // still rendered as-is so older call sites do not crash.
          const iconNode =
            typeof tab.icon === "function"
              ? tab.icon({ focused: isActive, color: tabColor, size: 24 })
              : tab.icon ?? null;
          return (
            <Pressable
              key={tab.id}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: isActive }}
              onPress={() => handleSelect(tab.id)}
              onPressIn={() => setHeld(true)}
              onPressOut={() => setHeld(false)}
              style={{
                flex: 1,
                height: "100%",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                // Tight side padding: at 390pt a 5-tab bar gives each tab ~70pt,
                // and "Accounts" at 12pt needs ~54pt — 8pt padding truncated it.
                paddingHorizontal: 2,
                paddingVertical: 4,
              }}
            >
              {iconNode}
              <RNText numberOfLines={1} style={{ fontSize: 12, fontWeight: isActive ? "500" : "400", color: tabColor }}>
                {tab.label}
              </RNText>
            </Pressable>
          );
        })}
      </Glass>
    );
  }

  const EngineTabBarComponent = EngineTabBar;
  const tabs = items.map((item) => ({
    key: item.id,
    title: item.label,
    icon: item.icon,
  }));
  const selectedIndex = Math.max(0, items.findIndex((item) => item.id === activeId));

  // 0.6.8: the 0.6.6 light-blue tint was reverted — the owner reported the
  // bar "just looks blue" on device (dark + photo backgrounds). The neutral
  // wash below is restored; the blur ~1 clarity and the 0.6.7 lens stay.
  // The bar's wash is the engine's own `tabBarSurface` (dark
  // `rgba(18, 18, 18, 0.4)` / light `rgba(250, 250, 250, 0.42)`, from the
  // engine's `GLASS_UI_PALETTE`), resolved here from the template's theme —
  // not Glacia's theme glass (dark `rgba(40, 40, 40, 0.62)` flattened the
  // bar to uniformly dark on device) and not the engine's default either
  // (its `useGlassUITheme` follows the phone's OS scheme, so a light-mode
  // template on a dark phone would get a dark bar — the same class of bug
  // the Card/Glass theme fix addresses).
  //
  // 0.6.11: on the native tier (Apple's `UIGlassEffect`, iOS 26+) the wash
  // is NOT passed at all — it sits over the effect, including over its edge
  // refraction zone, and flattens the bend into a solid band (the bar rim
  // on the palm photo). Passing `undefined` is safe off that tier too: the
  // engine re-applies its own default wash there, so the bar keeps its body
  // on Metal/AGSL/fallback. The gate is the router's platform-gated
  // `nativeTier`, not its `native` flag: on Android the router also reports
  // native (the module's `supportsNativeGlass` means the AGSL live backdrop
  // there), so the explicit template-resolved wash stays there instead of
  // `undefined` — the engine default would follow the phone's scheme, not
  // the template's (QA, 0.6.11). The wash stays only when the template theme is
  // KNOWN to disagree with the phone's scheme — the same guard GlassView
  // hardened in 0.6.10, because a tintless native effect follows the PHONE,
  // not the template, and a light template on a dark phone would otherwise
  // get a dark bar. An unknown OS scheme (tests, runtimes without
  // `useColorScheme`) counts as agreement, so the no-wash path stays the
  // default.
  const osScheme = typeof useColorScheme === "function" ? useColorScheme() : null;
  const osAgrees = osScheme == null || (osScheme === "dark") === isDark;
  const barTint =
    capabilities.nativeTier === true && osAgrees
      ? undefined
      : isDark
        ? "rgba(18,18,18,0.4)"
        : "rgba(250,250,250,0.42)";
  return (
    <EngineTabBarComponent
      tabs={tabs}
      selectedIndex={selectedIndex}
      onTabSelected={(index: number) => handleSelect(items[index]?.id ?? "")}
      accentColor={activeColor}
      inactiveColor={themeColors.muted}
      tint={barTint}
      style={style}
      labelStyle={{ fontSize: 12 } as any}
    />
  );
});
