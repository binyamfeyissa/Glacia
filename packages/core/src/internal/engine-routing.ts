// Engine routing (user ruling 2026-12-15): Google Chrome on a computer keeps
// Glacia's exact live-backdrop lens. Everything else — Safari, Firefox, every
// mobile/tablet browser including mobile Chrome, and non-Chrome Chromium
// (Edge, Brave, Arc, Opera…) — uses the snapshot + WebGL tier forked from
// bilalgursen/liquid-glass (MIT, see NOTICE).
//
// Force a tier for testing: `?glacia-engine=snapshot|exact`, or
// localStorage `glacia-engine`, or `window.__GLACIA_ENGINE__`.

export type GlassEngineTier = "exact" | "snapshot";

declare global {
  interface Window {
    __GLACIA_ENGINE__?: string;
  }
}

function forcedTier(): GlassEngineTier | null {
  try {
    const fromWindow = window.__GLACIA_ENGINE__;
    if (fromWindow === "snapshot" || fromWindow === "exact") return fromWindow;
    const fromUrl = new URLSearchParams(window.location.search).get("glacia-engine");
    if (fromUrl === "snapshot" || fromUrl === "exact") return fromUrl;
    const stored = window.localStorage.getItem("glacia-engine");
    if (stored === "snapshot" || stored === "exact") return stored;
  } catch {
    // Storage/URL unavailable (SSR, sandboxed iframe): fall through to UA.
  }
  return null;
}

/** Google Chrome (not Chromium cousins) on a desktop/laptop OS. */
export function isDesktopChrome(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  // Mobile/tablet first: mobile Chrome, iOS browsers, Android WebViews.
  if (/Android|iPhone|iPad|iPod|Mobile|Tablet/i.test(ua)) return false;
  // Chromium cousins that also carry "Chrome/" in the UA.
  if (/Edg(?:e|A|iOS)?\/|OPR\/|SamsungBrowser\/|YaBrowser\/|Vivaldi\/|Arc\//.test(ua)) return false;
  const brands = (navigator as Navigator & { userAgentData?: { brands?: Array<{ brand: string }>; mobile?: boolean } })
    .userAgentData;
  if (brands?.brands?.length) {
    if (brands.mobile) return false;
    return brands.brands.some((entry) => entry.brand === "Google Chrome");
  }
  return /Chrome\/\d+/.test(ua) && /(Windows NT|Macintosh|X11|Linux x86_64|CrOS)/.test(ua);
}

let cached: GlassEngineTier | null = null;

export function glassEngineTier(): GlassEngineTier {
  if (cached) return cached;
  if (typeof window === "undefined") return "exact"; // SSR paints CSS frost; client re-decides.
  cached = forcedTier() ?? (isDesktopChrome() ? "exact" : "snapshot");
  return cached;
}

/** React-friendly snapshot-tier check; stable for the page's lifetime. */
export function useSnapshotTier(): boolean {
  return typeof window !== "undefined" && glassEngineTier() === "snapshot";
}

/** Test-only: forget the cached tier so UA changes take effect. */
export function resetGlassEngineTier(): void { cached = null; }
