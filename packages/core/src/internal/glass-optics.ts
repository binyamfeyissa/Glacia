import type { GlassOptics } from "./snapshot/glass-layer";

// THE glass. One optics object for every web surface (user ruling
// 2026-12-16): all components adopt the Glass component's background
// exactly — radial bend, no rim light, no fresnel, no reflection, no
// cursor light, no shadow. The old per-surface profiles used the
// engine's edge-bevel mode with rim/fresnel/inner/reflection shading,
// which read as a thick flashlight-lit edge on tall panels (Sidebar,
// Dialog, Table…). Glass itself never had that edge because these are
// its values; now nothing else does either.
//
// The rim pulls the backdrop towards the centre by 6.5% of the viewport,
// fading as (1 − d / (0.7 × half))^12, so the bend stays close to the
// edge; 1.5× saturation, no colour split, no light. Light glass draws
// no line at its edge. Dark glass has a white line at 45% just inside
// its rim, 0.95px wide, and a 0.1px black outline at 17% on its very
// edge (GLASS_DARK).
export const GLASS_OPTICS: GlassOptics = {
  bendMode: "radial",
  borderColor: "#000000",
  borderAlpha: 0,
  borderWidth: 0.95,
  outlineColor: "#000000",
  outlineAlpha: 0,
  outlineWidth: 0.1,
  frostMix: 1,
  frostEdge: 1,
  saturation: 1.5,
  refraction: 1,
  bendDepth: 0.7,
  bendCurve: 12,
  dispersion: 0,
  magnify: 0,
  light: 0,
  cursorLight: false,
  shadow: 0,
};

/** Glass cover: 0.3 of white on a light page, sharp (blur 0). */
export const GLASS_TINT = 0.3;
export const GLASS_BLUR = 0;
/** Dark glass: 0.18 of rgb(40 40 40), white rim line, faint black outline. */
export const GLASS_DARK = {
  tintColor: "#282828",
  tint: 0.18,
  borderColor: "#ffffff",
  borderAlpha: 0.45,
  outlineColor: "#000000",
  outlineAlpha: 0.17,
};

/**
 * The Glass optics with its dark-theme values attached, as the Glass
 * component passes them. `overrides` merge on top (a component's own
 * `optics` prop, a state tint colour); the dark block merges too.
 */
export function glassOptics(overrides?: GlassOptics, darkTint?: number): GlassOptics {
  return {
    ...GLASS_OPTICS,
    ...overrides,
    dark: {
      // A state colour (Toggle on, destructive Badge) stays its colour
      // in the dark too; only neutral glass takes the dark grey.
      tintColor: overrides?.tintColor ?? GLASS_DARK.tintColor,
      tint: darkTint ?? GLASS_DARK.tint,
      borderColor: overrides?.borderColor ?? GLASS_DARK.borderColor,
      borderAlpha: overrides?.borderAlpha ?? GLASS_DARK.borderAlpha,
      outlineColor: overrides?.outlineColor ?? GLASS_DARK.outlineColor,
      outlineAlpha: overrides?.outlineAlpha ?? GLASS_DARK.outlineAlpha,
      ...overrides?.dark,
    },
  };
}
