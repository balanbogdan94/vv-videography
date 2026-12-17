import { useEffect, useRef } from "react";
import {
  accessCopy,
  type AccessFailure,
  type ScreenState,
} from "../models/access-state";
import { AccessActions } from "./access-actions";
import { AccessHeader } from "./access-header";

export function AccessScreen({
  state,
  failure,
  returnTo,
  onRetry,
}: {
  state: ScreenState;
  failure?: AccessFailure;
  returnTo: string;
  onRetry: () => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const copy = accessCopy[state];

  useEffect(() => {
    if (state !== "checking") heading.current?.focus();
  }, [state]);

  return (
    <main className="access">
      <AccessHeader />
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
        <AccessActions state={state} returnTo={returnTo} onRetry={onRetry} />
      </section>
      <p className="login-bottom">
        Vlad Vira © {new Date().getFullYear()} <span>Acces privat</span>
      </p>
    </main>
  );
}
