import type { Video } from "@vv/contracts";
import { AppDialog } from "@/components/app-dialog";
import { ErrorBox } from "@/components/error-box";
import { Button } from "@/components/ui/button";
import { useCommand } from "@/hooks/use-command";
import { contentService } from "@/services/content-service";

export function DeleteVideoDialog({
  video,
  onClose,
}: {
  video: Video;
  onClose: () => void;
}) {
  const remove = useCommand(
    (id: string) => contentService.deleteVideo(id),
    "Videoul a fost șters din bibliotecă. Publică pentru a actualiza site-ul.",
  );
  return (
    <AppDialog title={`Ștergi „${video.title.ro}”?`} close={onClose}>
      <p>
        Filmul dispare din bibliotecă. Site-ul public se actualizează la
        următoarea publicare.
        {video.source.type === "file" &&
          " Fișierele încărcate nu sunt șterse automat."}
      </p>
      {remove.error && <ErrorBox error={remove.error} />}
      <div className="actions">
        <Button variant="outline" className="h-11" onClick={onClose}>
          Renunță
        </Button>
        <Button
          variant="destructive"
          className="h-11"
          disabled={remove.isPending}
          onClick={() => remove.mutate(video.id, { onSuccess: onClose })}
        >
          {remove.isPending ? "Se șterge…" : "Șterge video"}
        </Button>
      </div>
    </AppDialog>
  );
}
