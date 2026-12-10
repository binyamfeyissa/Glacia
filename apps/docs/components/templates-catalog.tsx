"use client";

import { useMemo, useState } from "react";
import { ExpoMark, NextjsMark, ReactMark, ReactNativeMark } from "./brand-marks";
import { TEMPLATES, thumbnailPath } from "../data/templates";
import { useLanguage } from "./i18n";

type PlatformFilter = "All" | "Web" | "Mobile";
type KindFilter = "All" | "Free" | "Paid";

function StackMarks({ platform }: { platform: "Web" | "Mobile" }) {
  const marks =
    platform === "Web"
      ? [
          { label: "Next.js", Mark: NextjsMark },
          { label: "React", Mark: ReactMark },
        ]
      : [
          { label: "React Native", Mark: ReactNativeMark },
          { label: "Expo", Mark: ExpoMark },
        ];
  return (
    <div className="tpl-stack" aria-label={marks.map((mark) => mark.label).join(" and ")}>
      {marks.map(({ label, Mark }) => (
        <span key={label} className="tpl-stack-mark" title={label} aria-hidden="true">
          <Mark size={18} />
        </span>
      ))}
    </div>
  );
}

export function TemplatesCatalog() {
  const { t } = useLanguage();
  const [platform, setPlatform] = useState<PlatformFilter>("All");
  const [kind, setKind] = useState<KindFilter>("All");
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return TEMPLATES.filter((template) => {
      if (platform !== "All" && template.platform !== platform) return false;
      if (kind !== "All" && template.kind !== kind) return false;
      if (!needle) return true;
      return `${template.name} ${template.tagline} ${template.description}`
        .toLowerCase()
        .includes(needle);
    });
  }, [kind, platform, query]);

  const filterButton = <T extends string>(
    value: T,
    current: T,
    setValue: (value: T) => void,
  ) => (
    <button
      key={value}
      type="button"
      className="tpl-filter"
      aria-pressed={current === value}
      onClick={() => setValue(value)}
    >
      {t(value)}
    </button>
  );

  return (
    <>
      <div className="tpl-controls" aria-label={t("Filter templates")}>
        <label className="tpl-search">
          <span>{t("Search templates")}</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("Search by name or use")}
          />
        </label>
        <div className="tpl-filter-row" aria-label={t("Platform")}>
          {(["All", "Web", "Mobile"] as const).map((value) =>
            filterButton(value, platform, setPlatform),
          )}
        </div>
        <div className="tpl-filter-row" aria-label={t("Price")}>
          {(["All", "Free", "Paid"] as const).map((value) =>
            filterButton(value, kind, setKind),
          )}
        </div>
        <p className="tpl-result-count" role="status">
          {t("{count} templates shown", { count: visible.length })}
        </p>
      </div>

      <section className="tpl-list" aria-label={t("Template catalogue")}>
        {visible.map((template) => {
          const isPaid = template.kind === "Paid";
          const price = isPaid ? `$${template.price}` : t("Free");
          const primaryHref = isPaid
            ? (template.checkoutUrl ?? `/templates/${template.id}`)
            : `/templates/${template.id}`;
          return (
            <article key={template.id} className="tpl-entry">
              <div className="tpl-entry-text">
                <h2 className="tpl-name">{template.name}</h2>
                <p className="tpl-desc">{template.description}</p>
                <p className="tpl-meta">
                  {t(template.platform)} · {template.screens} · {price}
                </p>
                <div className="tpl-actions">
                  {isPaid ? (
                    <a className="btn btn-primary" href={primaryHref} target="_blank" rel="noreferrer">
                      {t("Buy template")}
                    </a>
                  ) : (
                    <a className="btn btn-primary" href={primaryHref}>
                      {t("Get it free")}
                    </a>
                  )}
                  <a className="btn btn-glass" href={`/templates/${template.id}`}>
                    {t("View template")}
                  </a>
                </div>
                <StackMarks platform={template.platform} />
              </div>
              <a
                className="tpl-media"
                href={`/templates/${template.id}`}
                aria-label={`${t("View template")} ${template.name}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="tpl-thumb"
                  src={thumbnailPath(template)}
                  alt={`${template.name} preview`}
                  loading="lazy"
                  decoding="async"
                />
              </a>
            </article>
          );
        })}
        {visible.length === 0 && (
          <p className="tpl-empty">{t("No templates match those filters.")}</p>
        )}
      </section>
    </>
  );
}
