// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useThemeStore, watchSystemTheme } from "./theme-store";

function stubSystemTheme(matches: boolean) {
  const listeners = new Set<() => void>();
  const media = {
    matches,
    addEventListener: (_: string, listener: () => void) =>
      listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) =>
      listeners.delete(listener),
  };
  vi.stubGlobal("matchMedia", () => media);
  return {
    listeners,
    change(next: boolean) {
      media.matches = next;
      listeners.forEach((listener) => listener());
    },
  };
}

beforeEach(() => {
  const storage = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
  });
  document.documentElement.dataset.theme = "light";
  useThemeStore.setState({ theme: "light" });
});
afterEach(() => vi.unstubAllGlobals());

it("toggles the theme, applies it to the document and remembers the choice", () => {
  useThemeStore.getState().toggleTheme();
  expect(useThemeStore.getState().theme).toBe("dark");
  expect(document.documentElement.dataset.theme).toBe("dark");
  expect(localStorage.getItem("vv-admin:theme")).toBe("dark");

  useThemeStore.getState().toggleTheme();
  expect(useThemeStore.getState().theme).toBe("light");
  expect(localStorage.getItem("vv-admin:theme")).toBe("light");
});

it("follows the system theme only until the user chooses one", () => {
  const system = stubSystemTheme(false);
  const stop = watchSystemTheme();

  system.change(true);
  expect(useThemeStore.getState().theme).toBe("dark");
  expect(document.documentElement.dataset.theme).toBe("dark");

  useThemeStore.getState().toggleTheme();
  system.change(true);
  expect(useThemeStore.getState().theme).toBe("light");

  stop();
  expect(system.listeners.size).toBe(0);
});
