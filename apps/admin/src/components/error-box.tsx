import { WarningCircle, ArrowClockwise } from "@phosphor-icons/react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/errors";

export function ErrorBox({
  error,
  retry,
}: {
  error: unknown;
  retry?: () => void;
}) {
  return (
    <Alert variant="destructive">
      <WarningCircle size={20} weight="light" />
      <AlertDescription className="flex items-center justify-between gap-4">
        <span>{errorMessage(error)}</span>
        {retry && (
          <Button type="button" variant="outline" size="sm" onClick={retry}>
            <ArrowClockwise size={16} />
            Reîncearcă
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
}
