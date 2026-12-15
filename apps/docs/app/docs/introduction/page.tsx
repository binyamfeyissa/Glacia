import type { Metadata } from "next";
import Link from "next/link";
import { DocsShell } from "../../../components/docs-shell";
import { InstallTabs } from "../../../components/install-tabs";
export const metadata: Metadata = { title: "Introduction", description: "What Glacia is, and how the glass works." };
export default function Page() {
  return (
    <DocsShell slug="introduction" title="Introduction" description="Glass components for React and React Native. Install the package, or copy components in one by one."
      toc={[{ id: "how-it-works", label: "How it works" }, { id: "browser-support", label: "Browser support" }, { id: "the-one-rule", label: "The one rule" }]}>
      <p>Glacia is a Liquid Glass component library. 105 components for the web. 47 for React Native. One API across both.</p>
      <h2 id="how-it-works">How it works</h2>
      <p>On the web, Chromium bends the page behind each surface with an SVG displacement engine. Safari and Firefox keep the same geometry with a frosted layer and a lit rim.</p>
      <p>On mobile, iOS 26 uses Apple&apos;s real native glass. Older iOS and Android use Glacia&apos;s own glass engine, so the design holds together on every device.</p>
      <InstallTabs />
      <h2 id="browser-support">Browser support</h2>
      <dl className="platform-facts">
        <div><dt>Chromium</dt><dd>Full refraction. The backdrop bends live.</dd></div>
        <div><dt>Safari and Firefox</dt><dd>Frosted glass, rim light, same layout. No blank boxes.</dd></div>
        <div><dt>iOS 26</dt><dd>Apple&apos;s native UIGlassEffect.</dd></div>
        <div><dt>iOS 16.4–25</dt><dd>Refraction from a capture of the views behind the glass.</dd></div>
        <div><dt>Android 13+</dt><dd>AGSL shader refraction over the live backdrop.</dd></div>
        <div><dt>Older Android</dt><dd>Blur-to-tint fallback. Same geometry, same contrast.</dd></div>
      </dl>
      <h2 id="the-one-rule">The one rule</h2>
      <p>Native where the OS offers it. Our own engine where it does not. Never a flat translucent box pretending to be glass.</p>
      <p>Next: <Link href="/docs/installation">Installation</Link>, then <Link href="/platform/web/components">the components</Link>.</p>
    </DocsShell>
  );
}
