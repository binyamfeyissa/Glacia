"use client";
import { useEffect, useState } from "react";

export interface TocItem { id: string; label: string }

/** Right-rail "On this page": truly dynamic. The list is built from the
 *  headings that actually exist in the article (h2[id] in document order),
 *  so it can never name a section the page does not have. The seed `items`
 *  only paint the first frame; after mount the DOM is the source of truth.
 *  Scrollspy: the active item follows the section currently scrolled to. */
export function OnThisPage({ items }: { items?: TocItem[] }) {
  const [list, setList] = useState<TocItem[]>(items ?? []);
  const [active, setActive] = useState<string | null>(items?.[0]?.id ?? null);

  useEffect(() => {
    const article = document.querySelector(".rd-doc-main");
    if (!article) return;
    const headingEls = Array.from(article.querySelectorAll<HTMLElement>("h2[id]"));
    const byId = new Map<string, { el: HTMLElement; label: string }>();
    for (const h of headingEls) byId.set(h.id, { el: h, label: (h.textContent ?? "").trim() });
    // Seed items survive only if their target really exists on the page
    // (e.g. the /docs showcase anchors are not headings).
    for (const item of items ?? []) {
      if (byId.has(item.id)) continue;
      const el = article.querySelector<HTMLElement>(`#${CSS.escape(item.id)}`);
      if (el) byId.set(item.id, { el, label: item.label });
    }
    const entries = Array.from(byId.entries())
      .map(([id, v]) => ({ id, ...v }))
      .filter((i) => i.label)
      .sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    const headings = entries.map((e) => e.el);
    const found = entries.map(({ id, label }) => ({ id, label }));
    setList(found);
    if (!found.length) return;

    let raf = 0;
    const spy = () => {
      raf = 0;
      const line = 150; // just under the sticky header
      let current = found[0].id;
      for (const h of headings) {
        if (h.getBoundingClientRect().top <= line) current = h.id;
        else break;
      }
      // At the very bottom, the last section is the active one even if
      // its heading never reaches the line.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = found[found.length - 1].id;
      }
      setActive(current);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(spy); };
    spy();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  if (!list.length) return null;
  return (
    <>
      <h4>On this page</h4>
      <nav className="rd-toc" aria-label="On this page">
        {list.map((item) => (
          <a key={item.id} href={`#${item.id}`} data-active={item.id === active} aria-current={item.id === active ? "true" : undefined}>
            {item.label}
          </a>
        ))}
      </nav>
    </>
  );
}
