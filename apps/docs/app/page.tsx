import Link from "next/link";
import { COMPONENTS_DATA } from "../data/components-data";
import { ComponentThumb } from "../components/component-thumb";
import { InstallCommand } from "../components/install-command";
import { HeroWaves } from "../components/gradient-waves";
import { StackMarquee } from "../components/stack-marquee";
import { AliveOrbit } from "../components/alive-orbit";
import { WholeSites } from "../components/whole-sites";
import { LovedByDevelopers } from "../components/loved-by-developers";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CodeIcon,
  LayersIcon,
  PhoneIcon,
  ShieldIcon,
} from "../components/icons";

const FEATURED = [
  "button",
  "segmented-control",
  "switch",
  "slider",
  "search-field",
  "tabs",
  "progress",
  "badge",
  "avatar",
];

const CATEGORY_ORDER = [
  "Buttons & Actions",
  "Text & Forms",
  "Showing Things",
  "Navigation & Layout",
  "Popups & Menus",
  "Chat & AI",
] as const;

const FEATURES = [
  {
    icon: LayersIcon,
    title: "Real optics",
    body: "A two-layer engine: universal frosted glass, plus SVG displacement that actually bends the backdrop on Chromium.",
  },
  {
    icon: CodeIcon,
    title: "One API",
    body: "The same props and tokens on web and native. Learn a component once and use it across every surface.",
  },
  {
    icon: PhoneIcon,
    title: "Native where it counts",
    body: "On iOS 26 the material becomes Apple's real UIGlassEffect. Older devices fall back without layout shifts.",
  },
  {
    icon: ShieldIcon,
    title: "Accessible defaults",
    body: "WAI-ARIA patterns, visible focus rings, reduced-motion support, and honest contrast on glass.",
  },
] as const;

export default function HomePage() {
  const featured = FEATURED.map((slug) => COMPONENTS_DATA.find((c) => c.slug === slug)).filter(
    (component): component is (typeof COMPONENTS_DATA)[number] => Boolean(component),
  );

  return (
    <div>
      {/* Hero */}
      <section className="hero hero-waves">
        <div className="hero-backdrop" aria-hidden="true">
          {/* React Bits GradientWaves (Dusk preset, theme-aware): the hero's
              whole surface is the animated waves — no photo, no glass text. */}
          <HeroWaves />
          <span className="hero-backdrop-veil" />
        </div>

        <div className="hero-inner">


          <h1 className="hero-title">
            Liquid glass,
            <br />
            engineered.
          </h1>

          <p className="hero-sub">
            A React and React Native component library built on the real optics of Apple&apos;s
            Liquid Glass. Refraction, specular rim light, and depth — not a blur filter.
          </p>

          <div className="hero-actions">
            <Link href="/components/button" className="btn btn-primary">
              Explore {COMPONENTS_DATA.length} components
              <ArrowRightIcon className="arrow" />
            </Link>
            <a href="#components" className="btn btn-glass">
              See the components
            </a>
            <a
              href="https://github.com/binyamfeyissa/Glacia"
              target="_blank"
              rel="noreferrer"
              className="btn btn-quiet"
            >
              GitHub
              <ArrowUpRightIcon />
            </a>
          </div>

          <div className="hero-install" id="install">
            <InstallCommand />
            <p className="hero-note">
              <span>Web · Design tokens</span>
              <a className="hero-note-link" href="#packages">
                Building for React Native or Expo?
                <span aria-hidden="true">→</span>
              </a>
            </p>
          </div>
        </div>
      </section>

      {/* Ecosystem & Platforms */}
      <section className="section section-spaced ecosystem-section" id="ecosystem" aria-labelledby="ecosystem-heading">
        <div className="section-head">
          <div className="section-head-copy">
            <h2 className="section-title">Built for the platforms and tools you trust.</h2>
            <p className="section-desc">
              Native liquid glass on Apple platforms. Hardware-accelerated displacement on Chromium. Seamless integration across React, React Native, Next.js, and modern toolchains.
            </p>
          </div>
        </div>

        <div className="ecosystem-card">
          <StackMarquee />
        </div>
      </section>

      {/* Features */}
      <section className="section section-spaced">
        <div className="feature-grid">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div className="feature-card" key={feature.title}>
                <span className="feature-icon">
                  <Icon width={16} height={16} />
                </span>
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Component gallery */}
      <section className="section section-spaced" id="components">
        <div className="section-head">
          <div className="section-head-copy">

            <h2 className="section-title">
              {COMPONENTS_DATA.length} primitives. One language.
            </h2>
            <p className="section-desc">
              Controls, forms, navigation, overlays, data, and AI — each one measured against Apple&apos;s
              Human Interface Guidelines and verified for keyboard and screen-reader use.
            </p>
          </div>
          <Link href="/components/button" className="section-link">
            Browse the catalog
            <ArrowRightIcon />
          </Link>
        </div>

        <div className="component-grid">
          {featured.map((component) => (
            <Link
              key={component.slug}
              href={`/components/${component.slug}`}
              className="component-card"
            >
              <div
                className="component-card-stage surface-tahoe"
                data-glacia-backdrop="true"
                data-glisse-backdrop="true"
              >
                <div className="demo-surface">
                  <ComponentThumb slug={component.slug} />
                </div>
              </div>
              <div className="component-card-foot">
                <span>
                  <span className="component-card-name">{component.name}</span>
                  <span className="component-card-cat">{component.category}</span>
                </span>
                <ArrowUpRightIcon width={15} height={15} className="component-card-arrow" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Every primitive, alive — the components, looping their signature moves. */}
      <AliveOrbit />

      {/* Full catalog */}
      <section className="section section-spaced">
        <div className="section-head">
          <div className="section-head-copy">
            <p className="eyebrow">Full catalog</p>
            <h2 className="section-title">
              All {COMPONENTS_DATA.length} components.
            </h2>
          </div>
        </div>

        <div className="catalog-rows">
          {CATEGORY_ORDER.map((category) => {
            const items = COMPONENTS_DATA.filter((component) => component.category === category);
            return (
              <div className="catalog-row" key={category}>
                <div className="catalog-row-head">
                  <h3>{category}</h3>
                  <span className="catalog-group-count">{String(items.length).padStart(2, "0")}</span>
                </div>
                <div className="catalog-chips">
                  {items.map((component) => (
                    <Link
                      key={component.slug}
                      href={`/components/${component.slug}`}
                      className="catalog-chip"
                    >
                      {component.name}
                      {component.nativeStatus === "Yes" && (
                        <span className="catalog-native-dot" title="React Native support" />
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <WholeSites />

      <LovedByDevelopers />

      {/* CTA — "Build something people remember." (reactbits.dev) */}
      <section className="section section-spaced" id="packages">
        <div className="cta-remember">
          <div className="cta-remember-waves" aria-hidden="true">
            <HeroWaves tilt={58} />
          </div>
          <div className="cta-remember-content">
            <h2>Build something people remember.</h2>
            <p>
              Start with the free library. When you need the full apps, templates and tools to
              ship it, the Glacia store is ready.
            </p>
            <div className="cta-remember-actions">
              <Link href="/templates" className="cta-remember-btn cta-remember-btn-primary">
                Browse templates
                <ArrowRightIcon />
              </Link>
              <Link
                href="/components/button"
                className="cta-remember-btn cta-remember-btn-ghost"
              >
                Explore components
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
