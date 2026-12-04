import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { existsSync, readdirSync } from "fs";
import path from "path";
import {
  TEMPLATES,
  getTemplate,
  shotLabelFor,
  shotPath,
  stackLine,
  type TemplateItem,
} from "../../../data/templates";
import { pageMetadata } from "../../../lib/seo";
import { CheckIcon, ShieldIcon } from "../../../components/icons";

export function generateStaticParams() {
  return TEMPLATES.map((t) => ({ id: t.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const t = getTemplate(id);
  if (!t) return {};
  return pageMetadata({
    title: `${t.name} — ${t.tagline}`,
    description: t.description,
    path: `/templates/${t.id}`,
    keywords: ["glacia template", t.platform === "Web" ? "next.js template" : "react native template", t.tagline],
  });
}

/** Screenshots that actually exist for this template (checked at build time). */
function existingShots(t: TemplateItem): number[] {
  const out: number[] = [];
  for (const n of [1, 2, 3, 4, 5]) {
    const p = path.join(process.cwd(), "public", "template-shots", t.shotId ?? t.id, `${n}.jpg`);
    if (existsSync(p)) out.push(n);
  }
  return out;
}

/** Every-page screenshots for web templates (checked at build time). */
function existingPages(t: TemplateItem): string[] {
  if (t.platform !== "Web") return [];
  const dir = path.join(process.cwd(), "public", "template-shots", t.shotId ?? t.id, "pages");
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith(".jpg"))
    .sort((a, b) => (a === "home.jpg" ? -1 : b === "home.jpg" ? 1 : a.localeCompare(b)));
}

/** "my-learning.jpg" -> "My learning". */
function pageLabel(file: string): string {
  const name = file.replace(/\.jpg$/, "").replace(/-/g, " ");
  return name.charAt(0).toUpperCase() + name.slice(1);
}

const INCLUDED = [
  "Full source code (TypeScript) — the complete app, not a mockup",
  "Every screen shown in the screenshots, working end to end",
  "Built entirely from Glacia components",
  "README with setup and run instructions",
  "Use it in unlimited personal and commercial projects",
  "No redistribution or resale of the template itself",
];

export default async function TemplateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const t = getTemplate(id);
  if (!t) notFound();
  const shots = existingShots(t);
  const pages = existingPages(t);

  return (
    <div className="templates-page template-detail-page">
      <div className="template-detail-inner">
        <a className="template-back" href="/templates">
          ← All templates
        </a>

        <header className="template-detail-head">
          <div className="template-detail-titles">
            <h1 className="templates-title">{t.name}</h1>
            <p className="template-detail-tagline">{t.tagline}</p>
            <p className="templates-subtitle">{t.description}</p>
            <div className="pages-chips">
              <span className="page-chip">{t.platform}</span>
              <span className="page-chip">{t.screens}</span>
              <span className="page-chip">{stackLine(t)}</span>
            </div>
          </div>
          <aside className="template-buy-card">
            <div className="template-buy-price">
              {t.kind === "Free" ? "Free" : `$${t.price}`}
            </div>
            {t.checkoutUrl ? (
              <a className="btn btn-primary template-buy-btn" href={t.checkoutUrl} target="_blank" rel="noreferrer">
                {`Buy now — $${t.price}`}
              </a>
            ) : null}
            <p className="template-buy-note">
              {t.kind === "Free"
                ? "Free download when the store opens at launch. An email address is all it takes."
                : "Secure checkout via Dodo Payments. Delivered by email right after checkout — order confirmation plus a download link."}
            </p>
            <ul className="template-buy-points">
              <li>
                <ShieldIcon width={16} height={16} /> 14-day money-back guarantee
              </li>
              <li>
                <CheckIcon width={16} height={16} /> Unlimited projects license
              </li>
              <li>
                <CheckIcon width={16} height={16} /> Yours to keep — no subscription
              </li>
            </ul>
          </aside>
        </header>

        {shots.length > 0 && (
          <section className={`template-shots template-shots-${t.platform.toLowerCase()}`}>
            {shots.map((n) => (
              <figure
                key={n}
                style={
                  t.platform === "Mobile"
                    ? { margin: 0, flex: "1 1 220px", maxWidth: 300 }
                    : { margin: 0 }
                }
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={shotPath(t, n)}
                  alt={`${t.name} screenshot ${n} (${shotLabelFor(t, n)})`}
                  loading={n === 1 ? "eager" : "lazy"}
                  decoding="async"
                  fetchPriority={n === 1 ? "high" : undefined}
                  style={{ maxWidth: "100%" }}
                />
                <figcaption style={{ fontSize: "12.5px", color: "var(--text-3)", marginTop: 6 }}>
                  {shotLabelFor(t, n)}
                </figcaption>
              </figure>
            ))}
          </section>
        )}
        {t.platform === "Mobile" && (
          <p className="template-shots-note">
            Screenshots filmed on a real phone — the same screens with the full
            Liquid Glass engine.
          </p>
        )}

        {pages.length > 0 && (
          <section className="template-all-pages">
            <h2>
              All pages <span className="template-all-pages-count">({pages.length})</span>
            </h2>
            <p className="template-all-pages-note">
              Every page of the template, captured in the browser.
            </p>
            <div
              className="template-all-pages-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                gap: 24,
                marginTop: 16,
              }}
            >
              {pages.map((f) => (
                <figure key={f} style={{ margin: 0 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/template-shots/${t.shotId ?? t.id}/pages/${f}`}
                    alt={`${t.name} — ${pageLabel(f)} page`}
                    loading="lazy"
                    decoding="async"
                    style={{ maxWidth: "100%", display: "block" }}
                  />
                  <figcaption style={{ fontSize: "12.5px", color: "var(--text-3)", marginTop: 6 }}>
                    {pageLabel(f)}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        <section className="template-detail-cols">
          <div>
            <h2>What&apos;s inside</h2>
            <ul className="template-detail-features">
              {t.features.map((f) => (
                <li key={f}>
                  <span className="feature-check">
                    <CheckIcon width={15} height={15} />
                  </span>
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>What you get</h2>
            <ul className="template-detail-features">
              {INCLUDED.map((f) => (
                <li key={f}>
                  <span className="feature-check">
                    <CheckIcon width={15} height={15} />
                  </span>
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
