import {
  ArrowDown,
  ArrowUp,
  DotsThreeVertical,
  Trash,
} from "@phosphor-icons/react";
import type { Video } from "@vv/contracts";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function VideoRowActions({
  video,
  canMoveUp,
  canMoveDown,
  onMove,
  onDelete,
}: {
  video: Video;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMove: (delta: number) => void;
  onDelete: () => void;
}) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-11"
          aria-label={`Acțiuni pentru ${video.title.ro}`}
        >
          <DotsThreeVertical size={22} weight="bold" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem disabled={!canMoveUp} onSelect={() => onMove(-1)}>
          <ArrowUp size={18} />
          Mută sus
        </DropdownMenuItem>
        <DropdownMenuItem disabled={!canMoveDown} onSelect={() => onMove(1)}>
          <ArrowDown size={18} />
          Mută jos
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={onDelete}>
          <Trash size={18} />
          Șterge
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
