import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

import { NavigationTabs, TabBar } from "../src";

const items = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

test("selects tabs by click", () => {
  const onValueChange = vi.fn();
  render(<TabBar aria-label="Range" items={items} defaultValue="day" onValueChange={onValueChange} />);
  expect(screen.getByRole("tablist", { name: "Range" })).toBeTruthy();
  fireEvent.click(screen.getByRole("tab", { name: "Month" }));
  expect(onValueChange).toHaveBeenLastCalledWith("month");
  expect(screen.getByRole("tab", { name: "Month" }).getAttribute("aria-selected")).toBe("true");
});

test("moves between tabs with arrow keys, Home and End", () => {
  render(<TabBar aria-label="Range" items={items} defaultValue="week" />);
  const week = screen.getByRole("tab", { name: "Week" });
  week.focus();
  fireEvent.keyDown(week, { key: "ArrowRight" });
  expect(screen.getByRole("tab", { name: "Month" }).getAttribute("aria-selected")).toBe("true");
  expect(document.activeElement).toBe(screen.getByRole("tab", { name: "Month" }));
  fireEvent.keyDown(document.activeElement!, { key: "Home" });
  expect(screen.getByRole("tab", { name: "Day" }).getAttribute("aria-selected")).toBe("true");
  fireEvent.keyDown(document.activeElement!, { key: "End" });
  expect(screen.getByRole("tab", { name: "Month" }).getAttribute("aria-selected")).toBe("true");
});

test("href items are navigation links with aria-current", () => {
  const onValueChange = vi.fn();
  render(
    <TabBar
      aria-label="Range"
      items={items.map((item) => ({ ...item, href: `#${item.value}` }))}
      defaultValue="day"
      onValueChange={onValueChange}
    />,
  );
  expect(screen.getByRole("navigation", { name: "Range" })).toBeTruthy();
  const month = screen.getByRole("link", { name: "Month" });
  month.addEventListener("click", (event) => event.preventDefault());
  fireEvent.click(month);
  expect(onValueChange).toHaveBeenCalledWith("month");
  expect(month.getAttribute("aria-current")).toBe("page");
});

test("modified link clicks belong to the browser", () => {
  const onValueChange = vi.fn();
  render(
    <NavigationTabs
      aria-label="Main"
      items={items.map((item) => ({ ...item, href: `#${item.value}` }))}
      defaultValue="day"
      onValueChange={onValueChange}
    />,
  );
  const month = screen.getByRole("link", { name: "Month" });
  month.addEventListener("click", (event) => event.preventDefault());
  fireEvent.click(month, { metaKey: true });
  expect(onValueChange).not.toHaveBeenCalled();
  expect(month.hasAttribute("aria-current")).toBe(false);
});

test("controlled value stays where the parent puts it", () => {
  const onValueChange = vi.fn();
  render(<TabBar aria-label="Range" items={items} value="day" onValueChange={onValueChange} />);
  fireEvent.click(screen.getByRole("tab", { name: "Month" }));
  expect(onValueChange).toHaveBeenCalledWith("month");
  expect(screen.getByRole("tab", { name: "Day" }).getAttribute("aria-selected")).toBe("true");
});
