import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { Slider, Switch, TabBar } from "../src";
import { dialControlOptics, sliderOptics } from "../src/internal/snapshot/controls-glass/physics";

beforeEach(() => {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (query: string) =>
      ({ matches: query.includes("reduce"), addEventListener() {}, removeEventListener() {} }) as never,
  );
});

afterEach(() => {
  vi.restoreAllMocks();
});

const pointer = { pointerId: 1, pointerType: "mouse", isPrimary: true, button: 0, clientX: 10, clientY: 12 };

test("switch draws its glass knob on canvas and toggles on press", () => {
  const { container } = render(<Switch aria-label="Wi-Fi" />);
  const toggle = screen.getByRole("switch");
  expect(container.querySelector("canvas")).not.toBeNull();
  fireEvent.pointerDown(toggle, pointer);
  fireEvent.pointerUp(toggle, pointer);
  expect(toggle.getAttribute("aria-checked")).toBe("true");
});

test("slider draws its glass thumb on canvas", () => {
  const { container } = render(<Slider aria-label="Volume" defaultValue={40} />);
  expect(container.querySelector("canvas")).not.toBeNull();
  expect(screen.getByRole("slider")).not.toBeNull();
});

test("tab bar selection is the reference lens highlight", () => {
  const { container } = render(
    <TabBar
      aria-label="Range"
      defaultValue="day"
      items={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }]}
    />,
  );
  const bar = container.querySelector<HTMLElement>(".gl-tab-bar")!;
  expect(bar.dataset.glaciaSnapshot).toBe("component");
  expect(bar.querySelector("[data-glass-highlight]")).not.toBeNull();
  expect(bar.querySelector("canvas")).not.toBeNull();
  fireEvent.click(screen.getByRole("tab", { name: "Week" }));
  expect(screen.getByRole("tab", { name: "Week" }).getAttribute("aria-selected")).toBe("true");
});

test("control optics scale around the dial defaults", () => {
  const atDefaults = dialControlOptics(sliderOptics, { bend: 0.45, dispersion: 0.4, frost: 1, rim: 0.13 });
  expect(atDefaults).toEqual(sliderOptics);
  const doubled = dialControlOptics(sliderOptics, { bend: 0.9, dispersion: 0.8, frost: 2, rim: 0.26 });
  expect(doubled.refraction).toBe(sliderOptics.refraction * 2);
  expect(doubled.dispersion).toBeCloseTo(sliderOptics.dispersion * 2);
  expect(doubled.frostBlur).toBe(sliderOptics.frostBlur * 2);
  expect(doubled.rimIntensity).toBeCloseTo(sliderOptics.rimIntensity * 2);
});
