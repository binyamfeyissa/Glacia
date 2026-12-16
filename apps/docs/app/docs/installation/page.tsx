import type { Metadata } from "next";
import Link from "next/link";
import { DocsShell } from "../../../components/docs-shell";
import { InstallTabs } from "../../../components/install-tabs";
import { CodeBlock } from "../../../components/code-block";
export const metadata: Metadata = { title: "Installation", description: "Add Glacia to a React or Expo project." };
export default function Page() {
  return (
    <DocsShell slug="installation" title="Installation" description="One command for the package. Or copy components in one by one."
      toc={[{ id: "web", label: "Web" }, { id: "mobile", label: "Mobile" }, { id: "copy-in", label: "Copy components in" }]}>
      <h2 id="web">Web</h2>
      <InstallTabs />
      <p style={{ marginTop: 18 }}>Then import the stylesheet once, and use components like any other:</p>
      <div className="rd-code"><CodeBlock filename="app.tsx" code={`import "glacia/styles.css";\nimport { Button, Card } from "glacia";\n\nexport function App() {\n  return <Card><Button>Save</Button></Card>;\n}`} /></div>
      <h2 id="mobile">Mobile</h2>
      <InstallTabs pkg="glacia-native" />
      <p style={{ marginTop: 18 }}>Expo projects use <code>npx expo install glacia-native</code>. The props match the web package.</p>
      <h2 id="copy-in">Copy components in</h2>
      <p>Prefer owning the files? The registry CLI copies a component into your project:</p>
      <div className="rd-code"><pre><code>$ npx glacia add button</code></pre></div>
      <p style={{ marginTop: 18 }}>Next: <Link href="/docs/building-a-screen">Building a screen</Link>.</p>
    </DocsShell>
  );
}
