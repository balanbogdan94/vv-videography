import { type ReactNode } from "react";
import { Navigate } from "@tanstack/react-router";
import { workspacePath } from "@/lib/workspace-path";
import { AccessScreen } from "./components/access-screen";
import { useAccessState } from "./hooks/use-access-state";
import "./index.styles.css";

export function Access({ children }: { children: ReactNode }) {
  const { state, failure, onLogin, returnTo, href, retry } = useAccessState();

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

  return (
    <AccessScreen
      state={state}
      failure={failure}
      returnTo={returnTo}
      onRetry={retry}
    />
  );
}
