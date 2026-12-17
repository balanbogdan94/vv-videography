import { create } from "zustand";

const storageKey = "vv-admin:theme";

type Theme = "light" | "dark";

type ThemeState = {
  theme: Theme;
  toggleTheme: () => void;
};

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  useThemeStore.setState({ theme });
}

export const useThemeStore = create<ThemeState>()((_, get) => ({
  theme: document.documentElement.dataset.theme === "dark" ? "dark" : "light",
  toggleTheme: () => {
    const next = get().theme === "light" ? "dark" : "light";
    localStorage.setItem(storageKey, next);
    applyTheme(next);
  },
}));

// Follows the OS preference until the user picks a theme explicitly.
export function watchSystemTheme() {
  const media = matchMedia("(prefers-color-scheme: dark)");
  const sync = () => {
    if (!localStorage.getItem(storageKey))
      applyTheme(media.matches ? "dark" : "light");
  };
  media.addEventListener("change", sync);
  return () => media.removeEventListener("change", sync);
}
