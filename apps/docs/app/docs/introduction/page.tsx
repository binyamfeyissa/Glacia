import type { Metadata } from "next";
import Link from "next/link";
import { DocsShell } from "../../../components/docs-shell";
import { InstallTabs } from "../../../components/install-tabs";
export const metadata: Metadata = { title: "Introduction", description: "What Glacia is, and how the glass works." };
export default function Page() {
  return (
    <DocsShell slug="introduction" title="Introduction" description="Glass components for React and React Native. Install the package, or copy components in one by one."
      toc={[{ id: "how-it-works", label: "How it works" }, { id: "browser-support", label: "Browser support" }, { id: "the-one-rule", label: "The one rule" }]}>
      <p>Glacia is a Liquid Glass component library. 100 components for the web. 47 for React Native. One API across both.</p>
      <h2 id="how-it-works">How it works</h2>
      <p>On the web, every browser — desktop Chrome included — uses the same engine: Glacia pictures what lies behind the glass and bends that picture in WebGL2.</p>
      <p>Four dials edit the glass: Bend 0.45, Dispersion 0.40, Frost 1px and Rim 0.13 by default. Set them for a subtree with GlassProvider, for the page with setGlassDials, in CSS with --gl-glass-bend, --gl-glass-dispersion, --gl-glass-frost (in px) and --gl-rim-shine, or on one component with its dials prop.</p>
      <p>On mobile, iOS 26 uses Apple&apos;s real native glass. Older iOS and Android use Glacia&apos;s own glass engine, so the design holds together on every device.</p>
      <InstallTabs />
      <h2 id="browser-support">Browser support</h2>
      <dl className="platform-facts">
        <div><dt>All browsers</dt><dd>Snapshot + WebGL2 refraction in every browser, desktop Chrome included.</dd></div>
        <div><dt>No WebGL2</dt><dd>Without WebGL2 the glass falls back to CSS frost — same layout, no blank boxes.</dd></div>
        <div><dt>iOS 26</dt><dd>Apple&apos;s native UIGlassEffect.</dd></div>
        <div><dt>iOS 16.4–25</dt><dd>Refraction from a capture of the views behind the glass.</dd></div>
        <div><dt>Android 13+</dt><dd>AGSL shader refraction over the live backdrop.</dd></div>
        <div><dt>Older Android</dt><dd>Blur-to-tint fallback. Same geometry, same contrast.</dd></div>
      </dl>
      <h2 id="the-one-rule">The one rule</h2>
      <p>One engine on the web, native where the OS offers it, and CSS frost where WebGL2 is missing. Never a blank box pretending to be glass.</p>
      <p>The snapshot has limits: iframes, cross-origin images, some shadows and pseudo-elements may be missing or approximate, and an animated backdrop needs live on Card so it repaints every frame.</p>
      <p>Next: <Link href="/docs/installation">Installation</Link>, then <Link href="/platform/web/components">the components</Link>.</p>
    </DocsShell>
  );
}
