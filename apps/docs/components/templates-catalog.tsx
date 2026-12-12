"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { TEMPLATES, type TemplateItem } from "../data/templates";
import { templateShotSrc } from "../lib/template-shots";

type PlatformFilter = "All" | "Web" | "Mobile";
type PriceFilter = "All" | "Free" | "Paid";

const PLATFORM_FILTERS: PlatformFilter[] = ["All", "Web", "Mobile"];
const PRICE_FILTERS: PriceFilter[] = ["All", "Free", "Paid"];

function matchesQuery(template: TemplateItem, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return `${template.name} ${template.tagline} ${template.description}`
    .toLowerCase()
    .includes(q);
}

export function TemplatesCatalog() {
  const [platform, setPlatform] = useState<PlatformFilter>("All");
  const [price, setPrice] = useState<PriceFilter>("All");
  const [query, setQuery] = useState("");

  const visible = useMemo(
    () =>
      TEMPLATES.filter(
        (t) =>
          (platform === "All" || t.platform === platform) &&
          (price === "All" || t.kind === price) &&
          matchesQuery(t, query),
      ),
    [platform, price, query],
  );

  const filtered =
    platform !== "All" || price !== "All" || query.trim() !== "";

  const reset = () => {
    setPlatform("All");
    setPrice("All");
    setQuery("");
  };

  return (
    <section className="mkt-catalog" aria-label="Template catalogue">
      <div className="mkt-toolbar" role="search">
        <label className="mkt-search">
          <span className="mkt-search-label">Search</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name or keyword"
            aria-label="Search templates"
          />
        </label>
        <div className="mkt-filter-groups">
          <div className="mkt-segment" role="group" aria-label="Filter by platform">
            {PLATFORM_FILTERS.map((value) => (
              <button
                key={value}
                type="button"
                className="mkt-segment-btn"
                aria-pressed={platform === value}
                onClick={() => setPlatform(value)}
              >
                {value === "All" ? "All platforms" : value}
              </button>
            ))}
          </div>
          <div className="mkt-segment" role="group" aria-label="Filter by price">
            {PRICE_FILTERS.map((value) => (
              <button
                key={value}
                type="button"
                className="mkt-segment-btn"
                aria-pressed={price === value}
                onClick={() => setPrice(value)}
              >
                {value === "All" ? "Any price" : value}
              </button>
            ))}
          </div>
          {filtered && (
            <button type="button" className="mkt-reset" onClick={reset}>
              Reset
            </button>
          )}
        </div>
        <p className="mkt-count" role="status">
          {visible.length} {visible.length === 1 ? "template" : "templates"}
        </p>
      </div>

      {visible.length > 0 ? (
        <ul className="mkt-grid">
          {visible.map((template) => (
            <li key={template.id} className="mkt-card">
              <Link
                href={`/templates/${template.id}`}
                className="mkt-card-preview-link"
                tabIndex={-1}
                aria-hidden="true"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className={`mkt-card-preview${
                    template.platform === "Mobile"
                      ? " mkt-card-preview-mobile"
                      : ""
                  }`}
                  src={templateShotSrc(template)}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              </Link>
              <div className="mkt-card-body">
                <div className="mkt-card-titles">
                  <h2 className="mkt-card-name">
                    <Link href={`/templates/${template.id}`}>
                      {template.name}
                    </Link>
                  </h2>
                  <p className="mkt-card-price">
                    {template.kind === "Free" ? (
                      <span className="mkt-price-free">Free</span>
                    ) : (
                      `$${template.price}`
                    )}
                  </p>
                </div>
                <p className="mkt-card-desc">
                  {template.tagline || template.description}
                </p>
                <p className="mkt-card-meta">
                  <span>
                    {template.platform} · {template.screens}
                  </span>
                  <span className="mkt-card-view">Details →</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mkt-empty">
          <p>No templates match those filters.</p>
          <button type="button" className="mkt-reset" onClick={reset}>
            Clear search and filters
          </button>
        </div>
      )}
    </section>
  );
}
