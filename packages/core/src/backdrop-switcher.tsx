import type { CSSProperties, JSX, ReactNode } from "react";

import {
  SegmentedControl,
  type SegmentedControlItem,
  type SegmentedControlProps,
} from "./segmented-control";

export type BackdropValue = "dark" | "light" | "image";

export const defaultBackdropItems: { value: BackdropValue; label: string }[] = [
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
  { value: "image", label: "Image" },
];

export interface BackdropSwitcherProps<TValue extends string = BackdropValue>
  extends Omit<
    SegmentedControlProps,
    "items" | "value" | "defaultValue" | "onValueChange"
  > {
  /**
   * The backdrop options. Defaults to Dark / Light / Image. Passing custom
   * items widens the value type: `value`, `defaultValue` and `onValueChange`
   * all follow the items' value type instead of `BackdropValue`. An item
   * whose value is one of the three backdrops and whose label is a string
   * renders as that backdrop's icon, with the label kept for screen readers
   * and the tooltip; any other label renders as given.
   */
  items?: (Omit<SegmentedControlItem, "value"> & { value: TValue })[];
  /** The selected backdrop, or `null` for none. */
  value?: TValue | null;
  defaultValue?: TValue | null;
  onValueChange?: (value: TValue) => void;
}

// The three backdrop glyphs, drawn as the site's light/dark switcher draws
// its sun and moon: Hugeicons free (Stroke Rounded) — Moon01, Sun01 and
// Image01 — at 17px with a 1.6 stroke. The paths are inlined, as every other
// glyph in this package is, so the library carries no icon dependency.
const GLYPHS: Record<BackdropValue, ReactNode> = {
  dark: (
    <>
      <path d="M21.0985 7.84477C20.458 8.55417 19.5311 9 18.5 9C16.567 9 15 7.433 15 5.5C15 4.46895 15.4458 3.54203 16.1552 2.90149M16.1552 2.90149C18.3384 3.90018 20.0998 5.66155 21.0985 7.84477C21.6774 9.11025 22 10.5174 22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C13.4826 2 14.8898 2.32262 16.1552 2.90149Z" />
      <path d="M16 16C16 17.1046 15.1046 18 14 18C12.8954 18 12 17.1046 12 16C12 14.8954 12.8954 14 14 14C15.1046 14 16 14.8954 16 16Z" />
      <path d="M7.13086 14H7.00586M7.25586 14C7.25586 14.1381 7.14393 14.25 7.00586 14.25C6.86779 14.25 6.75586 14.1381 6.75586 14C6.75586 13.8619 6.86779 13.75 7.00586 13.75C7.14393 13.75 7.25586 13.8619 7.25586 14Z" />
      <path d="M10.1309 8H10.0059M10.2559 8C10.2559 8.13807 10.1439 8.25 10.0059 8.25C9.86779 8.25 9.75586 8.13807 9.75586 8C9.75586 7.86193 9.86779 7.75 10.0059 7.75C10.1439 7.75 10.2559 7.86193 10.2559 8Z" />
    </>
  ),
  light: (
    <>
      <path d="M16.9991 12C16.9991 14.7614 14.7605 17 11.9991 17C9.23766 17 6.99908 14.7614 6.99908 12C6.99908 9.23858 9.23766 7 11.9991 7C14.7605 7 16.9991 9.23858 16.9991 12Z" />
      <path d="M12.1247 3.25H11.9997M12.1242 20.75H11.9992M20.75 12.125V12M3.25 12.125V12M18.2752 5.90098L18.1868 5.81259M5.90051 18.275L5.81212 18.1866M18.0987 18.2756L18.187 18.1872M5.72429 5.9012L5.81267 5.81282M12.2497 3.25C12.2497 3.38807 12.1378 3.5 11.9997 3.5C11.8616 3.5 11.7497 3.38807 11.7497 3.25C11.7497 3.11193 11.8616 3 11.9997 3C12.1378 3 12.2497 3.11193 12.2497 3.25ZM12.2492 20.75C12.2492 20.8881 12.1373 21 11.9992 21C11.8611 21 11.7492 20.8881 11.7492 20.75C11.7492 20.6119 11.8611 20.5 11.9992 20.5C12.1373 20.5 12.2492 20.6119 12.2492 20.75ZM20.75 12.25C20.6119 12.25 20.5 12.1381 20.5 12C20.5 11.8619 20.6119 11.75 20.75 11.75C20.8881 11.75 21 11.8619 21 12C21 12.1381 20.8881 12.25 20.75 12.25ZM3.25 12.25C3.11193 12.25 3 12.1381 3 12C3 11.8619 3.11193 11.75 3.25 11.75C3.38807 11.75 3.5 11.8619 3.5 12C3.5 12.1381 3.38807 12.25 3.25 12.25ZM18.3636 5.98937C18.266 6.087 18.1077 6.087 18.01 5.98937C17.9124 5.89174 17.9124 5.73345 18.01 5.63582C18.1077 5.53819 18.266 5.53819 18.3636 5.63582C18.4612 5.73345 18.4612 5.89174 18.3636 5.98937ZM5.9889 18.3634C5.89127 18.461 5.73297 18.461 5.63534 18.3634C5.53771 18.2658 5.53771 18.1075 5.63534 18.0099C5.73297 17.9122 5.89127 17.9122 5.9889 18.0099C6.08653 18.1075 6.08653 18.2658 5.9889 18.3634ZM18.0103 18.364C17.9126 18.2663 17.9126 18.108 18.0103 18.0104C18.1079 17.9128 18.2662 17.9128 18.3638 18.0104C18.4614 18.108 18.4614 18.2663 18.3638 18.364C18.2662 18.4616 18.1079 18.4616 18.0103 18.364ZM5.6359 5.98959C5.53827 5.89196 5.53827 5.73367 5.6359 5.63604C5.73353 5.53841 5.89182 5.53841 5.98945 5.63604C6.08708 5.73367 6.08708 5.89196 5.98945 5.98959C5.89182 6.08722 5.73353 6.08722 5.6359 5.98959Z" />
    </>
  ),
  image: (
    <>
      <circle cx="7.5" cy="7.5" r="1.5" />
      <path d="M2.5 12C2.5 7.52166 2.5 5.28249 3.89124 3.89124C5.28249 2.5 7.52166 2.5 12 2.5C16.4783 2.5 18.7175 2.5 20.1088 3.89124C21.5 5.28249 21.5 7.52166 21.5 12C21.5 16.4783 21.5 18.7175 20.1088 20.1088C18.7175 21.5 16.4783 21.5 12 21.5C7.52166 21.5 5.28249 21.5 3.89124 20.1088C2.5 18.7175 2.5 16.4783 2.5 12Z" />
      <path d="M5 21C9.37246 15.775 14.2741 8.88406 21.4975 13.5424" />
    </>
  ),
};

function isBackdropValue(value: string): value is BackdropValue {
  return value === "dark" || value === "light" || value === "image";
}

/**
 * One segment's face: the backdrop's icon, with its name kept where a screen
 * reader and the hover tooltip can reach it — the same treatment the site's
 * light/dark switcher gives its sun and moon.
 */
function iconLabel(value: BackdropValue, label: string): ReactNode {
  return (
    <span
      title={`${label} backdrop`}
      style={{ display: "inline-flex", alignItems: "center", justifyContent: "center" }}
    >
      <svg
        width={17}
        height={17}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        {GLYPHS[value]}
      </svg>
      <span className="gl-sr-only">{label}</span>
    </span>
  );
}

/**
 * A SegmentedControl fixed to the three backdrops a template can sit on:
 * dark graphite, broken white, and the image backdrop. The segments carry
 * icons instead of text — moon, sun and image, as the site's light/dark
 * switcher does — on the same glass pill, with the thumb marking the active
 * backdrop. A thin typed wrapper: the thumb, lens and glass all come from
 * SegmentedControl unchanged.
 */
export function BackdropSwitcher<TValue extends string = BackdropValue>({
  items,
  value,
  defaultValue,
  onValueChange,
  className,
  style,
  ...props
}: BackdropSwitcherProps<TValue>): JSX.Element {
  // No default in the destructure: the default items are BackdropValue-typed
  // and are only used when the caller passes no items, in which case TValue
  // is BackdropValue; a generic default would not typecheck.
  const resolvedItems = (items ?? defaultBackdropItems).map((item) =>
    isBackdropValue(item.value) && typeof item.label === "string"
      ? { ...item, label: iconLabel(item.value, item.label) }
      : item,
  );
  return (
    <SegmentedControl
      {...props}
      className={className ? `gl-backdrop-switcher ${className}` : "gl-backdrop-switcher"}
      // 34px segments, the height of the site's light/dark switcher button;
      // a caller's own style still wins over this default.
      style={{ "--gl-tab-height": "34px", ...style } as CSSProperties}
      items={resolvedItems}
      value={value}
      defaultValue={defaultValue}
      onValueChange={
        onValueChange ? (next) => onValueChange(next as TValue) : undefined
      }
    />
  );
}
