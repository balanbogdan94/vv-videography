import type { Video } from "@vv/contracts";
import { useCommand } from "@/hooks/use-command";
import { swapItems } from "@/lib/swap-items";
import { contentService } from "@/services/content-service";

export function useReorderVideos(all: Video[]) {
  const reorder = useCommand(
    (ids: string[]) => contentService.reorderVideos(ids),
    "Ordinea a fost salvată.",
  );
  function move(id: string, delta: number) {
    const ids = all.map((video) => video.id);
    const next = swapItems(ids, ids.indexOf(id), delta);
    if (next) reorder.mutate(next);
  }
  return { move, isPending: reorder.isPending, error: reorder.error };
}
