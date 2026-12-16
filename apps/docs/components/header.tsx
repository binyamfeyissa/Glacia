"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Dialog } from "radix-ui";
import { GlassTabs } from "./liquid-glass/glass-tabs";
import { GlassCard } from "./liquid-glass/glass-card";
import { ThemeToggle } from "./theme-toggle";
import { LanguageSwitcher } from "./language-switcher";
import { buildSearchIndex, useSearch } from "./search-index";
import { platformFromPathname, type Platform } from "../data/platforms";
import { useLanguage } from "./i18n";
import { AdjustIcon, ArrowUpRightIcon, ChevronDownIcon, CloseIcon, ComputerPhoneSyncIcon, GithubIcon, HomeIcon, MenuIcon, SearchIcon, StarIcon, ToggleRightIcon } from "./icons";
import { DOC_PAGES } from "./docs-shell";

const NAV = [
  { href: "/docs", label: "Components", match: "/docs" },
  { href: "/templates", label: "Templates", match: "/templates" },
  { href: "/docs/for-ai-agents", label: "For AI", match: "/docs/for-ai-agents" },
];

export function Header() {
  const { t } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [docsOpen, setDocsOpen] = useState(false);
  const [isPhone, setIsPhone] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  useEffect(() => { setMenuOpen(false); setDocsOpen(false); setHeaderHidden(false); }, [pathname]);
  useEffect(() => {
    if (!isPhone) { setHeaderHidden(false); return; }
    let anchorY = window.scrollY;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y <= 8) { setHeaderHidden(false); anchorY = y; }
        else if (y > anchorY + 24 && y > 90) { setHeaderHidden(true); anchorY = y; }
        else if (y < anchorY - 24) { setHeaderHidden(false); anchorY = y; }
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isPhone]);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 860px)");
    const update = () => setIsPhone(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearchOpen((o) => !o); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const searchIndex = useMemo(() => buildSearchIndex(), []);
  const activePlatform: Platform = platformFromPathname(pathname) ?? "web";
  const results = useSearch(searchIndex, query, activePlatform);
  const bottomValue = pathname === "/" ? "overview"
    : pathname.startsWith("/templates") ? "templates"
    : pathname.startsWith("/docs") || pathname.startsWith("/components") || pathname.startsWith("/platform") ? "components"
    : null;

  return (
    <>
      <header className={`rd-header${headerHidden && !menuOpen && !searchOpen ? " rd-header-hidden" : ""}`}>
        <div className="rd-header-in">
          <span className="rivet rivet-bl" aria-hidden="true" /><span className="rivet rivet-br" aria-hidden="true" />
          <Link href="/" className="rd-brand" aria-label="Glacia home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/glacia-logo.png" alt="" width={30} height={30} />
            <span><span className="rd-brand-name">Glacia</span><span className="rd-brand-sub">v0.9.0</span></span>
          </Link>
          <nav className="rd-nav-pill" aria-label="Main">
            <span className="rd-docs-menu" onMouseEnter={() => setDocsOpen(true)} onMouseLeave={() => setDocsOpen(false)}>
              <button type="button" className="rd-docs-menu-btn" aria-expanded={docsOpen} onClick={() => setDocsOpen((o) => !o)}>
                {t("Docs")} <ChevronDownIcon width={13} height={13} />
              </button>
              {docsOpen && (
                <span className="rd-docs-panel" role="menu">
                  {DOC_PAGES.map((page) => (
                    <Link key={page.slug} href={`/docs/${page.slug}`} role="menuitem">
                      <span className="t">{page.title}</span><span className="d">{page.desc}</span>
                    </Link>
                  ))}
                  <a href="/llms.txt" className="llms" role="menuitem"><span className="t">llms.txt</span><ArrowUpRightIcon width={14} height={14} /></a>
                </span>
              )}
            </span>
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} aria-current={(item.match === "/docs" ? pathname.startsWith("/docs") && !pathname.startsWith("/docs/for-ai-agents") : pathname.startsWith(item.match)) ? "page" : undefined}>{t(item.label)}</Link>
            ))}
          </nav>
          <div className="rd-head-actions">
            <button type="button" className="rd-icon-btn rd-search-pill press" onClick={() => setSearchOpen(true)} aria-label="Search components">
              <SearchIcon width={15} height={15} /><span className="rd-search-label">{t("Search")}</span><kbd>⌘K</kbd>
            </button>
            <button
              type="button"
              className="rd-icon-btn optics-trigger press"
              aria-label={t("Adjust glass")}
              onClick={(event) => {
                const rect = event.currentTarget.getBoundingClientRect();
                window.dispatchEvent(new CustomEvent("glacia:open-dials", { detail: { right: rect.right, bottom: rect.bottom } }));
              }}
            >
              <AdjustIcon width={15} height={15} /><span className="optics-trigger-label">{t("Adjust glass")}</span>
            </button>
            <LanguageSwitcher />
            <ThemeToggle />
            <a href="https://github.com/binyamfeyissa/glacia" target="_blank" rel="noreferrer" className="rd-icon-btn press" aria-label="Glacia on GitHub">
              <GithubIcon width={17} height={17} /><StarIcon width={13} height={13} />
            </a>
            <button type="button" className="rd-icon-btn rd-menu-btn press" onClick={() => setMenuOpen((o) => !o)} aria-expanded={menuOpen} aria-label="Toggle navigation">
              {menuOpen ? <CloseIcon width={18} height={18} /> : <MenuIcon width={18} height={18} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="rd-mobile-nav" aria-label="Mobile">
            {NAV.map((item) => <Link key={item.href} href={item.href}>{t(item.label)}<ArrowUpRightIcon width={15} height={15} /></Link>)}
            {DOC_PAGES.filter((page) => page.slug !== "for-ai-agents").map((page) => <Link key={page.slug} href={`/docs/${page.slug}`}>{page.title}<ArrowUpRightIcon width={15} height={15} /></Link>)}
            <button type="button" className="rd-mobile-menu-row" onClick={() => { setMenuOpen(false); setSearchOpen(true); }}>{t("Search")}<SearchIcon width={15} height={15} /></button>
            <div className="rd-mobile-menu-row rd-mobile-lang-row"><LanguageSwitcher /></div>
            <a href="https://github.com/binyamfeyissa/glacia" target="_blank" rel="noreferrer">GitHub<GithubIcon width={15} height={15} /></a>
          </nav>
        )}
      </header>

      {/* Bottom nav: the reference library's GlassTabs, not Glacia's. */}
      <div className="rd-bottom-nav">
        {/* All sizes: ~8% frosting (tint 0.08 + light frost blur) so icons read over content. */}
        <GlassCard live blur={2} tint={0.08} optics={{ borderAlpha: 0, outlineAlpha: 0 }} className="rd-bottom-inner rounded-[30px]">
          <GlassTabs
            aria-label="Main"
            size="md"
            className="rd-bottom-tabs"
            value={bottomValue}
            onValueChange={(v) => {
              if (v === "github") window.open("https://github.com/binyamfeyissa/glacia", "_blank", "noreferrer");
              else router.push(v === "overview" ? "/" : v === "templates" ? "/templates" : "/docs");
            }}
            options={[
              { value: "overview", label: t("Home"), "aria-label": t("Home"), icon: <HomeIcon width={16} height={16} /> },
              { value: "components", label: t("Components"), "aria-label": t("Components"), icon: <ToggleRightIcon width={16} height={16} /> },
              { value: "templates", label: t("Templates"), "aria-label": t("Templates"), icon: <ComputerPhoneSyncIcon width={16} height={16} /> },
              { value: "github", label: t("GitHub Star"), "aria-label": t("GitHub Star"), icon: <StarIcon width={16} height={16} /> },
            ]}
          />
        </GlassCard>
      </div>

      <Dialog.Root open={searchOpen} onOpenChange={(o) => { setSearchOpen(o); if (!o) setQuery(""); }}>
        <Dialog.Portal>
          <Dialog.Overlay className="rd-search-overlay" />
          <Dialog.Content className="rd-search-panel" aria-describedby={undefined}>
            <Dialog.Title className="visually-hidden">Search Glacia</Dialog.Title>
            <input autoFocus placeholder="Search components, props, categories…" value={query} onChange={(e) => setQuery(e.target.value)} />
            <div className="rd-search-results">
              {query.trim() ? (results.length ? results.slice(0, 30).map((hit) => (
                <Link key={hit.key} href={hit.href} onClick={() => setSearchOpen(false)}>{hit.title}<span>{hit.scope}</span></Link>
              )) : <p style={{ padding: 12, color: "var(--muted-foreground)" }}>{t("No matches for “{query}”.", { query })}</p>)
              : ["button", "card", "dialog", "tab-bar", "segmented-control", "table"].map((slug) => {
                  const c = searchIndex.find((x) => x.kind === "component" && x.key.includes(`:${slug}`));
                  return c ? <Link key={slug} href={c.href} onClick={() => setSearchOpen(false)}>{c.title}<span>{c.scope}</span></Link> : null;
                })}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
