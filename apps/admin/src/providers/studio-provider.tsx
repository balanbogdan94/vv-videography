import { X } from "@phosphor-icons/react";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { TooltipProvider } from "@/components/ui/tooltip";

const StudioContext = createContext<{
  notify: (text: string) => void;
  theme: string;
  toggleTheme: () => void;
} | null>(null);
export function StudioProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState("");
  const [theme, setTheme] = useState(
    document.documentElement.dataset.theme || "light",
  );
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const sync = () => {
      if (!localStorage.getItem("vv-admin:theme"))
        setTheme(media.matches ? "dark" : "light");
    };
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), 5000);
    return () => clearTimeout(timer);
  }, [message]);
  return (
    <StudioContext.Provider
      value={{
        notify: setMessage,
        theme,
        toggleTheme: () =>
          setTheme((current) => {
            const next = current === "light" ? "dark" : "light";
            localStorage.setItem("vv-admin:theme", next);
            return next;
          }),
      }}
    >
      <TooltipProvider>{children}</TooltipProvider>
      {message && (
        <div className="toast" role="status">
          <span>{message}</span>
          <button
            type="button"
            aria-label="Închide notificarea"
            onClick={() => setMessage("")}
          >
            <X size={18} />
          </button>
        </div>
      )}
    </StudioContext.Provider>
  );
}
export function useStudio() {
  const context = useContext(StudioContext);
  if (!context) throw new Error("StudioProvider is missing.");
  return context;
}
