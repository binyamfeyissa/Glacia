"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { TEMPLATES, thumbnailPath, type TemplateItem } from "../data/templates";
import { ArrowRightIcon } from "./icons";

/**
 * "Whole sites, made from the same pieces." — modelled on nexus-ui.com's
 * section of the same name (same copy shape, same two-row scroll animation).
 *
 * Two horizontal rows of template cards, masked at the left/right edges,
 * sliding in OPPOSITE directions as the section travels through the
 * viewport: row 1 goes 0 → −520px, row 2 goes −620 → −100px. Scroll-linked
 * translation only — cards stay flat, same size. Under reduced motion both
 * rows are static (row 1 at 0, row 2 at −260px).
 */

const ROW_1_SHIFT = -520;
const ROW_2_FROM = -620;
const ROW_2_TO = -100;
const ROW_2_REST = -260;

function useSectionProgress(ref: React.RefObject<HTMLElement | null>): number {
  const [p, setP] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight;
        // 0 when the section top hits the viewport bottom, 1 when its bottom
        // hits the viewport top (Framer Motion offset ["start end","end start"]).
        const raw = (vh - rect.top) / (vh + rect.height);
        setP(Math.min(1, Math.max(0, raw)));
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [ref]);
  return p;
}

function TemplateRowCard({ template }: { template: TemplateItem }) {
  return (
    <Link href={`/templates/${template.id}`} className="whole-card">
      <span className="whole-card-media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="whole-card-img"
          src={thumbnailPath(template)}
          alt={`${template.name} preview`}
          loading="lazy"
          decoding="async"
        />
        {/* Name overlaid on the image itself, over a soft colour scrim so it
            stays readable over any screenshot, in either theme. */}
        <span className="whole-card-overlay">
          <span className="whole-card-name">{template.name}</span>
          <span className="whole-card-meta">
            <span className="whole-card-cat">{template.platform}</span>
            <span className="whole-card-price">
              {template.price === 0 ? "Free" : `$${template.price}`}
            </span>
          </span>
        </span>
      </span>
    </Link>
  );
}

export function WholeSites() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  const p = useSectionProgress(sectionRef);

  // Row 1 skips the three free templates (auth-kit, pricing-billing,
  // landing-kit) and starts from Glacia Admin Core.
  const FREE_WEB_IDS = ["auth-kit", "pricing-billing", "landing-kit"];
  const web = TEMPLATES.filter(
    (t) => t.platform === "Web" && !FREE_WEB_IDS.includes(t.id),
  ).slice(0, 7);
  const mobile = TEMPLATES.filter((t) => t.platform === "Mobile").slice(0, 7);

  const row1X = reduced ? 0 : ROW_1_SHIFT * p;
  const row2X = reduced ? ROW_2_REST : ROW_2_FROM + (ROW_2_TO - ROW_2_FROM) * p;

  return (
    <section
      ref={sectionRef}
      className="section section-spaced whole-sites"
      aria-labelledby="whole-sites-heading"
    >
      <div className="whole-head">
        <div className="whole-head-copy">
          <h2 className="section-title" id="whole-sites-heading">
            Whole sites, made from the same pieces.
          </h2>
          <p className="section-desc">
            {TEMPLATES.length} complete apps built with Glacia: three are free, and
            the other 44 cost $8 each.
          </p>
        </div>
        <Link href="/templates" className="btn btn-glass whole-cta">
          See all {TEMPLATES.length} templates
          <ArrowRightIcon />
        </Link>
      </div>

      <div className="whole-rows" aria-hidden="false">
        <div
          className="whole-row"
          style={{ transform: `translateX(${row1X.toFixed(1)}px)` }}
        >
          {web.map((template) => (
            <TemplateRowCard key={template.id} template={template} />
          ))}
        </div>
        <div
          className="whole-row"
          style={{ transform: `translateX(${row2X.toFixed(1)}px)` }}
        >
          {mobile.map((template) => (
            <TemplateRowCard key={template.id} template={template} />
          ))}
        </div>
      </div>
    </section>
  );
}
