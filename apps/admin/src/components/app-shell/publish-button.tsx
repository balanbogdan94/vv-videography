import { useEffect, useState } from "react";
import { CircleNotch, PaperPlaneTilt } from "@phosphor-icons/react";
import type { Snapshot } from "@vv/contracts";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { describePublication } from "./publication-status";

export function PublishButton({
  snapshot,
  label,
  onClick,
}: {
  snapshot?: Snapshot;
  label: string;
  onClick: () => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);
  const status = snapshot ? describePublication(snapshot, now) : undefined;
  const building = status?.state === "building";
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="publish-wrap">
          <Button
            size="icon"
            className="publish-button"
            aria-label={status ? `${label}. ${status.text}` : label}
            disabled={!snapshot || building}
            onClick={onClick}
          >
            {building ? (
              <CircleNotch size={20} className="animate-spin" />
            ) : (
              <PaperPlaneTilt size={20} />
            )}
          </Button>
          {(status?.state === "dirty" || status?.state === "failed") && (
            <span
              className="publish-dot"
              data-state={status.state}
              aria-hidden="true"
            />
          )}
        </span>
      </TooltipTrigger>
      <TooltipContent>
        <span className="block font-medium">{label}</span>
        {status && <span className="block opacity-80">{status.text}</span>}
      </TooltipContent>
    </Tooltip>
  );
}
