import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, expect, test, vi } from "vitest";

import {
  Button,
  ButtonGroup,
  ButtonGroupItem,
  Card,
  GLASS_DIAL_DEFAULTS,
  Glass,
  GlassProvider,
  SearchField,
  SegmentedControl,
  TabBar,
  setGlassDials,
} from "../src";

afterEach(() => {
  cleanup();
  document.documentElement.removeAttribute("style");
  vi.restoreAllMocks();
});

test("dial defaults are Bend 0.45, Dispersion 0.40, Frost 1px, Rim 0.13", () => {
  expect(GLASS_DIAL_DEFAULTS).toEqual({ bend: 0.45, dispersion: 0.4, frost: 1, rim: 0.13 });
});

test("renders a glass surface and forwards its ref", () => {
  const ref = createRef<HTMLDivElement>();
  render(<Glass ref={ref} className="card" data-testid="glass" />);
  expect(ref.current?.className).toBe("gl-glass card");
  expect(ref.current?.dataset.surface).toBe("panel");
});

test("flat glass opts out of the engine", () => {
  render(<Glass flat data-testid="glass" />);
  const glass = screen.getByTestId("glass");
  expect(glass.classList.contains("gl-glass-flat")).toBe(true);
  expect(glass.hasAttribute("data-flat")).toBe(true);
});

test("per-component dials land as CSS variables on the host", () => {
  render(
    <>
      <Glass data-testid="glass" dials={{ bend: 0.9, frost: 4 }} />
      <Button dials={{ rim: 0.5 }}>Continue</Button>
      <Card dials={{ dispersion: 0.8 }}>Card</Card>
    </>,
  );
  const glass = screen.getByTestId("glass");
  expect(glass.style.getPropertyValue("--gl-glass-bend")).toBe("0.9");
  expect(glass.style.getPropertyValue("--gl-glass-frost")).toBe("4");
  expect(glass.style.getPropertyValue("--gl-blur")).toBe("4px");
  expect(screen.getByRole("button", { name: "Continue" }).style.getPropertyValue("--gl-rim-shine")).toBe("0.5");
  expect(screen.getByText("Card").style.getPropertyValue("--gl-glass-dispersion")).toBe("0.8");
});

test("GlassProvider scopes dials without layout", () => {
  const { container } = render(
    <GlassProvider dials={{ bend: 1.2, rim: 0.2 }}>
      <Glass data-testid="glass" />
    </GlassProvider>,
  );
  const wrapper = container.querySelector<HTMLElement>("[data-glacia-glass-provider]")!;
  expect(wrapper.style.display).toBe("contents");
  expect(wrapper.style.getPropertyValue("--gl-glass-bend")).toBe("1.2");
  expect(wrapper.style.getPropertyValue("--gl-rim-shine")).toBe("0.2");
});

test("setGlassDials writes page variables and fires the update event", () => {
  const seen = vi.fn();
  window.addEventListener("glacia:glass-update", seen);
  const next = setGlassDials({ bend: 0.9, frost: 3 });
  window.removeEventListener("glacia:glass-update", seen);
  expect(next).toEqual({ bend: 0.9, dispersion: 0.4, frost: 3, rim: 0.13 });
  const root = document.documentElement;
  expect(root.style.getPropertyValue("--gl-glass-bend")).toBe("0.9");
  expect(root.style.getPropertyValue("--gl-glass-frost")).toBe("3");
  expect(root.style.getPropertyValue("--gl-blur")).toBe("3px");
  expect(seen).toHaveBeenCalledOnce();
});

test.each([
  ["desktop Chrome", "Mozilla/5.0 (Macintosh) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36"],
  ["Safari", "Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15"],
  ["Firefox", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:140.0) Gecko/20100101 Firefox/140.0"],
])("in %s every copied component owns reference glass", (_, userAgent) => {
  vi.spyOn(navigator, "userAgent", "get").mockReturnValue(userAgent);
  const { container } = render(
    <div>
      <Button>Continue</Button>
      <Card>Card</Card>
      <SearchField aria-label="Search" />
      <SegmentedControl
        aria-label="View"
        defaultValue="a"
        items={[{ value: "a", label: "A" }, { value: "b", label: "B" }]}
      />
      <ButtonGroup aria-label="Actions">
        <ButtonGroupItem>Archive</ButtonGroupItem>
      </ButtonGroup>
      <TabBar
        aria-label="Range"
        defaultValue="day"
        items={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }]}
      />
    </div>,
  );
  const hosts = container.querySelectorAll('[data-glacia-snapshot="component"]');
  expect(hosts.length).toBeGreaterThanOrEqual(6);
  for (const host of hosts) expect(host.hasAttribute("data-glass-host")).toBe(true);
  // No old exact-tier classes or SVG filters anywhere.
  expect(container.querySelector("filter")).toBeNull();
  expect(screen.getByRole("button", { name: "Continue" }).classList.contains("gl-glass")).toBe(false);
});
