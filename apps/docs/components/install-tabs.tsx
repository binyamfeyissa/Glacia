"use client";
import { useState } from "react";
import { CheckIcon, CopyIcon } from "./icons";

const MANAGERS = [
  { id: "pnpm", cmd: "pnpm add glacia" },
  { id: "npm", cmd: "npm install glacia" },
  { id: "yarn", cmd: "yarn add glacia" },
  { id: "bun", cmd: "bun add glacia" },
] as const;

export function InstallTabs({ pkg = "glacia" }: { pkg?: string }) {
  const [active, setActive] = useState<string>("npm");
  const [copied, setCopied] = useState(false);
  const cmd = (MANAGERS.find((m) => m.id === active)?.cmd ?? "npm install glacia").replace("glacia", pkg);
  return (
    <div className="rd-code">
      <div className="rd-code-head" role="tablist" aria-label="Package manager">
        {MANAGERS.map((m) => (
          <button key={m.id} type="button" role="tab" aria-selected={active === m.id} data-active={active === m.id} className="rd-code-tab" onClick={() => setActive(m.id)}>{m.id}</button>
        ))}
        <button type="button" className="rd-copy-btn" aria-label="Copy install command" onClick={async () => { try { await navigator.clipboard.writeText(cmd); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch {} }}>
          {copied ? <CheckIcon width={15} height={15} /> : <CopyIcon width={15} height={15} />}
        </button>
      </div>
      <pre><code>$ {cmd}</code></pre>
    </div>
  );
}
