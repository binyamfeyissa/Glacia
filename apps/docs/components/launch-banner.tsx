"use client";
import { useEffect, useState } from "react";
import { useLanguage } from "./i18n";

// Launch scheduled on Product Hunt for Tue Dec 22, 2026, 00:01 Pacific
// (11:01 EAT). Until then the banner must not claim "We're live" or ask
// for upvotes; it links to the scheduled launch page only.
const PRODUCT_HUNT_URL = "https://www.producthunt.com/products/glacia";
const GITHUB_URL = "https://github.com/binyamfeyissa/glacia";
// New key so visitors who dismissed the old "launching soon" banner
// still see the dated announcement.
const DISMISS_KEY = "glacia-banner-dismissed-ph-dec22";

export function LaunchBanner() {
  const { t } = useLanguage();
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    setHidden(localStorage.getItem(DISMISS_KEY) === "1");
  }, []);
  if (hidden) return null;
  return (
    <div className="rd-banner" role="region" aria-label="Launch announcement">
      <span>
        {t("Launching Dec 22 on")} <span className="rd-banner-ph">Product Hunt</span>
        {t(", support us.")}
      </span>
      <a className="rd-banner-btn" href={PRODUCT_HUNT_URL} target="_blank" rel="noreferrer">
        {t("View launch")}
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
