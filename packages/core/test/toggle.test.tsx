import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { ButtonGroup, ButtonGroupItem, Toggle } from "../src";

test("toggle flips pressed state and owns its glass", () => {
  const onPressedChange = vi.fn();
  render(
    <Toggle defaultPressed onPressedChange={onPressedChange}>
      Live Photos
    </Toggle>,
  );
  const toggle = screen.getByRole("button", { name: "Live Photos" });
  expect(toggle.getAttribute("aria-pressed")).toBe("true");
  expect(toggle.dataset.state).toBe("on");
  // Component-owned glass: the sweep must not paint over the pressed fill.
  expect(toggle.dataset.glaciaSnapshot).toBe("component");
  fireEvent.click(toggle);
  expect(toggle.getAttribute("aria-pressed")).toBe("false");
  expect(toggle.dataset.state).toBe("off");
  expect(onPressedChange).toHaveBeenCalledWith(false);
});

test("button group items are toolbar buttons with a pressed look", () => {
  render(
    <ButtonGroup aria-label="Range">
      <ButtonGroupItem aria-pressed>Week</ButtonGroupItem>
      <ButtonGroupItem>Month</ButtonGroupItem>
    </ButtonGroup>,
  );
  const week = screen.getByRole("button", { name: "Week" });
  const month = screen.getByRole("button", { name: "Month" });
  expect(week.getAttribute("aria-pressed")).toBe("true");
  expect(week.style.background).toContain("color-mix");
  expect(month.style.background).toBe("transparent");
});
