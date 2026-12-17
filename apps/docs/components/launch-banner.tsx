"use client";
import { useEffect, useState } from "react";
import { useLanguage } from "./i18n";

// Product Hunt launch page. Wording per Binyam 2026-12-17: simply
// "Upvote us on Product Hunt".
const PRODUCT_HUNT_URL = "https://www.producthunt.com/products/glacia";
const GITHUB_URL = "https://github.com/binyamfeyissa/glacia";
// New key so visitors who dismissed the old "launching soon" banner
// still see the dated announcement.
const DISMISS_KEY = "glacia-banner-dismissed-ph-upvote";

export function LaunchBanner() {
  const { t } = useLanguage();
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    setHidden(localStorage.getItem(DISMISS_KEY) === "1");
  }, []);
  if (hidden) return null;
  return (
    <div className="rd-banner" role="region" aria-label="Launch announcement">
      <span>{t("Upvote us on Product Hunt")}</span>
      <a className="rd-banner-btn" href={PRODUCT_HUNT_URL} target="_blank" rel="noreferrer">
        ▲ {t("Upvote")}
      </a>
      <a className="rd-banner-btn" href={GITHUB_URL} target="_blank" rel="noreferrer">
        ★ {t("Star on GitHub")}
      </a>
      <button
        className="rd-banner-x"
        aria-label={t("Dismiss banner")}
        onClick={() => { localStorage.setItem(DISMISS_KEY, "1"); setHidden(true); }}
      >
        ×
      </button>
    </div>
  );
}
