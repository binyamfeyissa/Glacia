"use client";
import { useState } from "react";
import { CodeBlock } from "./code-block";
import { InstallTabs } from "./install-tabs";
import { GlassSwitch } from "./liquid-glass/glass-switch";

export interface ComponentPreviewProps {
  name: string; slug: string; children: React.ReactNode; code: string; pkg?: string;
}

/** Preview stage: square grid fading from the centre, switchable to an
 *  image backdrop. Backdrop switcher is the reference library's GlassTabs. */
export function ComponentPreview({ name, slug, children, code, pkg = "glacia" }: ComponentPreviewProps) {
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [backdrop, setBackdrop] = useState<"grid" | "image">("grid");
  return (
    <div>
      <div className="rd-preview">
        <div className="rd-preview-bar" role="tablist" aria-label="Preview mode">
          {(["preview", "code"] as const).map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} data-active={tab === t} className="rd-code-tab" onClick={() => setTab(t)}>
              {t === "preview" ? "Preview" : "Code"}
            </button>
          ))}
          <span className="spacer" />
          {tab === "preview" && (
            <GlassSwitch
              label="Image"
              checked={backdrop === "image"}
              onChange={(on) => setBackdrop(on ? "image" : "grid")}
            />
          )}
          <span className="rd-code-file">{slug}.tsx</span>
        </div>
        {tab === "preview" ? (
          <div
            className={backdrop === "grid" ? "rd-stage rd-stage-grid" : "rd-stage rd-stage-image"}
            style={backdrop === "image" ? { backgroundImage: "url(/hero/tahoe-dark.jpg)" } : undefined}
            data-glacia-backdrop="true" data-glisse-backdrop="true"
            aria-label={`${name} preview`}
          >
            <div className="demo-surface">{children}</div>
          </div>
        ) : (
          <div style={{ background: "var(--code)" }}><CodeBlock code={code} filename={`${slug}.tsx`} /></div>
        )}
      </div>
      <h2 id="installation">Installation</h2>
      <InstallTabs pkg={pkg} />
    </div>
  );
}
