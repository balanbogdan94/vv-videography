import { Button } from "@/components/ui/button";
import { ArrowClockwise, CircleNotch } from "@phosphor-icons/react";

export function StudioContentError({
  retrying,
  onRetry,
}: {
  retrying: boolean;
  onRetry: () => void;
}) {
  return (
    <section className="studio-recovery" aria-labelledby="studio-error-title">
      <h1 id="studio-error-title">Conținut indisponibil.</h1>
      <p className="muted">
        Nu am putut încărca datele din studio. Verifică conexiunea și încearcă
        din nou.
      </p>
      <Button
        type="button"
        className="min-h-11"
        aria-disabled={retrying}
        onClick={() => {
          if (!retrying) onRetry();
        }}
      >
        {retrying ? (
          <CircleNotch
            aria-hidden="true"
            className="motion-safe:animate-spin"
          />
        ) : (
          <ArrowClockwise aria-hidden="true" />
        )}
        {retrying ? "Se reîncarcă…" : "Reîncearcă"}
      </Button>
      <span className="sr-only" role="status">
        {retrying
          ? "Se reîncarcă datele din studio."
          : "Conținut indisponibil."}
      </span>
    </section>
  );
}
