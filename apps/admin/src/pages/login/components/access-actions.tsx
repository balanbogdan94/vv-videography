import { ArrowClockwise, ArrowUpRight } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { signInHref, signOutHref } from "@/services/auth";
import type { ScreenState } from "../models/access-state";

export function AccessActions({
  state,
  returnTo,
  onRetry,
}: {
  state: ScreenState;
  returnTo: string;
  onRetry: () => void;
}) {
  return (
    <>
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
        <Button variant="outline" onClick={onRetry}>
          <ArrowClockwise size={18} />
          Reîncearcă verificarea
        </Button>
      )}
    </>
  );
}
