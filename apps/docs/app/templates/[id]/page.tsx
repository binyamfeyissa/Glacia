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
import { T } from "../../../components/i18n";
import { TemplateGallery } from "../../../components/template-gallery";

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
  "Full TypeScript source code for the complete app",
  "Every screen shown in the screenshots",
  "Built from Glacia components",
  "README with setup and run instructions",
  "Licence for unlimited personal and commercial projects; do not redistribute or resell the template itself",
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
            <p className="template-detail-meta">
              {t.platform} · {t.screens} · {stackLine(t)}
            </p>
          </div>
          <aside className="template-buy-card">
            <div className="template-buy-price">
              {t.kind === "Free" ? (
                "Free"
              ) : (
                <>
                  <s className="template-buy-was">$20</s>
                  <span>{`$${t.price}`}</span>
                  <span className="template-buy-launch">
                    <T source="Launch price" />
                  </span>
                </>
              )}
            </div>
            {t.kind === "Free" ? (
              <a className="btn btn-primary template-buy-btn" href={`/downloads/${t.id}.zip`} download>
                <T source="Download free template" />
              </a>
            ) : t.checkoutUrl ? (
              <a className="btn btn-primary template-buy-btn" href={t.checkoutUrl} target="_blank" rel="noreferrer">
                <T source="Buy template" />
              </a>
            ) : null}
            <p className="template-buy-note">
              {t.kind === "Free" ? (
                <T source="Free download — the full source code, yours to keep." />
              ) : (
                <T source="Secure checkout via Dodo Payments. Delivered by email right after checkout — order confirmation plus a download link." />
              )}
            </p>
          </aside>
        </header>

        <section className="template-detail-cols">
          <div>
            <h2>What&apos;s inside</h2>
            <ul className="template-detail-features">
              {t.features.map((f) => (
                <li key={f}>
                  <span className="feature-marker" aria-hidden="true">—</span>
                  {f}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Delivery and licence</h2>
            <ul className="template-detail-features">
              {INCLUDED.map((f) => (
                <li key={f}>
                  <span className="feature-marker" aria-hidden="true">—</span>
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <TemplateGallery
          platform={t.platform}
          featured={shots.map((n) => ({
            src: shotPath(t, n),
            alt: `${t.name} screenshot ${n} (${shotLabelFor(t, n)})`,
            label: shotLabelFor(t, n),
            eager: n === 1,
          }))}
          pages={pages.map((f) => ({
            src: `/template-shots/${t.shotId ?? t.id}/pages/${f}`,
            alt: `${t.name} — ${pageLabel(f)} page`,
            label: pageLabel(f),
          }))}
        />

      </div>
    </div>
  );
}
