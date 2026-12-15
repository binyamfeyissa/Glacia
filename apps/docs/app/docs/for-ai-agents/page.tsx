import type { Metadata } from "next";
import { DocsShell } from "../../../components/docs-shell";
import { ForAiCopy } from "../../../components/for-ai-copy";
export const metadata: Metadata = { title: "For AI", description: "Copy Glacia instructions for your AI coding agent." };
export default function Page() {
  return (
    <DocsShell slug="for-ai-agents" title="For AI agents" description="Give your AI coding agent the real Glacia instructions, so it installs the real components instead of re-inventing them."
      toc={[{ id: "copy", label: "Copy for your AI" }, { id: "llms", label: "llms.txt" }, { id: "install", label: "Install" }, { id: "engines", label: "Glass engines" }, { id: "rules", label: "Rules for agents" }]}>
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
      <h2 id="engines">Glass engines</h2>
      <p>Desktop Google Chrome uses Glacia&apos;s exact live-backdrop refraction. Safari, Firefox, and every mobile browser use the snapshot + WebGL tier, which bends a picture of the page behind the glass. Routing is automatic; agents must not add their own backdrop-filter refraction on top.</p>
      <h2 id="rules">Rules for agents</h2>
      <p>Install the real component. Do not rebuild glass from divs and blur.</p>
      <p>Use the documented props. If a prop is not in llms.txt, it does not exist.</p>
      <p>Keep the backdrop. Glass over an empty page shows nothing.</p>
      <p>Icons are Hugeicons only. No emoji icons, no Lucide.</p>
    </DocsShell>
  );
}
