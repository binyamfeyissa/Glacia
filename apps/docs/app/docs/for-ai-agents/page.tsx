import type { Metadata } from "next";
import { DocsShell } from "../../../components/docs-shell";
import { ForAiCopy } from "../../../components/for-ai-copy";
export const metadata: Metadata = { title: "For AI", description: "Copy Glacia instructions for your AI coding agent." };
export default function Page() {
  return (
    <DocsShell slug="for-ai-agents" title="For AI agents" description="Give your AI coding agent the real Glacia instructions, so it installs the real components instead of re-inventing them."
      toc={[{ id: "copy", label: "Copy for your AI" }, { id: "llms", label: "llms.txt" }, { id: "install", label: "Install" }, { id: "engines", label: "The glass engine" }, { id: "rules", label: "Rules for agents" }]}>
      <h2 id="copy">Copy for your AI</h2>
      <p>Copy this Markdown and paste it to your AI coding agent at the start of a project. It says what Glacia is, how to install it, and the rules that keep the glass real.</p>
      <ForAiCopy />
      <h2 id="llms">llms.txt</h2>
      <p>The whole catalogue is published as one text file. Point your assistant at it:</p>
      <ul>
        <li><a href="/llms.txt"><code>/llms.txt</code></a> — every component, install command, and prop summary.</li>
      </ul>
      <h2 id="install">Install</h2>
      <p>106 web components for React, 47 React Native components, 47 templates. Install the package, or copy components into a project with the CLI. Agents should use the same commands a human would:</p>
      <div className="rd-code"><pre><code>{`$ npm install glacia
$ npx glacia add button
$ npm install glacia-native`}</code></pre></div>
      <h2 id="engines">The glass engine</h2>
      <p>On the web, every browser — desktop Chrome included — uses the same engine: Glacia pictures what lies behind the glass and bends that picture in WebGL2.</p>
      <p>Four dials edit the glass: Bend 0.45, Dispersion 0.40, Frost 1px and Rim 0.13 by default. Set them for a subtree with GlassProvider, for the page with setGlassDials, in CSS with --gl-glass-bend, --gl-glass-dispersion, --gl-glass-frost (in px) and --gl-rim-shine, or on one component with its dials prop.</p>
      <p>Without WebGL2 the glass falls back to CSS frost — same layout, no blank boxes.</p>
      <p>The snapshot has limits: iframes, cross-origin images, some shadows and pseudo-elements may be missing or approximate, and an animated backdrop needs live on Card so it repaints every frame.</p>
      <p>Agents must not add their own backdrop-filter refraction on top.</p>
      <h2 id="rules">Rules for agents</h2>
      <p>Install the real component. Do not rebuild glass from divs and blur.</p>
      <p>Use the documented props. If a prop is not in llms.txt, it does not exist.</p>
      <p>Keep the backdrop. Glass over an empty page shows nothing.</p>
      <p>Icons are Hugeicons only. No emoji icons, no Lucide.</p>
    </DocsShell>
  );
}
