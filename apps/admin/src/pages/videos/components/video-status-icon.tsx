import { Globe, House, PencilSimpleLine } from "@phosphor-icons/react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { videoStateLabels, type VideoState } from "../models/video-state";

const icons = { home: House, live: Globe, draft: PencilSimpleLine };

export function VideoStatusIcon({ state }: { state: VideoState }) {
  const Icon = icons[state];
  const label = videoStateLabels[state];
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="status-icon" role="img" aria-label={label}>
          <Icon size={20} />
        </span>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
