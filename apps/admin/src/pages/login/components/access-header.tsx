import { Moon, Sun } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { useThemeStore } from "@/stores/theme-store";

export function AccessHeader() {
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  return (
    <div className="login-top">
      <span className="wordmark">
        Vlad Vira<span>STUDIO / ADMIN</span>
      </span>
      <Button
        variant="ghost"
        size="icon"
        className="size-11"
        onClick={toggleTheme}
        aria-label={
          theme === "dark"
            ? "Activează tema luminoasă"
            : "Activează tema întunecată"
        }
      >
        {theme === "dark" ? (
          <Sun className="size-5" />
        ) : (
          <Moon className="size-5" />
        )}
      </Button>
    </div>
  );
}
