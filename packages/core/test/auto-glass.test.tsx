import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { watchGlass } from "../src/internal/auto-glass";

describe("auto glass sweep", () => {
  let stop: (() => void) | null = null;

  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(120);
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(60);
  });

  afterEach(() => {
    stop?.();
    stop = null;
    vi.restoreAllMocks();
    document.body.innerHTML = "";
  });

  it.each([
    ["desktop Chrome", "Mozilla/5.0 (Macintosh) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36"],
    ["Safari", "Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15"],
    ["Firefox", "Mozilla/5.0 (Macintosh) Firefox/140.0"],
  ])("attaches reference glass to a plain .gl-glass in %s", async (_, userAgent) => {
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue(userAgent);
    const { container } = render(<div className="gl-glass" style={{ width: 120, height: 60 }} />);
    stop = watchGlass();
    await vi.waitFor(
      () => {
        expect(container.querySelector("[data-glacia-snapshot-holder]")).not.toBeNull();
      },
      { timeout: 5000 },
    );
    const glass = container.querySelector<HTMLElement>(".gl-glass")!;
    expect(glass.dataset.glaciaSnapshot).toBe("sweep");
    expect(glass.hasAttribute("data-glass-host")).toBe(true);
  });

  it("leaves flat glass alone", async () => {
    const { container } = render(
      <div className="gl-glass" data-flat="" style={{ width: 120, height: 60 }} />,
    );
    stop = watchGlass();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    expect(container.querySelector("[data-glacia-snapshot-holder]")).toBeNull();
    expect(container.querySelector(".gl-glass")!.hasAttribute("data-glass-host")).toBe(false);
  });

  it("does not double-attach component-owned glass", async () => {
    const { container } = render(
      <div
        className="gl-glass gl-card"
        data-glass-host=""
        data-glacia-snapshot="component"
        style={{ width: 120, height: 60 }}
      />,
    );
    stop = watchGlass();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    expect(container.querySelector("[data-glacia-snapshot-holder]")).toBeNull();
  });
});
