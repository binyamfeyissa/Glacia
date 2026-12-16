"use client";
import { useEffect, useState } from "react";

// Flip to the real listing URL once Glacia is submitted and live on
// Product Hunt; until then the banner must not claim "We're live".
const PRODUCT_HUNT_URL: string | null = null;
const GITHUB_URL = "https://github.com/binyamfeyissa/glacia";

export function LaunchBanner() {
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    setHidden(localStorage.getItem("glacia-banner-dismissed") === "1");
  }, []);
  if (hidden) return null;
  return (
    <div className="rd-banner" role="region" aria-label="Launch announcement">
      <span>
        {PRODUCT_HUNT_URL ? (
          <>We&apos;re live on <span className="rd-banner-ph">Product Hunt</span>, support us.</>
        ) : (
          <>Launching soon on <span className="rd-banner-ph">Product Hunt</span>, support us.</>
        )}
      </span>
      {PRODUCT_HUNT_URL && (
        <a className="rd-banner-btn" href={PRODUCT_HUNT_URL} target="_blank" rel="noreferrer">▲ Upvote</a>
      )}
      <a className="rd-banner-btn" href={GITHUB_URL} target="_blank" rel="noreferrer">★ Star on GitHub</a>
      <button
        className="rd-banner-x"
        aria-label="Dismiss banner"
        onClick={() => { localStorage.setItem("glacia-banner-dismissed", "1"); setHidden(true); }}
      >
        ×
      </button>
    </div>
  );
}
