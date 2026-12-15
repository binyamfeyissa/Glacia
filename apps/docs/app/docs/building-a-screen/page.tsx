import type { Metadata } from "next";
import Link from "next/link";
import { DocsShell } from "../../../components/docs-shell";
import { CodeBlock } from "../../../components/code-block";
export const metadata: Metadata = { title: "Building a screen", description: "Compose a full screen from glass parts." };
export default function Page() {
  return (
    <DocsShell slug="building-a-screen" title="Building a screen" description="A screen is a backdrop, a few glass surfaces, and one clear action."
      toc={[{ id: "backdrop", label: "Start with the backdrop" }, { id: "surfaces", label: "Add surfaces" }, { id: "action", label: "One clear action" }]}>
      <h2 id="backdrop">Start with the backdrop</h2>
      <p>Glass needs something behind it. A photo, a gradient, or real content. On a flat empty page there is nothing to bend.</p>
      <h2 id="surfaces">Add surfaces</h2>
      <p>Cards hold content. Toolbars hold actions. Keep reading text on solid surfaces, and let glass carry the controls.</p>
      <div className="rd-code"><CodeBlock filename="screen.tsx" code={`import { Card, SegmentedControl, Button } from "glacia";\n\nexport function Screen() {\n  return (\n    <main className="backdrop">\n      <Card>\n        <SegmentedControl options={["Week", "Month"]} />\n        <Button>Save</Button>\n      </Card>\n    </main>\n  );\n}`} /></div>
      <h2 id="action">One clear action</h2>
      <p>Every screen gets one main action. Make that one glass. Let the rest stay quiet.</p>
      <p>Want a finished screen instead? <Link href="/templates">Browse the 47 templates</Link>, 3 of them free.</p>
    </DocsShell>
  );
}
