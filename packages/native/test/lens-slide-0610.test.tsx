// 0.6.10 fix round — regression tests for the defects the owner caught on
// his iPhone (IMG_6782–IMG_6790), pinned here so they cannot ship again.
//
// - The lens slide math: a percentage translateX is of the lens's OWN width,
//   so the old `(count - 1) * 100 / count %` put the lens between tabs.
// - Toggle / ToggleGroup active states: bold-only was invisible on device.
// - Textarea: text vertically centred, fixed height.
// - Avatar: the status dot anchored to the Glass's inner wrapper, landing on
//   the initials instead of the ring.
//
// The fallback floor is the default branch in this environment (no engine),
// so every render below is also the floor's proof.

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Avatar, SegmentedControl, TabBar, Tabs, Textarea, Toggle, ToggleGroup } from "../src";
import { lensSlideOutputRange, lensSlotLeftPercent } from "../src/internal/motion";

afterEach(() => cleanup());

const FILL_RGB = "rgb(0, 136, 255)";
const ON_TINT_RGB = "rgb(255, 255, 255)";

/**
 * The sliding lens / indicator is the rail's second child: the fallback
 * glass paints its material layer first, then the component's own children.
 */
function lensOf(container: HTMLElement, testID: string): HTMLElement {
  const rail = container.querySelector(`[data-testid="${testID}"]`);
  expect(rail).not.toBeNull();
  const lens = (rail as HTMLElement).children[1] as HTMLElement;
  expect(lens).toBeTruthy();
  return lens;
}

describe("lens slide math (0.6.10)", () => {
  it("slides a full slot per index: the last slot is (count - 1) * 100% of the lens", () => {
    // The old formula divided by count a second time, so the 3rd tab of 3
    // landed at 66.7% of the lens width — between tabs 1 and 2.
    expect(lensSlideOutputRange(3)).toEqual(["0%", "200%"]);
    expect(lensSlideOutputRange(4)).toEqual(["0%", "300%"]);
    expect(lensSlideOutputRange(2)).toEqual(["0%", "100%"]);
    expect(lensSlideOutputRange(1)).toEqual(["0%", "0%"]);
  });

  it("positions a lens by the rail fraction: index 2 of 3 is 66.67%, index 1 of 4 is 25%", () => {
    expect(lensSlotLeftPercent(2, 3)).toBeCloseTo(66.6667, 3);
    expect(lensSlotLeftPercent(1, 4)).toBe(25);
    expect(lensSlotLeftPercent(0, 4)).toBe(0);
    expect(lensSlotLeftPercent(3, 4)).toBe(75);
    expect(lensSlotLeftPercent(9, 3)).toBeCloseTo(66.6667, 3);
  });

  it("Tabs: the 3rd tab's lens sits on the 3rd tab (IMG_6784/6788)", () => {
    const items = [
      { id: "overview", label: "Overview" },
      { id: "details", label: "Details" },
      { id: "reviews", label: "Reviews" },
    ];
    const { container } = render(<Tabs items={items} activeId="reviews" testID="tabs" />);
    const lens = lensOf(container, "tabs");
    // The 4pt rail inset stays, and the slot offset rides on the translate —
    // a translate percentage is of the lens's own width, so slot 2 is 200%.
    expect(lens.style.left).toBe("4px");
    expect(lens.style.width).toBe("33.333333333333336%");
    expect(lens.style.transform).toBe("translateX(200%)");
  });

  it("Tabs: the 1st tab's lens keeps the inset instead of sitting flush to the rail edge", () => {
    const items = [
      { id: "overview", label: "Overview" },
      { id: "details", label: "Details" },
      { id: "reviews", label: "Reviews" },
    ];
    const { container } = render(<Tabs items={items} activeId="overview" testID="tabs" />);
    const lens = lensOf(container, "tabs");
    expect(lens.style.left).toBe("4px");
    expect(lens.style.transform).toBe("translateX(0%)");
  });

  it("TabBar: the 2nd tab's indicator sits on the 2nd tab (IMG_6786)", () => {
    const items = [
      { id: "home", label: "Home" },
      { id: "search", label: "Search" },
      { id: "alerts", label: "Alerts" },
      { id: "profile", label: "Profile" },
    ];
    const { container } = render(
      <TabBar items={items} defaultActiveId="search" testID="bar" />,
    );
    const lens = lensOf(container, "bar");
    expect(lens.style.left).toBe("4px");
    expect(lens.style.width).toBe("25%");
    expect(lens.style.transform).toBe("translateX(100%)");
  });

  it("SegmentedControl: the 3rd segment's thumb sits on the 3rd segment", () => {
    const { container } = render(
      <SegmentedControl segments={["A", "B", "C"]} selectedIndex={2} onChange={() => {}} testID="seg" />,
    );
    const lens = lensOf(container, "seg");
    expect(lens.style.left).toBe("3px");
    expect(lens.style.width).toBe("33.333333333333336%");
    expect(lens.style.transform).toBe("translateX(200%)");
  });
});

describe("Toggle active state (0.6.10, IMG_6790)", () => {
  it("fills with the accent and white text when pressed", () => {
    const { container } = render(
      <Toggle testID="t" pressed accessibilityLabel="Bold">
        B
      </Toggle>,
    );
    const fills = Array.from(container.querySelectorAll("div")).filter(
      (el) => (el as HTMLElement).style.backgroundColor === FILL_RGB,
    );
    expect(fills.length).toBeGreaterThan(0);
    const label = screen.getByText("B");
    expect((label as HTMLElement).style.color).toBe(ON_TINT_RGB);
  });

  it("stays neutral glass when not pressed", () => {
    const { container } = render(
      <Toggle testID="t" accessibilityLabel="Bold">
        B
      </Toggle>,
    );
    const fills = Array.from(container.querySelectorAll("div")).filter(
      (el) => (el as HTMLElement).style.backgroundColor === FILL_RGB,
    );
    expect(fills).toHaveLength(0);
  });

  it("toggles the fill on press", () => {
    const { container } = render(
      <Toggle testID="t" defaultPressed={false} accessibilityLabel="Bold">
        B
      </Toggle>,
    );
    fireEvent.click(screen.getByText("B"));
    const fills = Array.from(container.querySelectorAll("div")).filter(
      (el) => (el as HTMLElement).style.backgroundColor === FILL_RGB,
    );
    expect(fills.length).toBeGreaterThan(0);
  });
});

describe("ToggleGroup active state (0.6.10)", () => {
  const ITEMS = [
    { value: "a", label: "A" },
    { value: "b", label: "B" },
  ];

  it("fills the selected item blue with white text; the rest stay neutral", () => {
    const { container } = render(<ToggleGroup items={ITEMS} value="b" testID="g" />);
    const fills = Array.from(container.querySelectorAll("div")).filter(
      (el) => (el as HTMLElement).style.backgroundColor === FILL_RGB,
    );
    expect(fills.length).toBeGreaterThan(0);
    expect((screen.getByText("B") as HTMLElement).style.color).toBe(ON_TINT_RGB);
    expect((screen.getByText("A") as HTMLElement).style.color).not.toBe(ON_TINT_RGB);
  });
});

describe("Avatar status dot (0.6.10, IMG_6782)", () => {
  it("anchors the dot to the avatar's outer box, bottom-right, not to the initials", () => {
    const { container } = render(<Avatar name="Mia Chen" size="md" status="online" testID="av" />);
    const outer = container.querySelector('[data-testid="av"]') as HTMLElement;
    expect(outer).not.toBeNull();
    // The dot is the outer box's second child — a sibling of the glass, so
    // its right/bottom are the circle's, not the initials' wrapper.
    expect(outer.children.length).toBe(2);
    const dot = outer.children[1] as HTMLElement;
    expect(dot.style.position).toBe("absolute");
    expect(dot.style.right).toBe("0px");
    expect(dot.style.bottom).toBe("0px");
    // Scaled to the avatar: md is 36pt, so the dot is ~9.4pt across.
    expect(parseFloat(dot.style.width)).toBeCloseTo(9.36, 1);
    // The glass still holds only the initials.
    expect(outer.children[0].textContent).toBe("MC");
  });
});

describe("Textarea top alignment (0.6.10, IMG_6789)", () => {
  it("keeps the rows height and top-aligns the field", () => {
    const { container } = render(<Textarea value="" rows={5} placeholder="Tell us more" />);
    const field = container.querySelector("textarea") as HTMLTextAreaElement;
    expect(field).not.toBeNull();
    expect(field.rows).toBe(5);
    // The field's wrapper stacks from the top, not the centre.
    const wrapper = field.parentElement as HTMLElement;
    expect(wrapper.style.justifyContent).toBe("flex-start");
    // The rows-derived minimum height (22 * 5 + 20) is on the container.
    const box = Array.from(container.querySelectorAll("div")).find(
      (el) => (el as HTMLElement).style.minHeight === "130px",
    );
    expect(box).toBeTruthy();
  });
});
