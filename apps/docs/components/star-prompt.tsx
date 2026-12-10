"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Button, Card } from "glacia";
import { CloseIcon, StarIcon } from "./icons";

const STORAGE_KEY = "glacia-star-prompt";
const REPO_URL = "https://github.com/binyamfeyissa/glacia";
/** Seconds of visible browsing before the prompt may appear on time alone. */
const BROWSE_SECONDS = 45;

const isTemplateDetail = (path: string | null) =>
  path !== null && /^\/templates\/[^/]+$/.test(path);

/**
 * A small dismissible star prompt, built from the library's own glass Card
 * and Buttons — the prompt itself shows the glass off.
 *
 * It appears only after real use: the visitor opened a template detail page,
 * copied a component or install command, or browsed for about 45 seconds.
 * It never appears on first paint. Once dismissed or starred it never shows
 * again for that visitor (localStorage). No star count is shown anywhere.
 */
export function StarPrompt() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const promptRef = useRef<HTMLDivElement>(null);
  const shownRef = useRef(false);
  const initialPathRef = useRef<string | null>(null);

  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(STORAGE_KEY);
    } catch {
      stored = null;
    }
    if (stored === "dismissed" || stored === "starred") return;
    initialPathRef.current = pathname;

    const show = () => {
      if (shownRef.current) return;
      shownRef.current = true;
      setVisible(true);
    };

    const onCopy = () => show();
    const onClick = (event: MouseEvent) => {
      const button = (event.target as Element | null)?.closest?.("button");
      if (button && /copy/i.test(button.textContent ?? "")) show();
    };
    document.addEventListener("copy", onCopy);
    document.addEventListener("click", onClick);

    // Count only time the tab is actually visible.
    let seconds = 0;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        seconds += 1;
        if (seconds >= BROWSE_SECONDS) {
          window.clearInterval(timer);
          show();
        }
      }
    }, 1000);

    return () => {
      document.removeEventListener("copy", onCopy);
      document.removeEventListener("click", onClick);
      window.clearInterval(timer);
    };
    // Runs once on mount; pathname changes are watched by the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // A template detail page only counts when the visitor navigates to it —
    // landing straight on one must not show the prompt on first paint.
    if (
      initialPathRef.current !== null &&
      pathname !== initialPathRef.current &&
      isTemplateDetail(pathname)
    ) {
      if (!shownRef.current) {
        shownRef.current = true;
        setVisible(true);
      }
    }
  }, [pathname]);

  // While the prompt is up, reserve exactly its height below the page so
  // the footer can scroll fully clear of it; the space goes away with it.
  useEffect(() => {
    const el = promptRef.current;
    if (!visible || !el) return;
    const apply = () => {
      document.documentElement.style.setProperty(
        "--star-prompt-clearance",
        `${el.offsetHeight + 32}px`,
      );
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(el);
    return () => {
      observer.disconnect();
      document.documentElement.style.removeProperty("--star-prompt-clearance");
    };
  }, [visible]);

  if (!visible) return null;

  const remember = (value: "dismissed" | "starred") => {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Private mode or blocked storage: the prompt just shows again.
    }
  };

  const handleStar = () => {
    remember("starred");
    setVisible(false);
    window.open(REPO_URL, "_blank", "noreferrer");
  };

  const handleDismiss = () => {
    remember("dismissed");
    setVisible(false);
  };

  return (
    <div ref={promptRef} className="star-prompt" role="dialog" aria-label="Star Glacia on GitHub">
      <Card className="star-prompt-card" data-rim-refraction="">
        <p className="star-prompt-text">
          I built Glacia alone, night after night, because I wanted it to exist.
          If it helped you even a little, a star would mean the world to me.
        </p>
        <div className="star-prompt-actions">
          <Button variant="filled" size="sm" icon={<StarIcon width={15} height={15} />} onClick={handleStar}>
            Star on GitHub
          </Button>
          <Button variant="ghost" size="sm" onClick={handleDismiss}>
            Not now
          </Button>
        </div>
        <button
          type="button"
          className="star-prompt-close"
          onClick={handleDismiss}
          aria-label="Dismiss"
        >
          <CloseIcon width={15} height={15} />
        </button>
      </Card>
    </div>
  );
}
