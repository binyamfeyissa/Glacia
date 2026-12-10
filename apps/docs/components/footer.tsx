import Link from "next/link";

// Credits column hidden for now at the owner's request (2026-12-10):
// set SHOW_CREDITS to true to restore it.
const SHOW_CREDITS = false;

const COLUMNS = [
  {
    title: "Library",
    links: [
      { label: "Components", href: "/platform/web/components" },
      { label: "Blocks", href: "/blocks/dashboard" },
      { label: "Templates", href: "/templates" },
      { label: "Build report", href: "/build-report" },
    ],
  },
  {
    title: "Install",
    links: [
      { label: "npm install glacia", href: "/#install" },
      { label: "npm install glacia-native", href: "/#install" },
      { label: "npm install glacia-tokens", href: "/#install" },
      { label: "npx glacia add button", href: "/#install" },
    ],
  },
  {
    title: "Community",
    links: [
      {
        label: "GitHub repository",
        href: "https://github.com/binyamfeyissa/Glacia",
        external: true,
      },
      { label: "glacia on npm", href: "https://www.npmjs.com/package/glacia", external: true },
      {
        label: "glacia-native on npm",
        href: "https://www.npmjs.com/package/glacia-native",
        external: true,
      },
      {
        label: "glacia-tokens on npm",
        href: "https://www.npmjs.com/package/glacia-tokens",
        external: true,
      },
    ],
  },
  {
    title: "Credits",
    links: [
      { label: "Glisse by Kelvin Zhang", href: "https://github.com/0kzh/glisse", external: true },
      {
        label: "@callstack/liquid-glass",
        href: "https://github.com/callstack/liquid-glass",
        external: true,
      },
    ],
  },
];

const LEGAL_LINKS = [
  { label: "Terms", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Refund Policy", href: "/refund" },
  { label: "Contact", href: "/contact" },
];

export function Footer() {
  return (
    <footer className="site-footer">
      {/* Animated glass aura drifting behind the footer, in the page's own
          colours so the section flows out of the content above it. */}
      <div className="footer-aura" aria-hidden="true">
        <span className="footer-aura-blob footer-aura-blob-a" />
        <span className="footer-aura-blob footer-aura-blob-b" />
        <span className="footer-aura-blob footer-aura-blob-c" />
      </div>
      <div className="footer-card">
        <div className="footer-top">
          <div className="footer-brand">
            <Link href="/" className="brand">
              <span className="brand-mark">
                <img
                  src="/glacia-logo.png"
                  alt="Glacia"
                  className="brand-mark-img"
                  width={22}
                  height={22}
                />
              </span>
              <span className="brand-name">Glacia</span>
            </Link>
            <p className="footer-tagline">
              The optics of Apple&apos;s Liquid Glass, implemented for the open web and React Native.
            </p>
            <span className="footer-license">MIT licensed · glacia v0.6.1</span>
          </div>

          <nav className="footer-columns" aria-label="Footer">
            {COLUMNS.filter((column) => SHOW_CREDITS || column.title !== "Credits").map((column) => (
              <div className="footer-column" key={column.title}>
                <h3>{column.title}</h3>
                {column.links.map((link) =>
                  "external" in link && link.external ? (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className={
                        column.title === "Install" ? "footer-link footer-link-code" : "footer-link"
                      }
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      key={link.label}
                      href={link.href}
                      className={
                        column.title === "Install" ? "footer-link footer-link-code" : "footer-link"
                      }
                    >
                      {link.label}
                    </Link>
                  ),
                )}
              </div>
            ))}
          </nav>
        </div>

        <div className="footer-legal">
          <span>© 2026 Glacia Contributors</span>
          {LEGAL_LINKS.map((link) => (
            <span className="footer-legal-item" key={link.label}>
              <span className="footer-legal-sep" aria-hidden="true">
                ·
              </span>
              <Link href={link.href}>{link.label}</Link>
            </span>
          ))}
          <span className="footer-legal-item">
            <span className="footer-legal-sep" aria-hidden="true">
              ·
            </span>
            <span>
              Not affiliated with Apple Inc. Liquid Glass is Apple&apos;s design material for iOS 26;
              Glacia is an independent open-source implementation.
            </span>
          </span>
        </div>

        {/* Oversized wordmark, the large-type footer signature: gradient
            glass type with a slow sheen, fading out at its base. */}
        <div className="footer-wordmark" aria-hidden="true">
          Glacia
        </div>
      </div>
    </footer>
  );
}
