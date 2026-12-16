import type { Metadata } from "next";
import { DocsShell } from "../../../components/docs-shell";
export const metadata: Metadata = { title: "Changelog", description: "What changed in each Glacia release." };

type Kind = "New" | "Improved" | "Fixed" | "Removed";
const ENTRIES: { version: string; date: string; title: string; items: { kind: Kind; text: string }[] }[] = [
  {
    version: "0.9.0", date: "16 December 2026", title: "EvilCharts replaces the chart layer",
    items: [
      { kind: "New", text: "All web charts are now EvilCharts (evilcharts.com, MIT), ported 100%: area, line, bar, composed, pie, radial, radar, sankey and heatmap, with compound parts, clickable legends and zoom brush. Glacia names (AreaChart, BarChart, …) alias the Evil components." },
      { kind: "Removed", text: "Charts EvilCharts does not have are deleted: Chart, Mirror Area, Funnel, Waterfall, Candlestick, Bump, Polar Area, Live Line and Plot. The catalogue is now 100 web components, 47 native." },
      { kind: "Improved", text: "Charts inherit the site font (Geist) and theme colours; recharts and motion are new dependencies." },
    ],
  },
  {
    version: "0.8.0", date: "16 December 2026", title: "One web glass engine, redesigned website",
    items: [
      { kind: "Improved", text: "On the web, every browser — desktop Chrome included — uses the same engine: Glacia pictures what lies behind the glass and bends that picture in WebGL2." },
      { kind: "New", text: "Four dials edit the glass: Bend, Dispersion, Frost and Rim. Set them for a subtree with GlassProvider, for the page with setGlassDials, in CSS with --gl-glass-bend, --gl-glass-dispersion, --gl-glass-frost (in px) and --gl-rim-shine, or on one component with its dials prop." },
      { kind: "Removed", text: "Engine routing is gone: no browser gets a different glass engine." },
      { kind: "New", text: "Date Reel joins the catalogue: 106 web components, 47 native. Button, Search, Tabs, Card, Slider, Switch, Checkbox and Button Group were rebuilt on the new glass; Segmented Control is now a 3-item icons-only control in the demo." },
      { kind: "Improved", text: "Every web glass surface adopts the Glass component optics exactly: clean edges, no thick flashlight rim, bending visible on phone and desktop." },
      { kind: "Improved", text: "Website redesigned in the new Liquid Glass design language, with interactive component cards and phone-fit demos." },
      { kind: "Fixed", text: "Without WebGL2 the glass falls back to CSS frost — same layout, no blank boxes. The snapshot has limits: iframes, cross-origin images, some shadows and pseudo-elements may be missing or approximate, and an animated backdrop needs live on Card so it repaints every frame." },
    ],
  },
  {
    version: "0.7.0", date: "12 December 2026", title: "Both packages, one breaking minor",
    items: [
      { kind: "New", text: "glacia 0.7.0 and glacia-native 0.7.0 published on npm." },
      { kind: "Improved", text: "Backdrop Switcher is now an icon pill: moon, sun, image. All 374 web template screenshots retaken with it." },
      { kind: "Improved", text: "Language switcher shows a flag image and the full language name. It renders correctly on Windows." },
      { kind: "Improved", text: "All 25 web templates moved to glacia 0.7.0. Delivery files swapped, so buyers get the new version." },
      { kind: "Removed", text: "12 web components and native ActionSheet deleted. The catalogue is now 105 web and 47 native." },
    ],
  },
  {
    version: "Website", date: "12 December 2026", title: "28 components fixed",
    items: [
      { kind: "Fixed", text: "28 reported web components fixed and verified in light and dark, desktop and phone: Select, Combobox, Calendar, Time Picker, Sidebar, Heatmap, charts, menus, and more." },
      { kind: "Fixed", text: "Popover positioning under the site zoom, and rounded clipping of backdrop blur in Chromium." },
      { kind: "Improved", text: "Sidebar rebuilt as a floating glass panel. It is the default variant now." },
      { kind: "Improved", text: "Heatmap rebuilt as a contribution graph with five intensity levels and a legend." },
    ],
  },
  {
    version: "Website", date: "10 December 2026", title: "Russian, footer, and the Blocks removal",
    items: [
      { kind: "New", text: "Russian became the eleventh website language, with a full README translation." },
      { kind: "Removed", text: "The Blocks section was removed from the website. Library block components still ship in the package." },
      { kind: "Fixed", text: "Mobile footer outline box, star prompt position, and dead space below the footer." },
      { kind: "Improved", text: "33 website slop items fixed. The nine home primitives are live interactive components." },
    ],
  },
  {
    version: "Store", date: "9 December 2026", title: "Templates go live",
    items: [
      { kind: "New", text: "44 paid templates at $8 with live Dodo Payments checkout, license keys, and email delivery." },
      { kind: "New", text: "Legal pages published: Terms, Privacy, Refund, Contact." },
    ],
  },
  {
    version: "0.6.11", date: "6 December 2026", title: "Native rim fix",
    items: [
      { kind: "Fixed", text: "glacia-native 0.6.11: the flat tint wash over Apple's native glass is gone on the native tier. The rim bends where the backdrop has contrast." },
      { kind: "Fixed", text: "Android regression from the rim fix, gated to iPhone only." },
    ],
  },
];

const KIND_CLASS: Record<Kind, string> = { New: "rd-badge rd-badge-free", Improved: "rd-badge", Fixed: "rd-badge", Removed: "rd-badge" };

export default function Page() {
  return (
    <DocsShell slug="changelog" title="Changelog" description="What is new, what got better, and what was fixed. Newest first."
      toc={ENTRIES.map((e) => ({ id: `v-${e.version}-${e.date}`.replace(/[^a-z0-9]+/gi, "-"), label: `${e.version} · ${e.date}` }))}>
      {ENTRIES.map((entry) => (
        <section key={entry.version + entry.date} id={`v-${entry.version}-${entry.date}`.replace(/[^a-z0-9]+/gi, "-")} style={{ borderTop: "1px solid var(--rail)", paddingTop: 8, marginTop: 40 }}>
          <p className="rd-eyebrow">{entry.date}</p>
          <h2 style={{ marginTop: 8 }}>{entry.version} — {entry.title}</h2>
          <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: 14 }}>
            {entry.items.map((item) => (
              <li key={item.text} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                <span className={KIND_CLASS[item.kind]} style={{ flex: "none", marginTop: 2 }}>{item.kind}</span>
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p style={{ marginTop: 48 }}>Full history lives in the <a href="https://github.com/binyamfeyissa/glacia/commits/main" target="_blank" rel="noreferrer">GitHub commit log</a>. Current status: <a href="/build-report">project status page</a>.</p>
    </DocsShell>
  );
}
