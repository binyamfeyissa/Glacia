import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { existsSync } from "fs";
import path from "path";
import {
  TEMPLATES,
  shotLabelFor,
  stackLine,
  thumbnailPath,
  type TemplateItem,
} from "../../../data/templates";
import { pageMetadata } from "../../../lib/seo";
import { templateShotSrc } from "../../../lib/template-shots";
import {
  TemplateGallery,
  type TemplateGalleryImage,
} from "../../../components/template-gallery";

interface PageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return TEMPLATES.map((template) => ({ id: template.id }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const template = TEMPLATES.find((t) => t.id === id);
  if (!template) return {};
  return pageMetadata({
    title: `${template.name} — Glacia Templates`,
    description: template.description,
    path: `/templates/${template.id}`,
  });
}

/** Screenshots that exist in public/template-shots/<folder>/, numbered 1–5. */
function shotsFor(template: TemplateItem): TemplateGalleryImage[] {
  const folder = template.shotId ?? template.id;
  const dir = path.join(process.cwd(), "public", "template-shots", folder);
  const shots: TemplateGalleryImage[] = [];
  for (let n = 1; n <= 5; n++) {
    if (existsSync(path.join(dir, `${n}.jpg`))) {
      shots.push({
        src: templateShotSrc(template, n),
        alt: `${template.name} — ${shotLabelFor(template, n)}`,
        label: shotLabelFor(template, n),
        eager: n === 1,
      });
    }
  }
  if (shots.length === 0) {
    shots.push({
      src: templateShotSrc(template),
      alt: `${template.name} preview`,
      label: "Preview",
      eager: true,
    });
  }
  return shots;
}

function MonitorIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="1.5" y="2.5" width="13" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M5.5 14h5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function CheckCircleIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.3" />
      <path
        d="m5.3 8.3 1.8 1.8 3.6-4.2"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BoltIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M8.8 1 3 9h3.6l-.4 6L13 6.6H9.4L8.8 1Z" fill="currentColor" />
    </svg>
  );
}

export default async function TemplateDetailPage({ params }: PageProps) {
  const { id } = await params;
  const template = TEMPLATES.find((t) => t.id === id);
  if (!template) notFound();

  const shots = shotsFor(template);
  const featured = shots.slice(0, 1);
  const pages = shots.slice(1);
  const isFree = template.kind === "Free";
  const related = [
    ...TEMPLATES.filter(
      (t) => t.id !== template.id && t.platform === template.platform,
    ),
    ...TEMPLATES.filter(
      (t) => t.id !== template.id && t.platform !== template.platform,
    ),
  ].slice(0, 3);

  return (
    <div className="mkt-page mkt-detail">
      <nav className="mkt-breadcrumb" aria-label="Breadcrumb">
        <Link href="/templates">Templates</Link>
        <span className="mkt-breadcrumb-sep" aria-hidden="true">
          /
        </span>
        <span aria-current="page">{template.name}</span>
      </nav>

      <header className="mkt-detail-head">
        <div className="mkt-detail-intro">
          <p className="mkt-detail-stack">
            {stackLine(template)
              .split(" · ")
              .map((item, index) => (
                <span key={item}>
                  {index > 0 && (
                    <span className="mkt-stack-sep" aria-hidden="true" />
                  )}
                  {item}
                </span>
              ))}
          </p>
          <h1 className="mkt-detail-name">{template.name}</h1>
          <p className="mkt-detail-desc">{template.description}</p>
          <p className="mkt-detail-meta">
            <MonitorIcon />
            {template.platform} · {template.screens} ·{" "}
            {isFree ? "Free" : "Paid"}
          </p>
        </div>

        <aside className="mkt-buy" aria-label="Purchase">
          <p className="mkt-buy-price">
            {isFree ? (
              <span className="mkt-buy-now">Free</span>
            ) : (
              <>
                <s className="mkt-buy-was">$20</s>
                <span className="mkt-buy-now">${template.price}</span>
                <span className="mkt-buy-pill">one-time</span>
              </>
            )}
          </p>
          {isFree ? (
            <a
              className="mkt-buy-btn"
              href={`/downloads/${template.id}.zip`}
              download
            >
              Download free template
            </a>
          ) : (
            <a
              className="mkt-buy-btn"
              href={template.checkoutUrl}
              target="_blank"
              rel="noreferrer"
            >
              Buy template
            </a>
          )}
          <div className="mkt-buy-divider" role="presentation" />
          <ul className="mkt-buy-perks">
            <li>
              <CheckCircleIcon />
              Personal &amp; commercial use
            </li>
            <li>
              <BoltIcon />
              Instant download after checkout
            </li>
          </ul>
        </aside>
      </header>

      <TemplateGallery
        platform={template.platform}
        featured={featured}
        pages={pages}
      />

      <section className="mkt-section" aria-labelledby="mkt-included-title">
        <h2 id="mkt-included-title">What&apos;s included</h2>
        <ul className="mkt-included-list">
          {template.features.map((feature) => (
            <li key={feature}>
              <span className="mkt-marker" aria-hidden="true">
                —
              </span>
              {feature}
            </li>
          ))}
        </ul>
      </section>

      {related.length > 0 && (
        <section className="mkt-section" aria-labelledby="mkt-related-title">
          <h2 id="mkt-related-title">Related templates</h2>
          <ul className="mkt-related-grid">
            {related.map((t) => (
              <li key={t.id}>
                <Link href={`/templates/${t.id}`} className="mkt-related-card">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className={`mkt-related-shot${
                      t.platform === "Mobile" ? " mkt-card-preview-mobile" : ""
                    }`}
                    src={thumbnailPath(t)}
                    alt={`${t.name} preview`}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="mkt-related-name">{t.name}</span>
                  <span className="mkt-related-meta">
                    {t.platform} · {t.kind === "Free" ? "Free" : `$${t.price}`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
