import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, test, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { SegmentedControl } from "../src";

afterEach(() => vi.restoreAllMocks());

const items = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

test("is a group of radios, one checked, chosen by click", () => {
  const onValueChange = vi.fn();
  render(<SegmentedControl aria-label="Range" items={items} defaultValue="day" onValueChange={onValueChange} />);
  expect(screen.getByRole("radiogroup", { name: "Range" })).toBeTruthy();
  expect(screen.getAllByRole("radio").map((radio) => radio.getAttribute("aria-checked"))).toEqual(["true", "false", "false"]);

  fireEvent.click(screen.getByRole("radio", { name: "Month" }));
  expect(onValueChange).toHaveBeenLastCalledWith("month");
  expect(screen.getByRole("radio", { name: "Month" }).getAttribute("aria-checked")).toBe("true");
});

test("moves the choice with arrow keys, keeping one segment in the tab order", () => {
  render(<SegmentedControl aria-label="Range" items={items} defaultValue="week" />);
  expect(screen.getAllByRole("radio").map((radio) => radio.tabIndex)).toEqual([-1, 0, -1]);

  fireEvent.keyDown(screen.getByRole("radio", { name: "Week" }), { key: "ArrowRight" });
  expect(screen.getByRole("radio", { name: "Month" }).getAttribute("aria-checked")).toBe("true");
  expect(document.activeElement).toBe(screen.getByRole("radio", { name: "Month" }));
  expect(screen.getAllByRole("radio").map((radio) => radio.tabIndex)).toEqual([-1, -1, 0]);
});

test("is the bottom-nav glass pill: stacked icon+label, lens highlight", () => {
  const { container } = render(
    <SegmentedControl aria-label="Main" defaultValue="home" items={[
      { value: "home", label: "Home", icon: <svg data-testid="home-icon" /> },
      { value: "docs", label: "Components", icon: <svg /> },
    ]} />,
  );
  const control = container.querySelector(".gl-segmented")!;
  expect(control.getAttribute("data-glass-host")).not.toBeNull();
  expect(screen.getByTestId("home-icon")).toBeTruthy();
  expect(screen.getByRole("radio", { name: "Home" }).querySelector("[data-glass-highlight]")).not.toBeNull();
  expect(screen.getByRole("radio", { name: "Components" }).querySelector("[data-glass-highlight]")).toBeNull();
});
