import { AppDialog } from "@/components/app-dialog";
import { ErrorBox } from "@/components/error-box";
import { Button } from "@/components/ui/button";
import { useCommand } from "@/hooks/use-command";
import { roCount } from "@/lib/plural";
import { contentService } from "@/services/content-service";

export function PublishDialog({
  selected,
  onClose,
}: {
  selected: number;
  onClose: () => void;
}) {
  const publish = useCommand(
    () => contentService.publish(),
    "Publicarea a început.",
  );
  return (
    <AppDialog
      title="Publici selecția pe site?"
      close={() => {
        if (!publish.isPending) onClose();
      }}
    >
      <p>
        {selected === 0
          ? "Nu ai niciun film în selecție, deci site-ul ar rămâne fără filme."
          : `${roCount(selected, "film", "filme")} ${selected === 1 ? "este inclus" : "sunt incluse"} în selecție.`}{" "}
        Noul conținut devine vizibil după build și deploy, de regulă în 1–3
        minute.
      </p>
      {publish.error && <ErrorBox error={publish.error} />}
      <div className="actions">
        <Button
          variant="outline"
          disabled={publish.isPending}
          onClick={onClose}
        >
          Renunță
        </Button>
        <Button
          disabled={publish.isPending}
          onClick={() =>
            publish.mutate(undefined, {
              onSuccess: onClose,
            })
          }
        >
          {publish.isPending
            ? "Se pornește…"
            : selected === 0
              ? "Publică fără filme"
              : "Publică acum"}
        </Button>
      </div>
    </AppDialog>
  );
}
