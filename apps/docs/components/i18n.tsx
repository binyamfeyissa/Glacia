"use client";

/**
 * Website internationalisation — 11 languages, static-export friendly.
 *
 * Dictionaries live in apps/docs/locales/<code>.ts and are keyed by the
 * English source string (gettext style), so any site text can be translated
 * by wrapping it in t("...") and missing keys fall back to English.
 * Only the active language's dictionary is downloaded (dynamic import);
 * English is bundled as the fallback.
 *
 * Detection order on load:
 *   1. the visitor's saved choice (localStorage "glacia-lang")
 *   2. the browser's languages (navigator.languages) mapped to one of the
 *      11 supported languages — a visitor in China gets Chinese, Brazil
 *      gets Portuguese, Indonesia gets Indonesian, Russia gets Russian,
 *      and so on
 *   3. English for everyone else
 *
 * Components should use t() for their own strings. As a safety net for
 * data-driven content (component descriptions, template features, demo
 * labels, legal prose), a DOM pass also translates exact text-node and
 * attribute matches against the same dictionary, so every part of the
 * site follows the chosen language without rewriting every data file.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { en } from "../locales/en";

export const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "zh-CN", name: "简体中文" },
  { code: "es", name: "Español" },
  { code: "pt-BR", name: "Português (Brasil)" },
  { code: "hi", name: "हिन्दी" },
  { code: "ja", name: "日本語" },
  { code: "de", name: "Deutsch" },
  { code: "fr", name: "Français" },
  { code: "id", name: "Bahasa Indonesia" },
  { code: "ko", name: "한국어" },
  { code: "ru", name: "Русский" },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]["code"];

const STORAGE_KEY = "glacia-lang";

const LOADERS: Record<Exclude<LanguageCode, "en">, () => Promise<Record<string, string>>> = {
  "zh-CN": () => import("../locales/zh-CN").then((m) => m.zhCN),
  es: () => import("../locales/es").then((m) => m.es),
  "pt-BR": () => import("../locales/pt-BR").then((m) => m.ptBR),
  hi: () => import("../locales/hi").then((m) => m.hi),
  ja: () => import("../locales/ja").then((m) => m.ja),
  de: () => import("../locales/de").then((m) => m.de),
  fr: () => import("../locales/fr").then((m) => m.fr),
  id: () => import("../locales/id").then((m) => m.id),
  ko: () => import("../locales/ko").then((m) => m.ko),
  ru: () => import("../locales/ru").then((m) => m.ru),
};

/** Map any BCP-47 browser language to one of the 11 supported languages. */
export function mapBrowserLanguage(tag: string): LanguageCode | null {
  const t = tag.toLowerCase();
  if (t.startsWith("zh")) return "zh-CN";
  if (t.startsWith("pt")) return "pt-BR";
  if (t.startsWith("es")) return "es";
  if (t.startsWith("hi")) return "hi";
  if (t.startsWith("ja")) return "ja";
  if (t.startsWith("de")) return "de";
  if (t.startsWith("fr")) return "fr";
  if (t.startsWith("id") || t.startsWith("in")) return "id";
  if (t.startsWith("ko")) return "ko";
  if (t.startsWith("ru")) return "ru";
  if (t.startsWith("en")) return "en";
  return null;
}

function detectLanguage(): LanguageCode {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && LANGUAGES.some((l) => l.code === saved)) return saved as LanguageCode;
  } catch {
    /* storage unavailable */
  }
  const tags = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const tag of tags) {
    const mapped = tag && mapBrowserLanguage(tag);
    if (mapped) return mapped;
  }
  return "en";
}

type Translate = (source: string, vars?: Record<string, string | number>) => string;

interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (code: LanguageCode) => void;
  t: Translate;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: "en",
  setLanguage: () => {},
  t: (s) => s,
});

export function useLanguage() {
  return useContext(LanguageContext);
}

/* ------------------------------------------------------------------ */
/* DOM safety-net translator                                           */
/* ------------------------------------------------------------------ */

const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "CODE", "PRE", "TEXTAREA", "NOSCRIPT"]);
const ATTRS = ["placeholder", "title", "aria-label", "alt"] as const;

function normalize(text: string) {
  return text.replace(/\s+/g, " ").trim();
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>("en");
  const [dict, setDict] = useState<Record<string, string>>(en);
  const dictRef = useRef(dict);
  dictRef.current = dict;
  const originals = useRef(new WeakMap<Text, string>());
  const attrOriginals = useRef(new WeakMap<Element, Map<string, string>>());
  const titleOriginal = useRef<string | null>(null);

  const t = useCallback<Translate>(
    (source, vars) => {
      let out = dict[source] ?? en[source] ?? source;
      if (vars) {
        for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(String(v));
      }
      return out;
    },
    [dict],
  );

  const setLanguage = useCallback((code: LanguageCode) => {
    setLanguageState(code);
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
    } catch {
      /* storage unavailable */
    }
  }, []);

  // Detect once on mount (saved choice, then browser language, then English).
  useEffect(() => {
    setLanguageState(detectLanguage());
  }, []);

  // Load the active dictionary (English is bundled; the rest are chunks).
  useEffect(() => {
    document.documentElement.lang = language;
    if (language === "en") {
      setDict(en);
      return;
    }
    let live = true;
    LOADERS[language]()
      .then((loaded) => {
        if (live) setDict(loaded);
      })
      .catch(() => {
        if (live) setDict(en);
      });
    return () => {
      live = false;
    };
  }, [language]);

  // Translate exact text-node / attribute matches, and keep translating
  // nodes React adds later (menus, dialogs, route changes).
  useEffect(() => {
    const patterns = Object.keys(dict)
      .filter((key) => key.includes("{"))
      .map((key) => {
        const vars: string[] = [];
        const regex = new RegExp(
          "^" +
            key
              .replace(/[.*+?^$()|[\]\\]/g, "\\$&")
              .replace(/\{(\w+)\}/g, (_, name) => {
                vars.push(name);
                return "(.+?)";
              }) +
            "$",
        );
        return { key, vars, regex };
      });
    const translateTextNode = (node: Text) => {
      const parent = node.parentElement;
      if (!parent || SKIP_TAGS.has(parent.tagName) || parent.closest("code, pre")) return;
      let original = originals.current.get(node);
      if (original === undefined) {
        original = normalize(node.data);
        if (!original) return;
        originals.current.set(node, original);
      }
      let translated = dictRef.current[original];
      if (translated === undefined) {
        // Interpolated strings rendered as one text node, e.g. "Buy now — $8"
        // matching the dictionary key "Buy now — ${price}".
        for (const { key, vars, regex } of patterns) {
          const match = original.match(regex);
          if (match) {
            translated = dictRef.current[key];
            vars.forEach((name, i) => {
              translated = translated!.split(`{${name}}`).join(match[i + 1]);
            });
            break;
          }
        }
      }
      const next = translated ?? original;
      if (normalize(node.data) !== next) {
        const lead = node.data.match(/^\s*/)?.[0] ?? "";
        const trail = node.data.match(/\s*$/)?.[0] ?? "";
        node.data = lead + next + trail;
      }
    };

    const translateAttrs = (el: Element) => {
      for (const attr of ATTRS) {
        const value = el.getAttribute(attr);
        if (!value) continue;
        let store = attrOriginals.current.get(el);
        if (!store) {
          store = new Map();
          attrOriginals.current.set(el, store);
        }
        let original = store.get(attr);
        if (original === undefined) {
          original = normalize(value);
          store.set(attr, original);
        }
        const next = dictRef.current[original] ?? original;
        if (value !== next) el.setAttribute(attr, next);
      }
    };

    const walk = (root: Node) => {
      if (root.nodeType === Node.TEXT_NODE) {
        translateTextNode(root as Text);
        return;
      }
      if (root.nodeType !== Node.ELEMENT_NODE) return;
      const el = root as Element;
      if (SKIP_TAGS.has(el.tagName)) return;
      translateAttrs(el);
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      let n: Node | null;
      while ((n = walker.nextNode())) {
        if (n.nodeType === Node.TEXT_NODE) translateTextNode(n as Text);
        else translateAttrs(n as Element);
      }
    };

    const translateTitle = () => {
      const suffix0 = " — Glacia";
      const prev = titleOriginal.current;
      if (prev !== null) {
        const prevBase = prev.endsWith(suffix0) ? prev.slice(0, -suffix0.length) : prev;
        const prevTranslated = dictRef.current[prevBase]
          ? dictRef.current[prevBase] + (prev.endsWith(suffix0) ? suffix0 : "")
          : prev;
        // A route change set a fresh English title: adopt it as the original.
        if (document.title !== prev && document.title !== prevTranslated) {
          titleOriginal.current = document.title;
        }
      }
      if (titleOriginal.current === null) titleOriginal.current = document.title;
      const original = titleOriginal.current;
      const suffix = " — Glacia";
      const base = original.endsWith(suffix) ? original.slice(0, -suffix.length) : original;
      const translated = dictRef.current[base];
      document.title = translated ? translated + (original.endsWith(suffix) ? suffix : "") : original;
    };

    walk(document.body);
    translateTitle();

    let applying = false;
    const observer = new MutationObserver((mutations) => {
      if (applying) return;
      applying = true;
      try {
        for (const m of mutations) {
          if (m.type === "characterData") {
            // Ignore our own writes; if React rewrote the node with new
            // English text, forget the stored original and re-translate.
            const node = m.target as Text;
            const stored = originals.current.get(node);
            const now = normalize(node.data);
            if (stored !== undefined && now !== stored && now !== dictRef.current[stored]) {
              originals.current.delete(node);
            }
            translateTextNode(node);
          } else {
            m.addedNodes.forEach(walk);
          }
        }
        translateTitle();
      } finally {
        applying = false;
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [dict]);

  const value = useMemo(
    () => ({ language, setLanguage, t }),
    [language, setLanguage, t],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

/** Inline translated text for server components: <T source="Explore {count} components" vars={{ count }} /> */
export function T({
  source,
  vars,
}: {
  source: string;
  vars?: Record<string, string | number>;
}) {
  const { t } = useLanguage();
  return <>{t(source, vars)}</>;
}
