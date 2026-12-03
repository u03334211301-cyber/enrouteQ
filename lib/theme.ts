"use client";

import { useSyncExternalStore } from "react";

export type ThemeMode = "light" | "dark";
import { THEME_STORAGE_KEY } from "./theme-script";

function read(): ThemeMode {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}

/** Current theme (follows <html data-theme>). Server render assumes light. */
export function useThemeMode(): ThemeMode {
  return useSyncExternalStore(subscribe, read, () => "light");
}

export function setThemeMode(mode: ThemeMode) {
  document.documentElement.setAttribute("data-theme", mode);
  document.documentElement.style.colorScheme = mode;
  try {
    localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    /* private mode: theme still applies for this visit */
  }
}
