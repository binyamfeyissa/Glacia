"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { TEMPLATES, thumbnailPath } from "../data/templates";
import { GlassTabs } from "./liquid-glass/glass-tabs";

export function TemplatesCatalog() {
  const [platform, setPlatform] = useState<"All" | "Web" | "Mobile">("All");
  const [price, setPrice] = useState<"All" | "Free" | "Paid">("All");
  const [query, setQuery] = useState("");
  const visible = useMemo(() => TEMPLATES.filter((t) =>
    (platform === "All" || t.platform === platform) &&
    (price === "All" || t.kind === price) &&
    (!query.trim() || `${t.name} ${t.tagline} ${t.description}`.toLowerCase().includes(query.trim().toLowerCase())),
  ), [platform, price, query]);

  return (
    <section aria-label="Template catalogue">
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center", padding: "0 0 28px" }}>
        <GlassTabs aria-label="Filter by platform" size="sm" value={platform} onValueChange={setPlatform}
          options={[{ value: "All", label: "All platforms" }, { value: "Web", label: "Web" }, { value: "Mobile", label: "Mobile" }]} />
        <GlassTabs aria-label="Filter by price" size="sm" value={price} onValueChange={setPrice}
          options={[{ value: "All", label: "Any price" }, { value: "Free", label: "Free" }, { value: "Paid", label: "Paid" }]} />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search templates" aria-label="Search templates"
          style={{ marginLeft: "auto", height: 36, padding: "0 14px", borderRadius: 999, border: "1px solid var(--border)", background: "transparent", color: "var(--foreground)", fontFamily: "inherit", fontSize: 14, minWidth: 200 }} />
        <span role="status" style={{ color: "var(--muted-foreground)", fontSize: 13 }}>{visible.length} templates</span>
      </div>
      {visible.length ? (
        <div className="rd-tpl-grid">
          {visible.map((t) => (
            <Link key={t.id} href={`/templates/${t.id}`} className="rd-tpl-cell">
              <div className="rd-tpl-shot">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumbnailPath(t)} alt={`${t.name} preview`} loading="lazy" decoding="async" />
              </div>
              <div className="rd-comp-name">{t.name}
                <span className="rd-price">{t.kind === "Free" ? <span className="rd-badge rd-badge-free">Free</span> : <><s>$20</s>${t.price}<span className="launch">Launch price</span></>}</span>
              </div>
              <div className="rd-comp-cat">{t.tagline || t.description}</div>
              <div className="rd-comp-cat">{t.platform} · {t.screens}</div>
            </Link>
          ))}
        </div>
      ) : <p style={{ color: "var(--muted-foreground)" }}>No templates match those filters.</p>}
    </section>
  );
}
