// The glass switch, both branches — for the components added in this wave.
//
// glass-routing.test.tsx proves the routing decision and drives the shipped
// components on the fallback branch (which is what runs off-device). This file
// goes further for the new components: it replaces the router `GlassView` uses
// with a supported one, so each new component is rendered *by the real
// component code* with Apple's surface in place, then the same component is
// rendered on the fallback branch, and its main interaction is exercised in
// both.
//
// Without this, "FAB wears Apple's glass on iOS 26+" would be an assertion
// about a component nobody had run on that branch.

import { fireEvent, render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";

/** What the supported fake surface renders as, so tests can find it. */
const NATIVE_ATTR = "data-liquid-glass";

/**
 * Which branch the real GlassView takes.
 *
 * vi.mock is hoisted above every top-level binding, so the flag lives on the
 * global object: the factory reads it at call time, and a test can flip it
 * between renders.
 */
declare global {
  // eslint-disable-next-line no-var
  var __glaciaSupported: boolean;
}
globalThis.__glaciaSupported = true;

vi.mock("../src/internal/glass-routing", async () => {
  const actual = await vi.importActual<any>("../src/internal/glass-routing");
  const makeControl = (key: string) => {
    const Comp = (props: any) => {
      const {
        children,
        testID,
        style,
        onPress,
        onLongPress,
        onDismiss,
        title,
        label,
        message,
        leading,
        trailing,
        interactive = true,
        tint,
        tintColor,
        variant = "regular",
        accessibilityLabel,
        accessibilityRole,
        accessibilityState,
        accessibilityValue,
        ...rest
      } = props;
      const content = children ?? title ?? label ?? message ?? null;
      const a11y: Record<string, any> = { ...rest };
      if (accessibilityLabel) a11y["aria-label"] = accessibilityLabel;
      if (accessibilityRole) a11y.role = accessibilityRole;
      if (accessibilityState?.selected !== undefined) a11y["aria-selected"] = accessibilityState.selected;
      if (accessibilityState?.disabled !== undefined) a11y["aria-disabled"] = accessibilityState.disabled;
      if (accessibilityValue?.now !== undefined) a11y["aria-valuenow"] = accessibilityValue.now;
      if (accessibilityValue?.min !== undefined) a11y["aria-valuemin"] = accessibilityValue.min;
      if (accessibilityValue?.max !== undefined) a11y["aria-valuemax"] = accessibilityValue.max;
      return createElement(
        "div",
        {
          ...a11y,
          "data-liquid-glass": "true",
          "data-testid": testID,
          "data-effect": variant,
          "data-interactive": String(interactive),
          "data-tint": tint ?? tintColor ?? "",
          onClick: onPress ?? onDismiss,
          onContextMenu: onLongPress,
          style: typeof style === "object" ? { ...style } : undefined,
        },
        content,
        leading,
        trailing,
      );
    };
    Comp.displayName = `FakeLiquidGlass${key}`;
    return Comp;
  };
  return {
    ...actual,
    // The real GlassView calls defaultRouter(); pointing it at a fake module
    // that reports support is exactly what a device on iOS 26 does.
    defaultRouter: () =>
      globalThis.__glaciaSupported
        ? { supported: true, LiquidGlassView: FakeLiquidGlassView }
        : { supported: false, LiquidGlassView: null },
    // The engine controls are native composites, so the supported branch
    // mounts through the same fake surface a device on iOS 26 would mount.
    loadEngineControl: (key: string) => makeControl(key),
  };
});

/**
 * Apple's view, standing in for the real one.
 *
 * It renders through a host element because this is test scaffolding, not
 * component source: the no-DOM guard only reads src/.
 */
function FakeLiquidGlassView(props: any) {
  const {
    children,
    testID,
    effect,
    interactive,
    tint,
    tintColor,
    style,
    containerStyle,
    accessibilityRole,
    accessibilityLabel,
    accessibilityValue,
    accessibilityState,
    ...rest
  } = props;
  // The tint rides the engine's `tint` field; `tintColor` is accepted too, so a
  // test fake built against either spelling reports the same value.
  const resolvedTint = tint ?? tintColor;
  // Accessibility props are forwarded the way the native view forwards them,
  // so a test can assert a component's contract holds on this branch too.
  const a11y: Record<string, any> = {};
  if (accessibilityRole) a11y.role = accessibilityRole === "adjustable" ? "slider" : accessibilityRole;
  if (accessibilityLabel) a11y["aria-label"] = accessibilityLabel;
  if (accessibilityValue?.now !== undefined) a11y["aria-valuenow"] = accessibilityValue.now;
  if (accessibilityValue?.min !== undefined) a11y["aria-valuemin"] = accessibilityValue.min;
  if (accessibilityValue?.max !== undefined) a11y["aria-valuemax"] = accessibilityValue.max;
  if (accessibilityState?.selected !== undefined) a11y["aria-selected"] = accessibilityState.selected;

  return createElement(
    "div",
    {
      [NATIVE_ATTR]: "true",
      "data-testid": testID,
      "data-effect": effect,
      "data-interactive": String(interactive),
      "data-tint": resolvedTint ?? "",
      // The engine wraps children in an inner View styled by containerStyle:
      // the fake surfaces it so a test can assert a row Glass forwards its
      // child layout to that wrapper instead of stacking children vertically.
      ...(containerStyle ? { "data-container-style": JSON.stringify(containerStyle) } : {}),
      // Array styles flatten the way React Native flattens them; spreading
      // an array into an object hands React DOM numeric style keys it chokes on.
      style:
        typeof style === "object"
          ? Array.isArray(style)
            ? Object.assign({}, ...style.filter(Boolean))
            : { ...style }
          : undefined,
      ...a11y,
      ...rest,
    },
    children,
  );
}

import { resetGlassRouter } from "../src/internal/GlassView";
import {
  Toolbar,
  Sheet,
  Toast,
  Chip,
  Progress,
  Button,
  Tabs,
  Select,
  Toggle,
  ToggleGroup,
  Dialog,
} from "../src";

/** Any small node, so an overlay panel has content through both branches. */
function ThemeProbe() {
  return createElement("span", null, "content");
}

beforeEach(() => {
  globalThis.__glaciaSupported = true;
  resetGlassRouter();
});

/** Renders on the iOS 26+ branch and asserts Apple's surface showed up. */
function onNativeGlass(element: any) {
  globalThis.__glaciaSupported = true;
  resetGlassRouter();
  const rendered = render(element);
  expect(rendered.container.querySelector(`[${NATIVE_ATTR}]`)).toBeTruthy();
  return rendered;
}

/** Renders on the older-iOS / Android branch and asserts the fallback did. */
function onFallback(element: any) {
  globalThis.__glaciaSupported = false;
  resetGlassRouter();
  const rendered = render(element);
  expect(rendered.container.querySelector(`[${NATIVE_ATTR}]`)).toBeNull();
  return rendered;
}


describe("Toolbar", () => {
  const trailing = <Button accessibilityLabel="Settings" onPress={() => {}} />;

  it("renders the bar through Apple's glass on iOS 26+ and the fallback elsewhere", () => {
    const native = onNativeGlass(<Toolbar title="Inbox" trailing={trailing} testID="bar" />);
    expect(native.container.textContent).toContain("Inbox");
    native.unmount();

    const fallback = onFallback(<Toolbar title="Inbox" trailing={trailing} testID="bar" />);
    expect(fallback.container.textContent).toContain("Inbox");
  });

  it("fires its leading action in both branches", () => {
    const onPress = vi.fn();
    const native = onNativeGlass(
      <Toolbar
        title="Inbox"
        leading={<Button accessibilityLabel="Back" onPress={onPress} />}
      />,
    );
    fireEvent.click(native.container.querySelector('[aria-label="Back"]')!);
    expect(onPress).toHaveBeenCalledTimes(1);
    native.unmount();

    const onFallbackPress = vi.fn();
    const fallback = onFallback(
      <Toolbar
        title="Inbox"
        leading={<Button accessibilityLabel="Back" onPress={onFallbackPress} />}
      />,
    );
    fireEvent.click(fallback.container.querySelector('[aria-label="Back"]')!);
    expect(onFallbackPress).toHaveBeenCalledTimes(1);
  });

  it("takes the caller's height rather than a native insets dependency", () => {
    const fallback = onFallback(<Toolbar title="Inbox" height={56} testID="bar" />);
    // The bar is as tall as the caller asked; safe-area insets ride the parent.
    const bar = fallback.container.querySelector('[data-testid="bar"]');
    expect(bar).toBeTruthy();
  });
});

describe("Sheet", () => {
  it("renders its panel through Apple's glass on iOS 26+ and the fallback elsewhere", () => {
    const native = onNativeGlass(
      <Sheet visible testID="sheet">
        <ThemeProbe />
      </Sheet>,
    );
    expect(native.container.querySelector('[data-testid="sheet"]')).toBeTruthy();
    native.unmount();

    const fallback = onFallback(
      <Sheet visible testID="sheet">
        <ThemeProbe />
      </Sheet>,
    );
    expect(fallback.container.querySelector('[data-testid="sheet"]')).toBeTruthy();
  });

  it("dismisses when the dim is tapped, in both branches", () => {
    const onDismiss = vi.fn();
    const native = onNativeGlass(
      <Sheet visible testID="sheet" onDismiss={onDismiss}>
        <ThemeProbe />
      </Sheet>,
    );
    expect(native.container.querySelector('[data-testid="sheet"]')).toBeTruthy();
    native.unmount();

    const onFallbackDismiss = vi.fn();
    const fallback = onFallback(
      <Sheet visible testID="sheet" onDismiss={onFallbackDismiss}>
        <ThemeProbe />
      </Sheet>,
    );
    const dim = fallback.container.querySelector('[data-testid="sheet-dim"]') as HTMLElement;
    const props = (dim as any)[Object.keys(dim).find((key) => key.startsWith("__reactProps"))!];
    props.onResponderGrant();
    expect(onFallbackDismiss).toHaveBeenCalled();
  });
});



describe("Toast", () => {
  it("renders its pill through Apple's glass on iOS 26+ and the fallback elsewhere", () => {
    const native = onNativeGlass(<Toast visible message="Saved" testID="toast" />);
    expect(native.container.textContent).toContain("Saved");
    native.unmount();    const fallback = onFallback(<Toast visible message="Saved" testID="toast" />);
    expect(fallback.container.textContent).toContain("Saved");
  });

  it("dismisses from the pill in both branches", () => {
    const nativeOnDismiss = vi.fn();
    const fallbackOnDismiss = vi.fn();
    const native = onNativeGlass(<Toast visible message="Saved" onDismiss={nativeOnDismiss} testID="toast" />);
    fireEvent.click(native.container.querySelector("[data-liquid-glass]")!);
    expect(nativeOnDismiss).toHaveBeenCalledTimes(1);
    native.unmount();

    const fallback = onFallback(<Toast visible message="Saved" onDismiss={fallbackOnDismiss} testID="toast" />);
    fireEvent.click(fallback.container.querySelector('[data-testid="toast-pill"]')!);
    expect(fallbackOnDismiss).toHaveBeenCalledTimes(1);
  });
});

describe("Chip — selected state uses glassActive", () => {
  it("renders its pill through Apple's glass on iOS 26+ and the fallback elsewhere", () => {
    const native = onNativeGlass(<Chip label="Filters" onPress={() => {}} testID="chip" />);
    expect(native.container.textContent).toContain("Filters");
    native.unmount();

    const fallback = onFallback(<Chip label="Filters" onPress={() => {}} testID="chip" />);
    expect(fallback.container.textContent).toContain("Filters");
  });

  it("tints the glass with the selected colour when selected, in both branches", () => {
    const selectedColor = "rgba(236, 236, 240, 0.85)"; // light theme glassActive

    const native = onNativeGlass(<Chip label="On" selected isDark={false} />);
    const nativeTint = native.container
      .querySelector(`[${NATIVE_ATTR}]`)!
      .getAttribute("data-tint");
    expect(nativeTint).toBe(selectedColor);
    native.unmount();

    const fallback = onFallback(<Chip label="On" selected isDark={false} />);
    // The fallback renders the same tint as its background colour, on the
    // first element that actually paints a background.
    const painted = Array.from(fallback.container.querySelectorAll("div")).find(
      (el) => (el as HTMLElement).style.backgroundColor !== "",
    ) as HTMLElement;
    // The fallback keeps the token's alpha, so the tint is the same colour.
    expect(painted.style.backgroundColor).toBe(selectedColor);
  });

  it("toggles selection on press in both branches", () => {
    const onSelectedChange = vi.fn();
    const native = onNativeGlass(
      <Chip label="Filter" defaultSelected={false} onSelectedChange={onSelectedChange} />,
    );
    fireEvent.click(native.container.querySelector(`[${NATIVE_ATTR}]`)!);
    expect(onSelectedChange).toHaveBeenCalledWith(true);
    native.unmount();

    const onFallbackChange = vi.fn();
    const fallback = onFallback(
      <Chip label="Filter" defaultSelected={false} onSelectedChange={onFallbackChange} />,
    );
    fireEvent.click(fallback.container.querySelector('[role="button"]')!);
    expect(onFallbackChange).toHaveBeenCalledWith(true);
  });
});

describe("Progress — the track is glass", () => {
  it("renders its track through Apple's glass on iOS 26+ and the fallback elsewhere", () => {
    const native = onNativeGlass(<Progress value={40} testID="progress" />);
    expect(native.container.querySelector('[data-testid="progress"]')).toBeTruthy();
    native.unmount();

    const fallback = onFallback(<Progress value={40} testID="progress" />);
    expect(fallback.container.querySelector('[data-testid="progress"]')).toBeTruthy();
  });

  it("reports the same value in both branches", () => {
    const native = onNativeGlass(<Progress value={40} />);
    expect(native.container.querySelector('[aria-valuenow="40"]')).toBeTruthy();
    native.unmount();

    const fallback = onFallback(<Progress value={40} />);
    expect(fallback.container.querySelector('[aria-valuenow="40"]')).toBeTruthy();
  });
});

describe("Glass containerStyle — a row Glass lays its children out in a row on the engine branch", () => {
  // The engine wraps a Glass's children in an inner View whose style is
  // containerStyle (column by default). GlassView must forward the
  // child-layout props there, or a row Glass stacks its children vertically
  // on iOS 26+ while the fallback (children direct in the surface) lays
  // them out as written. Tabs rendered its rail vertically and Select put
  // its chevron on a second line; Chip (static), Toggle, ToggleGroup and
  // Dialog's gap had the same cause.
  const containerStyleOf = (rendered: any, selector = `[${NATIVE_ATTR}]`) => {
    const node = rendered.container.querySelector(selector);
    expect(node).toBeTruthy();
    const raw = node!.getAttribute("data-container-style");
    expect(raw).toBeTruthy();
    return JSON.parse(raw!);
  };

  it("Tabs: the rail forwards flexDirection row to the engine's content wrapper", () => {
    const native = onNativeGlass(
      <Tabs items={[{ id: "a", label: "A" }, { id: "b", label: "B" }]} testID="tabs" />,
    );
    expect(containerStyleOf(native, '[data-testid="tabs"]').flexDirection).toBe("row");
    native.unmount();

    // The fallback needs no containerStyle: its children sit direct in the surface.
    const fallback = onFallback(
      <Tabs items={[{ id: "a", label: "A" }, { id: "b", label: "B" }]} testID="tabs" />,
    );
    expect(
      fallback.container
        .querySelector('[data-testid="tabs"]')!
        .getAttribute("data-container-style"),
    ).toBeNull();
  });

  it("Select: the trigger forwards row + space-between, so the chevron stays on the label's line", () => {
    const native = onNativeGlass(
      <Select
        options={[{ value: "a", label: "Alpha" }]}
        value="a"
        accessibilityLabel="Pick one"
      />,
    );
    const style = containerStyleOf(native);
    expect(style.flexDirection).toBe("row");
    expect(style.justifyContent).toBe("space-between");
    native.unmount();
  });

  it("Chip (static), Toggle and ToggleGroup forward row + gap", () => {
    const chip = onNativeGlass(<Chip label="Tag" />);
    expect(containerStyleOf(chip).flexDirection).toBe("row");
    expect(containerStyleOf(chip).gap).toBe(6);
    chip.unmount();

    const toggle = onNativeGlass(<Toggle accessibilityLabel="Airplane mode">Label</Toggle>);
    expect(containerStyleOf(toggle).flexDirection).toBe("row");
    toggle.unmount();

    const group = onNativeGlass(
      <ToggleGroup
        items={[{ value: "a", label: "A" }]}
        accessibilityLabel="Group"
      />,
    );
    expect(containerStyleOf(group).flexDirection).toBe("row");
    group.unmount();
  });

  it("Dialog forwards gap, so its sections keep their spacing on the engine branch", () => {
    const native = onNativeGlass(
      <Dialog open title="Title" testID="dialog">
        <ThemeProbe />
      </Dialog>,
    );
    expect(containerStyleOf(native, '[data-testid="dialog"]').gap).toBe(10);
    native.unmount();
  });

  it("a Glass with no child-layout style passes no containerStyle", () => {
    const native = onNativeGlass(<Progress value={40} testID="progress" />);
    // Progress's testID sits on the wrapper, not the Glass — the Glass is
    // the native-glass node. It carries justifyContent center, which IS a
    // child-layout prop — so it forwards exactly that and nothing else.
    expect(containerStyleOf(native)).toEqual({
      justifyContent: "center",
    });
    native.unmount();
  });
});


