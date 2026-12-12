import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, waitFor } from "@testing-library/react";

import { TimePicker } from "../src";

// The reported bugs were (1) the wheels spin forever without being touched and
// (2) picking a value never reaches onChange. Both came from one feedback loop:
// a scroll event set state, which scrolled the wheel again, which fired scroll.
//
// The wheels are now looping drums, not scroll containers: only a window of
// rows around the centre is rendered (the centre row carries
// .gl-time-column-selected and sits exactly in the highlight box), and a
// gesture reports through onChange once, when the drum settles on a row —
// so interaction tests wait for that settle instead of reading a scrollTop.

function wheels(container: HTMLElement) {
  return Array.from(container.querySelectorAll(".gl-time-column-scroll")) as HTMLElement[];
}

function rows(wheel: HTMLElement) {
  return Array.from(wheel.querySelectorAll(".gl-time-column-item")) as HTMLElement[];
}

function selectedTexts(container: HTMLElement) {
  return Array.from(container.querySelectorAll(".gl-time-column-selected")).map(
    (el) => el.textContent,
  );
}

/** The rendered row `offset` rows from the centre (positive is below it). */
function rowFromCentre(wheel: HTMLElement, offset: number) {
  const items = rows(wheel);
  const centre = items.findIndex((el) => el.classList.contains("gl-time-column-selected"));
  return items[centre + offset]!;
}

describe("TimePicker", () => {
  it("shows the value it was given", () => {
    const { container } = render(<TimePicker value="2:05 PM" />);
    const selected = Array.from(container.querySelectorAll(".gl-time-column-selected")) as HTMLElement[];
    expect(selected.map((el) => el.textContent)).toEqual(["2", "05", "PM"]);
    // Centred exactly in the highlight box on first paint, not spun there.
    expect(selected.map((el) => el.style.transform)).toEqual([
      "translateY(0px)",
      "translateY(0px)",
      "translateY(0px)",
    ]);
  });

  it("does not report a change on mount", () => {
    // Spontaneous spinning showed up as a stream of changes with no input.
    const onChange = vi.fn();
    render(<TimePicker value="9:41 AM" onChange={onChange} />);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("selects a clicked minute and reports it once", async () => {
    const onChange = vi.fn();
    const { container } = render(<TimePicker value="9:41 AM" onChange={onChange} />);
    const [, minuteWheel] = wheels(container);

    // Only the window around the centre is rendered: 38–44 around 41.
    expect(rows(minuteWheel!).map((el) => el.textContent)).toEqual([
      "38",
      "39",
      "40",
      "41",
      "42",
      "43",
      "44",
    ]);
    const item = rowFromCentre(minuteWheel!, 3);
    expect(item.textContent).toBe("44");
    fireEvent.click(item);

    // Reported exactly once, when the drum settles — not once per frame.
    await waitFor(() => expect(onChange).toHaveBeenCalledWith("9:44 AM"));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(selectedTexts(container)).toEqual(["9", "44", "AM"]);
  });

  it("keeps the hour when the minute wheel is wheeled", async () => {
    const onChange = vi.fn();
    const { container } = render(<TimePicker value="3:00 PM" onChange={onChange} />);
    const [, minuteWheel] = wheels(container);
    // Fifteen rows of mouse wheel: 15 * ROW_HEIGHT of deltaY.
    fireEvent.wheel(minuteWheel!, { deltaY: 15 * 40 });

    // The wheel debounces, then settles and reports once.
    await waitFor(() => expect(onChange).toHaveBeenCalledWith("3:15 PM"));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("moves one row when dragged one row and released", async () => {
    const onChange = vi.fn();
    const { container } = render(<TimePicker value="9:41 AM" onChange={onChange} />);
    const [, minuteWheel] = wheels(container);

    fireEvent.pointerDown(minuteWheel!, { pointerId: 1, clientY: 100 });
    // Dragging up one row height (40px) brings the next minute to centre.
    fireEvent.pointerMove(minuteWheel!, { pointerId: 1, clientY: 60 });
    // Hold still before releasing, so this is a placement, not a flick.
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 120));
    });
    fireEvent.pointerUp(minuteWheel!, { pointerId: 1, clientY: 60 });

    await waitFor(() => expect(onChange).toHaveBeenCalledWith("9:42 AM"));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("switches AM and PM without moving the hour number", async () => {
    const onChange = vi.fn();
    const { container } = render(<TimePicker value="9:41 AM" onChange={onChange} />);
    const periodWheel = wheels(container)[2]!;
    // The row below the centred AM is PM (the drum loops, so rows repeat).
    const item = rowFromCentre(periodWheel, 1);
    expect(item.textContent).toBe("PM");
    fireEvent.click(item);
    await waitFor(() => expect(onChange).toHaveBeenCalledWith("9:41 PM"));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(selectedTexts(container)).toEqual(["9", "41", "PM"]);
  });

  it("turns 12 AM into midnight and 12 PM into noon", async () => {
    const onChange = vi.fn();
    const { container, rerender } = render(<TimePicker value="12:00 AM" onChange={onChange} />);
    expect(selectedTexts(container)).toEqual(["12", "00", "AM"]);

    rerender(<TimePicker value="12:00 PM" onChange={onChange} />);
    // The period drum rolls to the new value; the hour stays 12.
    await waitFor(() => expect(selectedTexts(container)).toEqual(["12", "00", "PM"]));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("honours minuteStep for a five-minute wheel", async () => {
    const onChange = vi.fn();
    const { container } = render(
      <TimePicker value="9:00 AM" minuteStep={5} onChange={onChange} />,
    );
    const minuteWheel = wheels(container)[1]!;
    // The window wraps below 00 instead of ending there.
    expect(rows(minuteWheel).map((el) => el.textContent)).toEqual([
      "45",
      "50",
      "55",
      "00",
      "05",
      "10",
      "15",
    ]);
    const item = rowFromCentre(minuteWheel, 3);
    expect(item.textContent).toBe("15");
    fireEvent.click(item);
    await waitFor(() => expect(onChange).toHaveBeenCalledWith("9:15 AM"));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("settles instead of spinning on its own", async () => {
    // The reported bug: wheels spun forever untouched. A cleanup loop showed up
    // as an unbounded stream of onChange calls; a settled picker reports none.
    const onChange = vi.fn();
    const { container } = render(<TimePicker value="9:41 AM" onChange={onChange} />);

    await new Promise((resolve) => setTimeout(resolve, 400));

    expect(onChange).not.toHaveBeenCalled();
    // Nothing moved the wheels either.
    expect(selectedTexts(container)).toEqual(["9", "41", "AM"]);
  });

  it("does not loop when it is given a new value", async () => {
    const onChange = vi.fn();
    const { container, rerender } = render(<TimePicker value="9:41 AM" onChange={onChange} />);
    rerender(<TimePicker value="6:20 PM" onChange={onChange} />);
    await waitFor(() => expect(selectedTexts(container)).toEqual(["6", "20", "PM"]));
    await new Promise((resolve) => setTimeout(resolve, 300));
    // The parent set the value; the picker must not answer with a change.
    expect(onChange).not.toHaveBeenCalled();
  });

  it("moves with the arrow keys", async () => {
    const onChange = vi.fn();
    const { container } = render(<TimePicker value="9:41 AM" onChange={onChange} />);
    const [hourWheel] = wheels(container);
    fireEvent.keyDown(hourWheel!, { key: "ArrowDown" });
    await waitFor(() => expect(onChange).toHaveBeenCalledWith("10:41 AM"));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("carries minutes past 59 into the hour and flips the period", async () => {
    const onChange = vi.fn();
    const { container } = render(<TimePicker value="11:59 AM" onChange={onChange} />);
    const [, minuteWheel] = wheels(container);
    fireEvent.keyDown(minuteWheel!, { key: "ArrowDown" });
    await waitFor(() => expect(onChange).toHaveBeenCalledWith("12:00 PM"));
    expect(onChange).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(selectedTexts(container)).toEqual(["12", "00", "PM"]));
  });

  it("flips AM to PM when the hour wheel rolls 11 to 12", async () => {
    const onChange = vi.fn();
    const { container } = render(<TimePicker value="11:41 AM" onChange={onChange} />);
    const [hourWheel] = wheels(container);
    fireEvent.keyDown(hourWheel!, { key: "ArrowDown" });
    await waitFor(() => expect(onChange).toHaveBeenCalledWith("12:41 PM"));
    expect(onChange).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(selectedTexts(container)).toEqual(["12", "41", "PM"]));
  });

  it("formats 24-hour values when twelveHour is off", () => {
    const { container } = render(<TimePicker value="17:30" twelveHour={false} />);
    expect(selectedTexts(container)).toEqual(["17", "30"]);
    expect(wheels(container)).toHaveLength(2);
  });
});
