import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const css = readFileSync(resolve(__dirname, "../src/styles.css"), "utf-8");

function rule(selector: string, from = 0): string {
  const match = new RegExp(`\\n${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} ?\\{`).exec(css.slice(from));
  const start = match ? from + match.index : -1;
  if (start === -1) throw new Error(`no rule for ${selector}`);
  return css.slice(start, css.indexOf("}", start) + 1);
}

function inMedia(query: string, selector: string): boolean {
  const start = css.indexOf(`@media ${query}`);
  expect(start, query).toBeGreaterThan(-1);
  // Scan to the end of that media block.
  let depth = 0;
  let end = start;
  for (let i = css.indexOf("{", start); i < css.length; i++) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}") {
      depth--;
      if (depth === 0) {
        end = i;
        break;
      }
    }
  }
  return css.slice(start, end).includes(selector);
}

// Each of these five had no responsive rule at all, so a narrow screen simply
// cut them off.
describe("Responsive behaviour", () => {
  describe("tabs", () => {
    it("never scrolls the tab track on either axis", () => {
      // Reference GlassTabs: the lens canvas paints past the track while
      // travelling; a scrollable track made the tab texts scroll on Y.
      const list = rule(".gl-tabs-list");
      expect(list).toContain("max-width:100%");
      expect(list).toContain("overflow:visible");
      expect(list).not.toContain("overflow-x: auto");
    });

    it("keeps every trigger on one line, shrinking instead of clipping", () => {
      const trigger = rule(".gl-tabs-list .gl-tabs-trigger");
      expect(trigger).toContain("white-space:nowrap");
      expect(trigger).toContain("flex:0 1 auto");
      expect(trigger).toContain("min-width:0");
    });
  });

  describe("tab bar", () => {
    it("never grows past the viewport", () => {
      const bar = rule(".gl-tab-bar");
      expect(bar).toContain("max-width: 100%");
    });
  });

  describe("message", () => {
    it("does not leave a phone's bubbles at 82% of a narrow screen", () => {
      expect(inMedia("(max-width: 560px)", ".gl-message")).toBe(true);
      expect(css).toContain("overflow-wrap: anywhere");
    });

    it("is capped on a wide screen too", () => {
      expect(rule(".gl-message")).toContain("max-width: min(82%, 42rem)");
    });
  });

  describe("menu", () => {
    it("cannot be wider than the screen", () => {
      expect(rule(".gl-menu-card")).toContain("max-width: calc(100vw - 16px)");
    });
  });
});
