"use client";
import { useEffect, useState } from "react";
import { CodeBlock } from "./code-block";
import { InstallTabs } from "./install-tabs";
import { GlassSwitch } from "./liquid-glass/glass-switch";

export interface ComponentPreviewProps {
  name: string; slug: string; children: React.ReactNode; code: string; pkg?: string; fileName?: string; showInstallation?: boolean;
}

/** Preview stage: square grid fading from the centre, switchable to an
 *  image backdrop. Backdrop switcher is a switch, centred in the preview bar. */
export function ComponentPreview({ name, slug, children, code, pkg = "glacia", fileName, showInstallation = true }: ComponentPreviewProps) {
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [backdrop, setBackdrop] = useState<"grid" | "image">("grid");
  // The glass pictures what lies behind it; when the backdrop changes the
  // picture is stale until the engine is told to repaint.
  useEffect(() => {
    const frame = requestAnimationFrame(() => window.dispatchEvent(new Event("glacia:glass-update")));
    return () => cancelAnimationFrame(frame);
  }, [backdrop, tab]);
  return (
    <div>
      <div className="rd-preview">
        <div className="rd-preview-bar">
          <div className="rd-preview-tabs" role="tablist" aria-label="Preview mode">
            {(["preview", "code"] as const).map((t) => (
              <button key={t} type="button" role="tab" aria-selected={tab === t} data-active={tab === t} className="rd-code-tab" onClick={() => setTab(t)}>
                {t === "preview" ? "Preview" : "Code"}
              </button>
            ))}
          </div>
          <div className="rd-preview-center">
            {tab === "preview" && pkg !== "glacia-native" && (
              <GlassSwitch
                label="Image"
                checked={backdrop === "image"}
                onChange={(on) => setBackdrop(on ? "image" : "grid")}
              />
            )}
          </div>
          <span className="rd-code-file">{fileName ?? `${slug}.tsx`}</span>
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
          <div style={{ background: "var(--code)" }}><CodeBlock code={code} filename={fileName ?? `${slug}.tsx`} /></div>
        )}
      </div>
      {showInstallation && (<>
        <h2 id="installation">Installation</h2>
        <InstallTabs pkg={pkg} />
      </>)}
    </div>
  );
}
