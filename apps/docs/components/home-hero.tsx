"use client";
import Link from "next/link";
import { HeroWaves } from "./gradient-waves";
import { GlassCard } from "./liquid-glass/glass-card";
import { GlassButton } from "./liquid-glass/glass-button";
import { InstallTabs } from "./install-tabs";
import { T } from "./i18n";
import { ArrowRightIcon, GithubIcon } from "./icons";

/** Hero: the existing blob/waves background, with the reference library's
 *  glass Card and Button on top (user ruling 2026-12-15). */
export function HomeHero({ count }: { count: number }) {
  return (
    <section className="rd-hero">
      <div className="rd-hero-blob" aria-hidden="true"><HeroWaves /></div>
      <span className="rd-hero-veil" aria-hidden="true" />
      <div className="rd-hero-in">
        <h1 className="rd-h-display"><T source="Liquid Glass for web, Android, iOS, and beyond." /></h1>
        <p className="rd-hero-sub">Open source liquid glass components for all browsers and devices.</p>
        <GlassCard material="clear" live blur={0} tint={0.05} className="rd-hero-card">
          <div className="rd-hero-card-in">
            <h2>{count} web components. 47 mobile.</h2>
            <p>Real refraction on the web, real native glass on iOS 26, our own glass engine everywhere else. One API, MIT licensed.</p>
          </div>
        </GlassCard>
        <div className="rd-hero-actions">
          <GlassButton asChild size="lg">
            <Link href="/platform/web/components">Explore components <ArrowRightIcon width={16} height={16} /></Link>
          </GlassButton>
          <GlassButton asChild size="lg">
            <a href="https://github.com/binyamfeyissa/glacia" target="_blank" rel="noreferrer"><GithubIcon width={16} height={16} /> Star on GitHub</a>
          </GlassButton>
        </div>
        <div className="rd-hero-install" id="install"><InstallTabs /></div>
      </div>
    </section>
  );
}
