"use client";

import { useEffect, useRef, useState } from "react";
import { LANGUAGES, useLanguage } from "./i18n";


/**
 * Header language switcher: flag image + language name for all 11 languages
 * in a glass dropdown. Flags are bundled SVGs (public/flags), never flag
 * emoji — Windows renders those as bare country letters. Choosing one
 * switches the whole site instantly and saves the choice; on mobile the
 * trigger is the flag alone so the header still fits.
 */
const FLAGS: Record<string, string> = {
  en: "us",
  "zh-CN": "cn",
  es: "es",
  "pt-BR": "br",
  hi: "in",
  ja: "jp",
  de: "de",
  fr: "fr",
  id: "id",
  ko: "kr",
  ru: "ru",
};

function Flag({ code }: { code: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="language-flag"
      src={`/flags/${FLAGS[code] ?? "us"}.svg`}
      alt=""
      width={20}
      height={14}
      aria-hidden="true"
    />
  );
}
export function LanguageSwitcher() {
  const { language, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const current = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="language-switcher" ref={rootRef}>
      <button
        type="button"
        className="language-trigger"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t("Language")}
        title={t("Language")}
      >
        <Flag code={current.code} />
        <span className="language-trigger-name">{current.name}</span>
        <span className="language-chevron" aria-hidden="true">▾</span>
      </button>
      {open && (
        <div className="language-menu" role="listbox" aria-label={t("Language")}>
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              type="button"
              role="option"
              aria-selected={lang.code === language}
              className={`language-option${lang.code === language ? " is-active" : ""}`}
              onClick={() => {
                setLanguage(lang.code);
                setOpen(false);
              }}
            >
              <Flag code={lang.code} />
              <span className="language-option-name">{lang.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
