"use client";

import { useEffect, useState } from "react";
import { GLASS_DIAL_DEFAULTS, setGlassDials } from "glacia";
import { useLanguage } from "./i18n";
import { AdjustIcon, CloseIcon } from "./icons";

export function GlassDials() {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [panelPosition, setPanelPosition] = useState<{ top: number; right: number } | null>(null);
  const [bend, setBend] = useState(0.45);
  const [dispersion, setDispersion] = useState(0.40);
  const [frost, setFrost] = useState(1);
  const [rim, setRim] = useState(0.13);

  useEffect(() => {
    const root = document.documentElement;
    const style = getComputedStyle(root);
    const b = parseFloat(style.getPropertyValue("--gl-glass-bend"));
    const d = parseFloat(style.getPropertyValue("--gl-glass-dispersion"));
    const f = parseFloat(style.getPropertyValue("--gl-blur"));
    const r = parseFloat(style.getPropertyValue("--gl-rim-shine"));
    if (Number.isFinite(b)) setBend(b);
    if (Number.isFinite(d)) setDispersion(d);
    if (Number.isFinite(f)) setFrost(f);
    if (Number.isFinite(r)) setRim(r);
  }, []);

  const update = (
    nextBend: number,
    nextDispersion: number,
    nextFrost: number,
    nextRim: number,
  ) => {
    setGlassDials({ bend: nextBend, dispersion: nextDispersion, frost: nextFrost, rim: nextRim });
  };

  const handleBend = (v: number) => {
    setBend(v);
    update(v, dispersion, frost, rim);
  };

  const handleDispersion = (v: number) => {
    setDispersion(v);
    update(bend, v, frost, rim);
  };

  const handleFrost = (v: number) => {
    setFrost(v);
    update(bend, dispersion, v, rim);
  };

  const handleRim = (v: number) => {
    setRim(v);
    update(bend, dispersion, frost, v);
  };

  const resetDefaults = () => {
    setBend(GLASS_DIAL_DEFAULTS.bend);
    setDispersion(GLASS_DIAL_DEFAULTS.dispersion);
    setFrost(GLASS_DIAL_DEFAULTS.frost);
    setRim(GLASS_DIAL_DEFAULTS.rim);
    update(
      GLASS_DIAL_DEFAULTS.bend,
      GLASS_DIAL_DEFAULTS.dispersion,
      GLASS_DIAL_DEFAULTS.frost,
      GLASS_DIAL_DEFAULTS.rim,
    );
  };

  // The trigger lives in the site header now (it used to float bottom-right
  // and covered the bottom bar's "GitHub Star" on mobile). The header button
  // sends its viewport position with this event so the panel opens directly
  // below it, clamped inside the viewport on narrow screens.
  useEffect(() => {
    const positionPanel = (anchor?: { right: number; bottom: number }) => {
      const trigger = document.querySelector<HTMLElement>(".optics-trigger");
      const rect = anchor ?? trigger?.getBoundingClientRect();
      if (!rect) return;

      const zoom = Number.parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
      const panelWidth = Math.min(290, window.innerWidth - 24);
      const desiredRight = (window.innerWidth - rect.right) / zoom;
      const maxRight = Math.max(12, (window.innerWidth - 12) / zoom - panelWidth);
      setPanelPosition({
        top: (rect.bottom + 8) / zoom,
        right: Math.min(Math.max(12, desiredRight), maxRight),
      });
    };
    const openDials = (event: Event) => {
      positionPanel((event as CustomEvent<{ right: number; bottom: number }>).detail);
      setOpen(true);
    };
    const reposition = () => positionPanel();
    window.addEventListener("glacia:open-dials", openDials);
    window.addEventListener("resize", reposition);
    return () => {
      window.removeEventListener("glacia:open-dials", openDials);
      window.removeEventListener("resize", reposition);
    };
  }, []);

  if (!open) return null;

  return (
    <div className="glass-dials-widget" style={panelPosition ?? undefined}>
      <div className="gl-glass glass-dials-panel">
          <div className="glass-dials-head">
            <div className="glass-dials-title">
              <AdjustIcon width={14} height={14} />
              <span>{t("Adjust glass")}</span>
            </div>
            <div className="glass-dials-actions">
              <button
                type="button"
                className="glass-dials-reset"
                onClick={resetDefaults}
                title={t("Reset")}
              >
                {t("Reset")}
              </button>
              <button
                type="button"
                className="glass-dials-close"
                onClick={() => setOpen(false)}
                aria-label="Close Dials"
              >
                <CloseIcon width={14} height={14} />
              </button>
            </div>
          </div>

          <div className="glass-dials-body">
            {/* Bend Dial */}
            <div className="glass-dial-row">
              <div className="glass-dial-label">
                <span>{t("Bend")}</span>
                <span className="glass-dial-value">{bend.toFixed(2)}</span>
              </div>
              <input
                type="range"
                className="glass-dial-slider"
                min={0}
                max={1.5}
                step={0.05}
                value={bend}
                onChange={(e) => handleBend(parseFloat(e.target.value))}
                aria-label="Bend strength"
              />
            </div>

            {/* Dispersion Dial */}
            <div className="glass-dial-row">
              <div className="glass-dial-label">
                <span>{t("Dispersion")}</span>
                <span className="glass-dial-value">{dispersion.toFixed(2)}</span>
              </div>
              <input
                type="range"
                className="glass-dial-slider"
                min={0}
                max={1.5}
                step={0.05}
                value={dispersion}
                onChange={(e) => handleDispersion(parseFloat(e.target.value))}
                aria-label="Chromatic dispersion"
              />
            </div>

            {/* Frost Dial */}
            <div className="glass-dial-row">
              <div className="glass-dial-label">
                <span>{t("Frost")}</span>
                <span className="glass-dial-value">{frost}px</span>
              </div>
              <input
                type="range"
                className="glass-dial-slider"
                min={0}
                max={16}
                step={1}
                value={frost}
                onChange={(e) => handleFrost(parseFloat(e.target.value))}
                aria-label="Frost blur radius"
              />
            </div>

            {/* Rim Dial */}
            <div className="glass-dial-row">
              <div className="glass-dial-label">
                <span>{t("Rim")}</span>
                <span className="glass-dial-value">{rim.toFixed(2)}</span>
              </div>
              <input
                type="range"
                className="glass-dial-slider"
                min={0}
                max={1}
                step={0.01}
                value={rim}
                onChange={(e) => handleRim(parseFloat(e.target.value))}
                aria-label="Rim shine intensity"
              />
            </div>
          </div>

          <div className="glass-dials-foot">
            <span>{t("Updates all 106 components live")}</span>
          </div>
      </div>
    </div>
  );
}
