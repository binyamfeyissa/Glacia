import Link from "next/link";
import { COMPONENTS_DATA } from "../data/components-data";
import { NATIVE_COMPONENTS } from "../data/platform-components";
import { TEMPLATES } from "../data/templates";
import { HomeHero } from "../components/home-hero";
import { InstallTabs } from "../components/install-tabs";
import { ComponentThumb } from "../components/component-thumb";
import { FRAMEWORKS, PLATFORMS, FrameworkMark } from "../components/frameworks";
import { AgentPhones } from "../components/agent-phones";

const FEATURED = ["button", "segmented-control", "switch", "slider", "search-field", "tabs", "progress", "badge", "avatar"];

// Launch boards. Status stays "Launching soon" and href points at the board
// itself until Glacia is actually listed; then swap href to the listing URL
// and status to "Live". Never claim featured/upvotes before that.
const LAUNCH_BOARDS = [
  { name: "Product Hunt", logo: "/launch-boards/product-hunt.png", href: "https://www.producthunt.com" },
  { name: "LaunchNest", logo: "/launch-boards/launchnest.svg", href: "https://launchnest.io" },
  { name: "StartupBase", logo: "/launch-boards/startupbase.svg", href: "https://startupbase.io" },
  { name: "CodeHype", logo: "/launch-boards/codehype.png", href: "https://www.codehype.ai" },
];

export default function HomePage() {
  const featured = FEATURED.map((s) => COMPONENTS_DATA.find((c) => c.slug === s)).filter(Boolean) as typeof COMPONENTS_DATA;
  const free = TEMPLATES.filter((t) => t.kind === "Free").length;
  return (
    <div className="frame">
      <HomeHero count={COMPONENTS_DATA.length} />

      <section className="rd-section" aria-label="How Glacia works">
        <div className="rd-center-head">
          <h2 className="rd-h-display">Built to stay out of your way. <span className="rd-grey">Native where the OS offers it, our own engine where it does not.</span></h2>
        </div>
        <div className="rd-fig-grid">
          <div className="rd-fig"><div className="rd-fig-big">{COMPONENTS_DATA.length}</div><div className="rd-fig-sub">web components</div><p>Buttons, forms, menus, dialogs, tables, chat and charts, all in glass, from one API.</p></div>
          <div className="rd-fig"><div className="rd-fig-big">{NATIVE_COMPONENTS.length}</div><div className="rd-fig-sub">mobile components</div><p>Real UIGlassEffect on iOS 26. Older iOS and Android render Glacia&apos;s own glass engine.</p></div>
          <div className="rd-fig"><div className="rd-fig-big">1</div><div className="rd-fig-sub">API everywhere</div><p>The same props and tokens on web and native. Learn a component once, use it on every surface.</p></div>
        </div>
      </section>

      <section aria-label="Platforms and browsers">
        <div className="rd-frameworks">
          {PLATFORMS.map((f) => (
            <div key={f.id} className="rd-framework">
              <FrameworkMark id={f.id} className="rd-framework-mark" />
              <div className="rd-framework-name">{f.name}</div>
              <div className="rd-framework-state">{f.state}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="rd-section" id="components">
        <div className="rd-names">
          <h2 className="rd-h-display">The components. <span className="rd-grey">Each one bends the page behind it, or it does not ship.</span></h2>
          <div className="rd-name-list">
            {COMPONENTS_DATA.slice(0, 28).map((c) => <Link key={c.slug} href={`/platform/web/components/${c.slug}`}>{c.name}</Link>)}
            <Link href="/platform/web/components" style={{ color: "var(--foreground)" }}>All components →</Link>
          </div>
        </div>
        <div className="rd-comp-grid" style={{ marginTop: 64 }}>
          {featured.map((c) => (
            <div key={c.slug} className="rd-comp-cell">
              <div className="rd-comp-stage rd-stage-grid"><ComponentThumb slug={c.slug} /></div>
              <div className="rd-comp-name"><Link href={`/platform/web/components/${c.slug}`}>{c.name}</Link></div>
              <div className="rd-comp-cat">{c.category}{c.nativeStatus === "Yes" ? " · also in React Native" : ""}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="rd-section" aria-label="Build with your AI agent" style={{ overflow: "hidden" }}>
        <div className="rd-center-head">
          <h2 className="rd-h-display">Liquid Glass screens your AI agent can build.</h2>
          <p>Paste into Claude Code, Cursor or Codex. Real mobile templates, real glass, one prompt.</p>
        </div>
        <AgentPhones />
      </section>

      <section aria-label="Platforms">
        <div className="rd-frameworks">
          {FRAMEWORKS.map((f) => {
            const href = f.id === "react" ? "/platform/web/components" : f.id === "react-native" ? "/platform/mobile/components" : undefined;
            const inner = (<>
              <FrameworkMark id={f.id} className={f.state === "Available" ? "rd-framework-mark" : "rd-framework-mark rd-framework-mark-dim"} />
              <div className="rd-framework-name">{f.name}</div>
              <div className="rd-framework-state">{f.state}</div>
            </>);
            return href
              ? <Link key={f.id} href={href} className="rd-framework" style={{ textDecoration: "none", color: "inherit" }}>{inner}</Link>
              : <div key={f.id} className="rd-framework">{inner}</div>;
          })}
        </div>
      </section>

      <section className="rd-section" aria-label="Launch boards">
        <div className="rd-center-head">
          <h2 className="rd-h-display">Out in the wild.</h2>
          <p>Glacia is heading to the launch boards makers browse first. Find us there soon, leave an upvote, and tell us what to build next.</p>
        </div>
        <div className="rd-wild-grid">
          {LAUNCH_BOARDS.map((b, i) => (
            <a key={b.name} className="rd-wild-card" href={b.href} target="_blank" rel="noreferrer">
              <div className="rd-wild-top">
                <span>{String(i + 1).padStart(2, "0")}&nbsp;&nbsp;{b.name.toUpperCase()}</span>
                <span className="rd-wild-status"><span className="rd-wild-dot" />Launching soon</span>
              </div>
              <div className="rd-wild-badge">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.logo} alt={`${b.name} logo`} width={56} height={56} loading="lazy" />
                <span>
                  <span className="rd-wild-badge-sub">Launching on</span>
                  <span className="rd-wild-badge-name" style={{ display: "block" }}>{b.name}</span>
                </span>
              </div>
              <div className="rd-wild-foot"><span>Visit board</span><span aria-hidden="true">↗</span></div>
            </a>
          ))}
        </div>
      </section>

      <section className="rd-section">
        <div className="rd-center-head">
          <h2 className="rd-h-display">Install in one command.</h2>
          <p>Install the package, or copy components in one by one with <code style={{ fontFamily: "var(--font-mono)" }}>npx glacia add button</code>. MIT licensed.</p>
        </div>
        <div style={{ maxWidth: 640, margin: "0 auto" }}><InstallTabs /></div>
        <p style={{ textAlign: "center", marginTop: 28 }}>
          <Link href="/templates" className="rd-btn-square press">Browse {TEMPLATES.length} templates</Link>{" "}
          <a href="https://github.com/binyamfeyissa/glacia" target="_blank" rel="noreferrer" className="rd-btn-square press">Star on GitHub</a>
        </p>
      </section>
    </div>
  );
}
