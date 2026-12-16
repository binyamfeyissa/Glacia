import type { Metadata } from "next";
import { DocsShell } from "../../../components/docs-shell";
export const metadata: Metadata = { title: "Support", description: "Support Glacia and keep it free." };
export default function Page() {
  return (
    <DocsShell slug="support" title="Support" description="Glacia is free, MIT licensed, and built by one person. Your support keeps it that way."
      toc={[{ id: "support", label: "Ways to support" }]}>
      <h2 id="support">Ways to support</h2>
      <p>Star the repository. It is the fastest way to help other developers find Glacia.</p>
      <p>Buy a template. 44 templates at $8, and every sale funds more components.</p>
      <p>Report a bug with a small reproduction. That is worth as much as money.</p>
      <p style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <a className="rd-btn-square press" href="https://github.com/binyamfeyissa/glacia" target="_blank" rel="noreferrer">Star on GitHub</a>
        <a className="rd-btn-square press" href="/templates">Browse templates</a>
      </p>
    </DocsShell>
  );
}
