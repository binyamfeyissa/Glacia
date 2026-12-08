import type { Metadata } from "next";
import Link from "next/link";
import { COMPONENTS_DATA } from "../../data/components-data";
import { NATIVE_COMPONENTS } from "../../data/platform-components";
import { TEMPLATES } from "../../data/templates";
import { BLOCKS } from "../../data/blocks-data";
import { T } from "../../components/i18n";
import { ArrowUpRightIcon, ShieldIcon, SparkIcon } from "../../components/icons";

export const metadata: Metadata = {
  title: "Project status",
  description: "The current state of Glacia: packages, components, templates, platform support, languages, contribution guide, and known limitations.",
};

// Published npm versions, verified against the registry for this status page.
const PACKAGES = [
  { name: "glacia", version: "0.6.1", description: "Liquid Glass components for React on the web.", install: "npm install glacia", href: "https://www.npmjs.com/package/glacia" },
  { name: "glacia-native", version: "0.6.11", description: "Liquid Glass components for React Native and Expo.", install: "npx expo install glacia-native", href: "https://www.npmjs.com/package/glacia-native" },
  { name: "glacia-tokens", version: "0.5.2", description: "Shared design tokens for blur, refraction, radii, springs, and colour.", install: "npm install glacia-tokens", href: "https://www.npmjs.com/package/glacia-tokens" },
] as const;
const WEB_CATEGORIES = ["Buttons & Actions", "Text & Forms", "Showing Things", "Navigation & Layout", "Popups & Menus", "Chat & AI", "Charts"] as const;
const NATIVE_CATEGORIES = ["Buttons & Actions", "Text & Forms", "Showing Things", "Navigation & Layout", "Popups & Menus"] as const;
const LANGUAGES = ["English", "简体中文", "Español", "Português (Brasil)", "हिन्दी", "日本語", "Deutsch", "Français", "Bahasa Indonesia", "한국어"] as const;
const PLATFORMS = [
  { platform: "Chromium browsers", rendering: "Frosted blur with live SVG displacement refraction over the page behind the glass.", status: "Full refraction" },
  { platform: "Safari and Firefox", rendering: "Frosted blur, specular rim light, and depth. Key floating surfaces also refract their own rim through a regular element filter; the live page behind them does not bend.", status: "Graceful fallback" },
  { platform: "iOS 26 and later", rendering: "Apple's real native UIGlassEffect through the native engine.", status: "Native glass" },
  { platform: "iOS 16.4–25", rendering: "Refraction, dispersion, frost, tint, and a lit border rendered from a capture of the views behind the glass.", status: "Capture refraction" },
  { platform: "Android 13 and later", rendering: "AGSL shader refraction over a live backdrop.", status: "Shader refraction" },
  { platform: "Android below 13 and Expo Go", rendering: "Blur-to-tint fallback with the same geometry, layout, and contrast.", status: "Graceful fallback" },
] as const;
const LIMITATIONS = [
  { title: "WebKit cannot bend the live backdrop", body: "Safari and every iOS browser drop SVG displacement from backdrop-filter. The tab bar, Glass Optics panel, and star prompt now refract their borders through a regular element filter, but the arbitrary page behind them still cannot bend there. Chromium keeps the full live backdrop bend." },
  { title: "Paid template checkout is not live yet", body: "The paid catalogue and prices are ready, but checkout links are still in test mode while payment verification finishes. Free templates download directly today; paid delivery by email starts when live checkout opens." },
  { title: "Translation starts after first paint", body: "The site is a static export, so the first paint can be English before the detected language applies. Search still searches the English index, and social preview metadata stays in English." },
  { title: "Captured refraction can lag while scrolling", body: "On iOS 16.4–25 the glass refracts a capture of the views behind it. Fast scrolling can make that capture briefly stale until it refreshes." },
  { title: "The website can be ahead of npm", body: "This site builds from the workspace source. A fix can therefore appear here before the next published package release reaches npm." },
] as const;
function countByCategory<T extends { category: string }>(items: readonly T[], category: string) { return items.filter((item) => item.category === category).length; }

export default function BuildReportPage() {
  const freeTemplates = TEMPLATES.filter((template) => template.kind === "Free");
  const paidTemplates = TEMPLATES.filter((template) => template.kind === "Paid");
  const webTemplates = TEMPLATES.filter((template) => template.platform === "Web");
  const mobileTemplates = TEMPLATES.filter((template) => template.platform === "Mobile");
  return (
    <div className="report-page status-page">
      <header className="report-head status-hero">
        <p className="eyebrow"><span className="eyebrow-dot" /><T source="Project status" /></p>
        <h1 className="report-title"><T source="Glacia, in the open." /></h1>
        <p className="report-desc"><T source="Glacia is an independent Liquid Glass component library for React and React Native. It aims for real optical behaviour — refraction, specular rim light, and depth — on the web, older iPhones, and Android, not only on the newest devices." /></p>
        <div className="report-meta">
          <span className="meta-pill accent"><span className="status-dot ok" /><T source="Updated December 2026" /></span>
          <span className="meta-pill"><T source="Open source" /></span>
          <span className="meta-pill"><T source="MIT with brand-protection terms" /></span>
        </div>
      </header>
      <div className="stat-grid">
        <div className="stat-card"><span className="stat-value">{COMPONENTS_DATA.length}</span><span className="stat-label"><T source="Web components" /></span></div>
        <div className="stat-card"><span className="stat-value">{NATIVE_COMPONENTS.length}</span><span className="stat-label"><T source="React Native components" /></span></div>
        <div className="stat-card"><span className="stat-value">{TEMPLATES.length}</span><span className="stat-label"><T source="Templates" /></span></div>
        <div className="stat-card"><span className="stat-value">{LANGUAGES.length}</span><span className="stat-label"><T source="Site languages" /></span></div>
      </div>
      <section className="report-card">
        <div className="report-card-head"><div><h2><T source="Packages" /></h2><p><T source="Three published packages share one design language and one set of tokens." /></p></div><SparkIcon width={16} height={16} style={{ color: "var(--text-3)" }} /></div>
        <div className="status-package-grid">{PACKAGES.map((pkg) => (
          <article className="report-note status-package" key={pkg.name}>
            <div className="status-package-head"><h3><code>{pkg.name}</code></h3><span className="tag accent">v{pkg.version}</span></div>
            <p><T source={pkg.description} /></p><code className="status-install">{pkg.install}</code>
            <a className="status-link" href={pkg.href} target="_blank" rel="noreferrer"><T source="View on npm" /><ArrowUpRightIcon width={13} height={13} /></a>
          </article>))}
        </div>
      </section>
      <section className="report-card">
        <div className="report-card-head"><div><h2><T source="Component catalogue" /></h2><p><T source="The web catalogue has {web} components in seven categories. React Native has {native} components in five categories. There are also {blocks} ready-made blocks." vars={{ web: COMPONENTS_DATA.length, native: NATIVE_COMPONENTS.length, blocks: BLOCKS.length }} /></p></div><Link className="status-link" href="/platform/web/components"><T source="Browse components" /><ArrowUpRightIcon width={13} height={13} /></Link></div>
        <div className="status-catalogue-grid">
          <div className="report-note"><h3><T source="Web" /></h3><ul className="status-count-list">{WEB_CATEGORIES.map((category) => <li key={category}><span><T source={category} /></span><strong>{countByCategory(COMPONENTS_DATA, category)}</strong></li>)}</ul></div>
          <div className="report-note"><h3><T source="React Native" /></h3><ul className="status-count-list">{NATIVE_CATEGORIES.map((category) => <li key={category}><span><T source={category} /></span><strong>{countByCategory(NATIVE_COMPONENTS, category)}</strong></li>)}</ul><Link className="status-link" href="/platform/mobile/components"><T source="Browse React Native components" /><ArrowUpRightIcon width={13} height={13} /></Link></div>
        </div>
      </section>
      <section className="report-card">
        <div className="report-card-head"><div><h2><T source="Templates" /></h2><p><T source="{total} complete templates built from Glacia components: {web} for web and {mobile} for mobile." vars={{ total: TEMPLATES.length, web: webTemplates.length, mobile: mobileTemplates.length }} /></p></div><Link className="status-link" href="/templates"><T source="Browse templates" /><ArrowUpRightIcon width={13} height={13} /></Link></div>
        <div className="report-note-grid">
          <div className="report-note"><h3><T source="{count} free templates" vars={{ count: freeTemplates.length }} /></h3><p><T source="Auth Kit, Pricing + Billing, and Landing Kit download directly as zip files from their template pages." /></p></div>
          <div className="report-note"><h3><T source="{count} paid templates" vars={{ count: paidTemplates.length }} /></h3><p><T source="Every paid template is $8. The catalogue is ready, but live checkout is still waiting for payment verification." /></p></div>
          <div className="report-note"><h3><T source="Delivery" /></h3><p><T source="Free templates are direct downloads. Paid templates will be delivered by email with a download link when live checkout opens." /></p></div>
        </div>
      </section>
      <section className="report-card">
        <div className="report-card-head"><div><h2><T source="Platform support" /></h2><p><T source="Every tier keeps the same layout and contrast. What changes is how honestly the glass can bend light on that platform." /></p></div><ShieldIcon width={16} height={16} style={{ color: "var(--text-3)" }} /></div>
        <div className="report-table-wrap"><table className="report-table status-platform-table"><thead><tr><th><T source="Platform" /></th><th><T source="Rendering" /></th><th><T source="Status" /></th></tr></thead><tbody>{PLATFORMS.map((row) => <tr key={row.platform}><td className="cell-name"><T source={row.platform} /></td><td><T source={row.rendering} /></td><td><span className="tag"><T source={row.status} /></span></td></tr>)}</tbody></table></div>
      </section>
      <section className="report-card">
        <div className="report-card-head"><div><h2><T source="Languages" /></h2><p><T source="The website is available in ten languages. It uses your saved choice first, then your browser language, then English. You can switch at any time from the header, and only the active dictionary downloads." /></p></div></div>
        <div className="status-language-list">{LANGUAGES.map((language) => <span className="meta-pill" key={language}>{language}</span>)}</div>
      </section>
      <section className="report-card">
        <div className="report-card-head"><div><h2><T source="For contributors" /></h2><p><T source="The public repository contains the packages, this documentation site, the component registry, and build scripts. Paid template source is delivered separately and is not in the public repository." /></p></div><a className="status-link" href="https://github.com/binyamfeyissa/glacia" target="_blank" rel="noreferrer"><T source="GitHub repository" /><ArrowUpRightIcon width={13} height={13} /></a></div>
        <div className="status-contributor-grid">
          <div className="report-note"><h3><T source="Repository layout" /></h3><ul className="status-path-list">
            <li><code>packages/core</code><span><T source="Web components" /></span></li>
            <li><code>packages/native</code><span><T source="React Native components" /></span></li>
            <li><code>packages/tokens</code><span><T source="Shared design tokens" /></span></li>
            <li><code>apps/docs</code><span><T source="Documentation website" /></span></li>
            <li><code>registry</code><span><T source="Copy-in component registry" /></span></li>
            <li><code>scripts</code><span><T source="Build and release scripts" /></span></li></ul></div>
          <div className="report-note"><h3><T source="Run it locally" /></h3><pre className="status-code"><code>{`git clone https://github.com/binyamfeyissa/glacia.git
cd glacia
pnpm install
pnpm dev`}</code></pre><p><T source="Before opening a pull request, run the build, tests, and type checks:" /></p><pre className="status-code"><code>{`pnpm build
pnpm test
pnpm typecheck`}</code></pre></div>
          <div className="report-note"><h3><T source="How to contribute" /></h3><p><T source="Fork the repository, make a focused change, verify it on the platform it touches, and open a pull request that explains what changed and how you checked it. Bug reports with a small reproduction are especially useful." /></p><h3 className="status-subhead"><T source="Licence" /></h3><p><T source="Glacia is MIT licensed with anti-plagiarism and brand-protection terms. You may use it in personal, commercial, and open-source applications; you may not re-host or re-brand it as a competing component library." /></p><a className="status-link" href="https://github.com/binyamfeyissa/glacia/blob/main/LICENSE" target="_blank" rel="noreferrer"><T source="Read the licence" /><ArrowUpRightIcon width={13} height={13} /></a></div>
        </div>
      </section>
      <section className="report-card">
        <div className="report-card-head"><div><h2><T source="Known limitations" /></h2><p><T source="A status page should say what is not finished yet. These are the main limits today." /></p></div></div>
        <div className="status-limitation-list">{LIMITATIONS.map((item) => <article className="report-note" key={item.title}><h3><T source={item.title} /></h3><p><T source={item.body} /></p></article>)}</div>
      </section>
      <section className="report-card status-links-card">
        <div className="report-card-head"><div><h2><T source="Start here" /></h2><p><T source="Live demos, complete templates, source code, and published packages." /></p></div></div>
        <div className="status-link-grid">
          <Link href="/platform/web/components"><T source="Web components" /><ArrowUpRightIcon width={14} height={14} /></Link>
          <Link href="/platform/mobile/components"><T source="React Native components" /><ArrowUpRightIcon width={14} height={14} /></Link>
          <Link href="/templates"><T source="Templates" /><ArrowUpRightIcon width={14} height={14} /></Link>
          <a href="https://github.com/binyamfeyissa/glacia" target="_blank" rel="noreferrer">GitHub<ArrowUpRightIcon width={14} height={14} /></a>
          <a href="https://www.npmjs.com/package/glacia" target="_blank" rel="noreferrer">npm · glacia<ArrowUpRightIcon width={14} height={14} /></a>
          <a href="https://www.npmjs.com/package/glacia-native" target="_blank" rel="noreferrer">npm · glacia-native<ArrowUpRightIcon width={14} height={14} /></a>
        </div>
        <p className="status-disclaimer"><T source="Not affiliated with Apple Inc. Liquid Glass is Apple's design material; Glacia is an independent implementation." /></p>
      </section>
    </div>
  );
}
