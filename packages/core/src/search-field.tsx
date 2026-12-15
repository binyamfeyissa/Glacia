"use client";

// SearchField — the reference GlassSearch (bilalgursen/liquid-glass, MIT,
// see NOTICE), adapted to Glacia. A 48px glass pill that looks in several
// layers at once (apps, files, people: whatever you name) and opens into
// its results, one body of glass throughout: layer droplets bud off its
// end while it waits empty, typing ranks every layer, the best match
// completes the text, chips narrow to one layer, Enter runs the
// highlighted result, Escape empties.
//
//   <SearchField label="Search" layers={[
//     { value: "apps", label: "Apps", icon: <GridIcon />,
//       items: [{ value: "notes", label: "Notes" }] },
//   ]} onAction={(item, layer) => open(layer.value, item.value)} />
//
// Without `layers` it is the plain search field it always was — value /
// onChange / onValueChange, placeholder, clear button — in the same pill.
// Engine routing: desktop Chrome exact `.gl-glass`; every other browser
// the snapshot GlassLayer with the reference search optics.

import {
  Suspense,
  forwardRef,
  lazy,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type ForwardRefExoticComponent,
  type KeyboardEvent,
  type ReactNode,
  type RefAttributes,
} from "react";

import { cx } from "./internal/cx";
import { useSnapshotTier } from "./internal/engine-routing";
import type { GlassMaterial, GlassOptics } from "./internal/snapshot/glass-layer";
import type { InputProps } from "./input";

export interface SearchItem {
  value: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  keywords?: string[];
  disabled?: boolean;
}

export interface SearchLayer {
  value: string;
  label: string;
  icon: ReactNode;
  items?: SearchItem[];
  search?: (query: string, signal: AbortSignal) => Promise<SearchItem[]>;
}

export interface SearchFieldProps extends Omit<InputProps, "type"> {
  /** Layered search: results grouped by layer, droplets, chips, completion. */
  layers?: SearchLayer[];
  /** Accessible name (layered mode). Default: placeholder or "Search". */
  label?: string;
  onAction?: (item: SearchItem, layer: SearchLayer) => unknown;
  onQueryChange?: (query: string) => void;
  defaultLayer?: string | null;
  onLayerChange?: (layer: string | null) => void;
  /** How long the empty field waits before layer droplets appear (ms). */
  layersAfter?: number;
  empty?: ReactNode;
  limit?: number;
  material?: GlassMaterial;
  /** Clear glass tint cover 0-1 (layered mode, snapshot tier). */
  tint?: number;
  blur?: number;
  optics?: GlassOptics;
}

const SnapshotGlassLayer = lazy(async () => {
  const { GlassLayer } = await import("./internal/snapshot/glass-layer");
  return { default: GlassLayer };
});

const SEARCH_OPTICS: GlassOptics = {
  outlineColor: "#000000",
  outlineAlpha: 0.13,
  outlineWidth: 0.85,
  inner: 0.25,
  reflection: 0.25,
  caustic: 0.25,
  rim: 0.75,
  mirror: 0.25,
  saturation: 2,
  shadow: 1.74,
  shadowSoftness: 4.17,
  shadowOffset: 1.82,
  shadowFlush: true,
};

const magnifier = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden width="18" height="18">
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

const fold = (text: string) =>
  text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").toLowerCase();

function rank(item: SearchItem, typed: string) {
  if (!typed) return 1;
  const text = fold(item.label);
  if (text.startsWith(typed)) return 5;
  if (text.split(/[\s\-_./]+/).some((word) => word.startsWith(typed))) return 4;
  if (text.includes(typed)) return 3;
  if (item.keywords?.some((word) => fold(word).includes(typed))) return 2;
  return 0;
}

type Row = { key: string; item: SearchItem; layer: SearchLayer; score: number };

export const SearchField: ForwardRefExoticComponent<
  SearchFieldProps & RefAttributes<HTMLInputElement>
> = /* @__PURE__ */ forwardRef<HTMLInputElement, SearchFieldProps>(function SearchField(
  {
    layers,
    label,
    onAction,
    onQueryChange,
    defaultLayer = null,
    onLayerChange,
    layersAfter = 2000,
    empty = "No results",
    limit = 50,
    material = "clear",
    tint = 0.74,
    blur = 3.5,
    optics,
    icon,
    placeholder = "Search",
    value,
    defaultValue,
    onChange,
    onValueChange,
    className,
    style,
    disabled,
    ...props
  },
  forwardedRef,
) {
  const snapshot = useSnapshotTier();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const inputRef = useRef<HTMLInputElement>(null);
  const setRef = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (typeof forwardedRef === "function") forwardedRef(node);
    else if (forwardedRef) (forwardedRef as { current: HTMLInputElement | null }).current = node;
  };

  const layered = !!layers?.length;
  const [ownQuery, setOwnQuery] = useState(String(defaultValue ?? ""));
  const query = value !== undefined ? String(value) : ownQuery;
  const [layer, setLayer] = useState<string | null>(defaultLayer);
  const chosen = layers?.find((l) => l.value === layer) ?? null;
  const [highlight, setHighlight] = useState(0);
  const [focused, setFocused] = useState(false);
  const [rested, setRested] = useState(false);
  const [remote, setRemote] = useState<Record<string, SearchItem[]>>({});
  const [waiting, setWaiting] = useState(0);

  const type = (next: string, event?: ChangeEvent<HTMLInputElement>) => {
    if (value === undefined) setOwnQuery(next);
    onQueryChange?.(next);
    onValueChange?.(next);
    if (event) onChange?.(event);
    setHighlight(0);
  };

  const active = layered && (query !== "" || chosen !== null);
  useEffect(() => {
    if (!active || !layers) { setRemote({}); return; }
    const asked = layers.filter((l) => l.search && (!layer || l.value === layer));
    if (!asked.length) return;
    const abort = new AbortController();
    let live = true;
    setWaiting(asked.length);
    for (const l of asked) {
      Promise.resolve()
        .then(() => l.search!(query, abort.signal))
        .then((items) => live && setRemote((before) => ({ ...before, [l.value]: items })), () => {})
        .finally(() => live && setWaiting((n) => n - 1));
    }
    return () => { live = false; abort.abort(); setWaiting(0); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, layer, active]);

  const { rows, answered } = useMemo<{ rows: Row[]; answered: Set<SearchLayer> }>(() => {
    if (!active || !layers) return { rows: [], answered: new Set() };
    const typed = fold(query.trim());
    const seen = new Set<string>();
    const found: Row[] = [];
    for (const l of layers) {
      if (chosen && l !== chosen) continue;
      const own = (l.items ?? []).map((item) => ({ item, score: rank(item, typed) }));
      const sent = (remote[l.value] ?? []).map((item) => ({ item, score: Math.max(1, rank(item, typed)) }));
      for (const { item, score } of [...own, ...sent]) {
        const key = `${l.value}:${item.value}`;
        if (score <= 0 || seen.has(key)) continue;
        seen.add(key);
        found.push({ key, item, layer: l, score });
      }
    }
    return {
      rows: found.sort((a, b) => b.score - a.score).slice(0, Math.max(1, limit)),
      answered: new Set(found.map((row) => row.layer)),
    };
  }, [active, query, layers, chosen, remote, limit]);

  const chips = chosen ? [] : (layers ?? []).filter((l) => answered.has(l));
  const top = rows[highlight] ?? rows[0];
  const completion =
    top && query && top.item.label.length > query.length &&
    fold(top.item.label.slice(0, query.length)) === fold(query)
      ? top.item.label.slice(query.length)
      : "";
  const open = active && (rows.length > 0 || waiting === 0);

  const waitable = layered && focused && !active && (layers?.length ?? 0) > 1;
  useEffect(() => {
    if (!waitable) { setRested(false); return; }
    const id = setTimeout(() => setRested(true), Math.max(0, layersAfter));
    return () => clearTimeout(id);
  }, [waitable, layersAfter]);
  const droplets = waitable && rested ? (layers ?? []).slice(0, 4) : [];

  const pick = (next: string | null) => {
    setLayer(next);
    onLayerChange?.(next);
    inputRef.current?.focus();
  };
  const choose = (row: Row | undefined) => {
    if (!row || row.item.disabled) return;
    const result = onAction?.(row.item, row.layer);
    Promise.resolve(result).then(() => type(""), () => {});
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    props.onKeyDown?.(event);
    if (!layered) return;
    const input = event.currentTarget;
    const atEnd = input.selectionStart === query.length && input.selectionEnd === query.length;
    if (completion && top && ((event.key === "Tab" && !event.shiftKey) || (event.key === "ArrowRight" && atEnd))) {
      event.preventDefault();
      type(top.item.label);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlight((h) => Math.min(rows.length - 1, h + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlight((h) => Math.max(0, h - 1));
    } else if (event.key === "Enter" && open) {
      event.preventDefault();
      choose(top);
    } else if (event.key === "Backspace" && !query && chosen) {
      event.preventDefault();
      pick(null);
    } else if (event.key === "Escape" && (query || chosen)) {
      event.preventDefault();
      if (query) type("");
      else pick(null);
    }
  };

  return (
    <div
      className={cx(!snapshot && "gl-glass", "gl-search", className)}
      data-material={material}
      data-state={open ? "open" : "closed"}
      {...(snapshot ? { "data-glass-host": "", "data-glacia-snapshot": "component" } : null)}
      style={style}
      suppressHydrationWarning
    >
      {snapshot && mounted ? (
        <Suspense fallback={null}>
          <SnapshotGlassLayer
            material={material}
            tint={tint}
            blur={blur}
            swell={false}
            pull={false}
            droplet={droplets.length ? "apart" : "merged"}
            restHeight={48}
            optics={{ ...SEARCH_OPTICS, ...optics }}
          />
        </Suspense>
      ) : null}
      <div className="gl-search-row">
        <span className="gl-search-icon" aria-hidden>{icon ?? magnifier}</span>
        {chosen && (
          <button type="button" className="gl-search-chip" aria-pressed="true" aria-label={chosen.label} onClick={() => pick(null)}>
            {chosen.icon}
            {chosen.label}
          </button>
        )}
        <span className="gl-search-inputwrap">
          <input
            ref={setRef}
            type="search"
            role={layered ? "combobox" : undefined}
            aria-expanded={layered ? open : undefined}
            aria-label={label ?? placeholder}
            placeholder={placeholder}
            value={query}
            disabled={disabled}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="search"
            {...props}
            onChange={(event) => type(event.target.value, event)}
            onKeyDown={onKeyDown}
            onFocus={(event) => { setFocused(true); props.onFocus?.(event); }}
            onBlur={(event) => { setFocused(false); props.onBlur?.(event); }}
          />
          {!query && placeholder && (
            <span aria-hidden className="gl-search-placeholder">{placeholder}</span>
          )}
          {completion && (
            <span aria-hidden className="gl-search-completion">
              <span style={{ visibility: "hidden" }}>{query}</span>
              <span className="gl-search-completion-text">{completion}</span>
              <span className="gl-search-completion-layer"> — {top?.layer.label}</span>
            </span>
          )}
        </span>
        {!layered && query && !disabled && (
          <button type="button" className="gl-search-clear" aria-label="Clear" onClick={() => { type(""); inputRef.current?.focus(); }}>
            ×
          </button>
        )}
        {droplets.map((l) => (
          <button
            key={l.value}
            type="button"
            data-glass-drop=""
            className="gl-search-droplet"
            aria-label={l.label}
            title={l.label}
            onClick={() => pick(l.value)}
          >
            {l.icon}
          </button>
        ))}
      </div>
      {layered && open && (
        <div className="gl-search-results">
          {chips.length > 1 && (
            <div className="gl-search-chips">
              {chips.map((l) => (
                <button key={l.value} type="button" className="gl-search-chip" aria-pressed="false" onClick={() => pick(l.value)}>
                  {l.icon}
                  {l.label}
                </button>
              ))}
            </div>
          )}
          {rows.length > 0 ? (
            <ul role="listbox" aria-label={label ?? placeholder} className="gl-search-list">
              {rows.map((row, i) => (
                <li
                  key={row.key}
                  role="option"
                  aria-selected={i === highlight}
                  aria-disabled={row.item.disabled || undefined}
                  data-highlighted={i === highlight || undefined}
                  className="gl-search-item"
                  onMouseEnter={() => setHighlight(i)}
                  onClick={() => choose(row)}
                >
                  <span aria-hidden className="gl-search-item-icon">{row.item.icon ?? row.layer.icon}</span>
                  <span className="gl-search-item-copy">
                    <span className="gl-search-item-label">{row.item.label}</span>
                    {row.item.description && <span className="gl-search-item-desc">{row.item.description}</span>}
                  </span>
                  {!chosen && <span className="gl-search-item-layer">{row.layer.label}</span>}
                </li>
              ))}
            </ul>
          ) : (
            <div className="gl-search-empty">{empty}</div>
          )}
        </div>
      )}
    </div>
  );
});
