import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import { GlassTabs, Tabs, TabsContent, TabsList, TabsTrigger } from "../src/tabs";

describe("Tabs (reference GlassTabs)", () => {
  it("compound form switches panels", () => {
    render(
      <Tabs defaultValue="day">
        <TabsList aria-label="Range">
          <TabsTrigger value="day">Day</TabsTrigger>
          <TabsTrigger value="week">Week</TabsTrigger>
        </TabsList>
        <TabsContent value="day">Day panel</TabsContent>
        <TabsContent value="week">Week panel</TabsContent>
      </Tabs>,
    );
    expect(screen.getByText("Day panel")).toBeTruthy();
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Week" }), { button: 0 });
    expect(screen.getByText("Week panel")).toBeTruthy();
  });

  it("track is a glass host with the lens first and no scrollable strip", () => {
    const { container } = render(
      <Tabs defaultValue="day">
        <TabsList aria-label="Range">
          <TabsTrigger value="day">Day</TabsTrigger>
          <TabsTrigger value="week">Week</TabsTrigger>
        </TabsList>
      </Tabs>,
    );
    const list = container.querySelector(".gl-tabs-list")!;
    expect(list.hasAttribute("data-glass-host")).toBe(true);
    expect(list.getAttribute("data-size")).toBe("md");
    // The lens canvas is the track's first child, as in the reference.
    expect(list.firstElementChild?.tagName).toBe("CANVAS");
    // Selected item carries the flat highlight the lens travels from.
    expect(screen.getByRole("tab", { name: "Day" }).querySelector("[data-glass-highlight]")).not.toBeNull();
  });

  it("GlassTabs options form: radiogroup, arrows, hidden form radio", () => {
    function Demo() {
      const [value, setValue] = useState<"day" | "week" | "month">("week");
      return (
        <GlassTabs
          aria-label="Range"
          name="range"
          value={value}
          onValueChange={setValue}
          options={[
            { value: "day", label: "Day" },
            { value: "week", label: "Week" },
            { value: "month", label: "Month" },
          ]}
        />
      );
    }
    const { container } = render(<Demo />);
    const week = screen.getByRole("radio", { name: "Week" });
    expect(week.getAttribute("aria-checked")).toBe("true");
    fireEvent.click(screen.getByRole("radio", { name: "Month" }));
    expect(screen.getByRole("radio", { name: "Month" }).getAttribute("aria-checked")).toBe("true");
    fireEvent.keyDown(container.querySelector(".gl-tabs-list")!, { key: "ArrowLeft" });
    expect(screen.getByRole("radio", { name: "Week" }).getAttribute("aria-checked")).toBe("true");
    const radios = container.querySelectorAll<HTMLInputElement>('input[type="radio"][name="range"]');
    expect(radios.length).toBe(3);
    expect([...radios].find((r) => r.checked)?.value).toBe("week");
  });
});
