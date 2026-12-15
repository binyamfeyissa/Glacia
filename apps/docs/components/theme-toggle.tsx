"use client";

import { useEffect, useState } from "react";
import { MoonIcon, SunIcon } from "./icons";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    // Re-apply the chosen theme: hydration can restore the SSR
    // data-theme="dark" on <html> after the head script set light
    // (seen on the heatmap page), flipping the page back to dark.
    let chosen: string | null = null;
    try {
      const param = new URLSearchParams(window.location.search).get("theme");
      chosen =
        param === "light" || param === "dark"
          ? param
          : window.localStorage.getItem("glacia-theme");
    } catch {
      /* storage can be unavailable in private contexts */
    }
    const current =
      chosen === "light" || chosen === "dark"
        ? chosen
        : document.documentElement.getAttribute("data-theme");
    const next = current === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    setTheme(next);
  }, []);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem("glacia-theme", next);
    } catch {
      /* storage can be unavailable in private contexts */
    }
  };

  return (
    <button
      type="button"
      className="rd-icon-btn press"
      onClick={toggle}
      aria-label={theme === "dark" ? "Switch to light appearance" : "Switch to dark appearance"}
      title={theme === "dark" ? "Light appearance" : "Dark appearance"}
    >
      {theme === "dark" ? <SunIcon width={17} height={17} /> : <MoonIcon width={17} height={17} />}
    </button>
  );
}
