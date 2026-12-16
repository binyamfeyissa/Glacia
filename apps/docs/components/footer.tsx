import Link from "next/link";
import { LanguageSwitcher } from "./language-switcher";

const DOCS = [
  { label: "Introduction", href: "/platform/web/getting-started" },
  { label: "Installation", href: "/platform/web/installation" },
  { label: "Mobile docs", href: "/platform/mobile/getting-started" },
  { label: "Guides", href: "/guides" },
];
const RESOURCES = [
  { label: "Templates", href: "/templates" },
  { label: "Build report", href: "/build-report" },
  { label: "Credits", href: "/credits" },
  { label: "GitHub", href: "https://github.com/binyamfeyissa/glacia", external: true },
  { label: "glacia on npm", href: "https://www.npmjs.com/package/glacia", external: true },
  { label: "glacia-native on npm", href: "https://www.npmjs.com/package/glacia-native", external: true },
];
const PAGES = [
  { label: "Home", href: "/" },
  { label: "Docs", href: "/docs" },
  { label: "Components", href: "/docs" },
  { label: "Templates", href: "/templates" },
  { label: "Changelog", href: "/docs/changelog" },
  { label: "Support", href: "/docs/support" },
  { label: "Terms", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Refund Policy", href: "/refund" },
  { label: "Contact", href: "/contact" },
];
const LEGAL = [
  { label: "Terms", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Refund Policy", href: "/refund" },
  { label: "Contact", href: "/contact" },
];

export function Footer() {
  return (
    <footer className="rd-footer">
      <div className="rd-footer-in">
        <span className="rivet rivet-tl" aria-hidden="true" /><span className="rivet rivet-tr" aria-hidden="true" />
        <div className="rd-footer-grid">
          <div>
            <Link href="/" className="rd-brand" aria-label="Glacia home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/glacia-logo.png" alt="" width={34} height={34} />
              <span className="rd-brand-name" style={{ fontSize: 24 }}>Glacia</span>
            </Link>
            <p className="rd-footer-tag">Liquid Glass components for React and React Native.</p>
            <Link href="/platform/web/getting-started" className="rd-version-pill press">
              <span className="dot" /> v0.9.0 · What&apos;s new
            </Link>
          </div>
          <nav className="rd-footer-col" aria-label="Docs">
            <h4>Docs</h4>
            {DOCS.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
          </nav>
          <nav className="rd-footer-col" aria-label="Pages">
            <h4>Pages</h4>
            {PAGES.map((l) => <Link key={l.label} href={l.href}>{l.label}</Link>)}
          </nav>
          <nav className="rd-footer-col" aria-label="Resources">
            <h4>Resources</h4>
            {RESOURCES.map((l) => l.external
              ? <a key={l.label} href={l.href} target="_blank" rel="noreferrer">{l.label}</a>
              : <Link key={l.label} href={l.href}>{l.label}</Link>)}
          </nav>
        </div>
        <div className="rd-footer-bottom">
          <span>MIT licensed. Built by Binyam Feyissa in Addis Ababa.</span>
          {LEGAL.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
          <span className="spacer" />
          <span>React · React Native · Snapshot + WebGL2 glass</span>
          <LanguageSwitcher />
        </div>
        <p className="rd-footer-note">
          Not affiliated with Apple Inc. Liquid Glass is Apple&apos;s design material for iOS 26; Glacia is an independent open-source implementation. © 2026 Glacia Contributors.
        </p>
      </div>
    </footer>
  );
}
