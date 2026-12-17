import { Button } from "@/components/ui/button";
import { hasAdminRole } from "@vv/contracts";
import { ArrowClockwise, ArrowUpRight, Moon, Sun } from "@phosphor-icons/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Navigate, useLocation } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { onAccessFailure } from "@/services/api-client";
import { getPrincipal, signInHref, signOutHref } from "@/services/auth";
import { workspacePath } from "@/lib/workspace-path";
import { useThemeStore } from "@/stores/theme-store";

export function Access({ children }: { children: ReactNode }) {
  const client = useQueryClient();
  const auth = useQuery({
    queryKey: ["principal"],
    queryFn: ({ signal }) => getPrincipal(signal),
    networkMode: "always",
  });
  const theme = useThemeStore((state) => state.theme);
  const toggleTheme = useThemeStore((state) => state.toggleTheme);
  const { pathname, href, search } = useLocation();
  const onLogin = pathname === "/login" || pathname === "/login/";
  const returnTo = workspacePath(search.returnTo);
  const [failure, setFailure] = useState<401 | 403>();
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(
    () =>
      onAccessFailure((status) => {
        setFailure((current) => current ?? status);
        client.removeQueries({ queryKey: ["snapshot"] });
      }),
    [client],
  );

  const state =
    failure === 401
      ? "expired"
      : failure === 403
        ? "denied"
        : auth.isPending || (auth.isError && auth.isFetching)
          ? "checking"
          : auth.isError
            ? "unavailable"
            : !auth.data
              ? "signed-out"
              : hasAdminRole(auth.data) && auth.data.identityProvider === "aad"
                ? "authorized"
                : "denied";

  useEffect(() => {
    if (onLogin && state !== "checking" && state !== "authorized")
      heading.current?.focus();
  }, [onLogin, state]);

  if (state === "authorized")
    return onLogin ? (
      <Navigate to="/videos" href={returnTo} replace />
    ) : (
      children
    );

  if (state !== "checking" && !onLogin)
    return (
      <Navigate
        to="/login"
        search={{ returnTo: workspacePath(href) }}
        replace
      />
    );

  const copy = {
    checking: {
      title: "Verificăm accesul.",
      detail: "Verificăm sesiunea înainte să deschidem studioul.",
    },
    "signed-out": {
      title: "Intră în studio.",
      detail: "Conectează-te cu contul Microsoft autorizat pentru studio.",
    },
    unavailable: {
      title: "Nu am putut verifica accesul.",
      detail:
        "Verifică conexiunea și încearcă din nou. Studioul rămâne închis până când accesul poate fi verificat.",
    },
    denied: {
      title: "Acces refuzat.",
      detail:
        "Contul conectat nu are acces la studio. Schimbă contul sau cere acces administratorului.",
    },
    expired: {
      title: "Sesiunea a expirat.",
      detail: "Reconectează-te pentru a reveni la această pagină.",
    },
  }[state];

  return (
    <main className="access">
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
      <section className="login-copy" aria-labelledby="access-title">
        <h1 id="access-title" ref={heading} tabIndex={-1}>
          {copy.title}
        </h1>
        <p className="muted" role={state === "checking" ? "status" : undefined}>
          {copy.detail}
        </p>
        {failure && (
          <p className="login-notice">
            Modificările nesalvate nu se păstrează. După reconectare, salvează
            sau publică din nou manual, dacă este cazul.
          </p>
        )}
        {(state === "signed-out" || state === "expired") && (
          <Button asChild>
            <a href={signInHref(returnTo)}>
              {state === "expired"
                ? "Reconectează-te cu Microsoft"
                : "Continuă cu Microsoft"}
              <ArrowUpRight size={20} />
            </a>
          </Button>
        )}
        {state === "denied" && (
          <Button asChild variant="outline">
            <a href={signOutHref()}>
              Schimbă contul <ArrowUpRight size={20} />
            </a>
          </Button>
        )}
        {state === "unavailable" && (
          <Button variant="outline" onClick={() => void auth.refetch()}>
            <ArrowClockwise size={18} />
            Reîncearcă verificarea
          </Button>
        )}
      </section>
      <p className="login-bottom">
        Vlad Vira © {new Date().getFullYear()} <span>Acces privat</span>
      </p>
    </main>
  );
}
