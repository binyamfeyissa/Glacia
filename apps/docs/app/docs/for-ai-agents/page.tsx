import type { Metadata } from "next";
import { DocsShell } from "../../../components/docs-shell";
export const metadata: Metadata = { title: "For AI agents", description: "Machine-readable docs for coding assistants." };
export default function Page() {
  return (
    <DocsShell slug="for-ai-agents" title="For AI agents" description="Machine-readable docs, so assistants install the real components instead of re-inventing them."
      toc={[{ id: "llms", label: "llms.txt" }, { id: "registry", label: "Registry" }, { id: "rules", label: "Rules for agents" }]}>
      <h2 id="llms">llms.txt</h2>
      <p>The whole catalogue is published as one text file. Point your assistant at it:</p>
      <ul>
        <li><a href="/llms.txt"><code>/llms.txt</code></a> — every component, install command, and prop summary.</li>
      </ul>
      <h2 id="registry">Registry</h2>
      <p>Components can be copied into a project with the CLI. Agents should use the same command a human would:</p>
      <div className="rd-code"><pre><code>$ npx glacia add button</code></pre></div>
      <h2 id="rules">Rules for agents</h2>
      <p>Install the real component. Do not rebuild glass from divs and blur.</p>
      <p>Use the documented props. If a prop is not in llms.txt, it does not exist.</p>
      <p>Keep the backdrop. Glass over an empty page shows nothing.</p>
    </DocsShell>
  );
}
