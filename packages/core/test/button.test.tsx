import { act, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { expect, test } from "vitest";

import { Button } from "../src";

test("renders a labelled button", () => {
  render(<Button>Continue</Button>);
  const button = screen.getByRole("button", { name: "Continue" });
  expect(button.getAttribute("type")).toBe("button");
  expect(button.hasAttribute("data-icon")).toBe(false);
});

test("is round with only an icon", () => {
  render(<Button icon={<svg />} aria-label="Share" />);
  expect(screen.getByRole("button", { name: "Share" }).dataset.icon).toBe("only");
});

test("forwards its ref and props", () => {
  const ref = createRef<HTMLButtonElement>();
  render(<Button ref={ref} className="extra" disabled>Save</Button>);
  expect(ref.current).toBe(screen.getByRole("button"));
  expect(ref.current?.className).toContain("gl-button extra");
  expect(ref.current?.disabled).toBe(true);
});

test("marks its variant and destructive role", () => {
  render(
    <>
      <Button>Glass</Button>
      <Button variant="filled" destructive>Delete</Button>
    </>,
  );
  const glass = screen.getByRole("button", { name: "Glass" });
  const remove = screen.getByRole("button", { name: "Delete" });
  expect(glass.hasAttribute("data-variant")).toBe(false);
  expect(glass.hasAttribute("data-destructive")).toBe(false);
  expect(remove.dataset.variant).toBe("filled");
  expect(remove.dataset.destructive).toBe("");
});

test("takes a custom tint", () => {
  render(<Button variant="filled" tint="#ff8d28">Order</Button>);
  const button = screen.getByRole("button", { name: "Order" });
  expect(button.hasAttribute("data-tint")).toBe(true);
  expect(button.style.getPropertyValue("--gl-tint")).toBe("#ff8d28");
});

test("reference material, tint cover, size and pull props", () => {
  render(
    <>
      <Button size="lg" tint={0.5}>Half</Button>
      <Button size="xl" material="tinted" style={{ background: "#059669", color: "#fff" }}>xl</Button>
      <Button pull={false}>Stays put</Button>
    </>,
  );
  const half = screen.getByRole("button", { name: "Half" });
  expect(half.dataset.material).toBe("clear");
  expect(half.dataset.size).toBe("lg");
  expect(half.hasAttribute("data-tint")).toBe(true);
  const xl = screen.getByRole("button", { name: "xl" });
  expect(xl.dataset.material).toBe("tinted");
  expect(xl.dataset.size).toBe("xl");
  expect(screen.getByRole("button", { name: "Stays put" }).dataset.pull).toBe("false");
});

test("icon position end", () => {
  render(<Button icon={<svg />} iconPosition="end">Next</Button>);
  expect(screen.getByRole("button", { name: "Next" }).dataset.iconPosition).toBe("end");
});

test("asChild renders glass on the child element", () => {
  render(
    <Button asChild>
      <a href="/docs">Read the docs</a>
    </Button>,
  );
  const link = screen.getByRole("link", { name: "Read the docs" });
  expect(link.className).toContain("gl-button");
  expect(link.getAttribute("href")).toBe("/docs");
});

test("promise onClick stays pending until it settles", async () => {
  let settle: () => void = () => {};
  const onClick = () => new Promise<void>((resolve) => { settle = resolve; });
  render(<Button onClick={onClick}>Save</Button>);
  const button = screen.getByRole("button", { name: "Save" }) as HTMLButtonElement;
  act(() => { button.click(); });
  expect(button.disabled).toBe(true);
  expect(button.getAttribute("aria-busy")).toBe("true");
  await act(async () => { settle(); });
  expect(button.disabled).toBe(false);
});
