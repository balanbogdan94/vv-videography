import { useEffect, useRef } from "react";
import { ErrorBox } from "@/components/error-box";

export function ValidationSummary({ errors }: { errors: string[] }) {
  const summary = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (errors.length) summary.current?.focus();
  }, [errors]);
  if (!errors.length) return null;
  return (
    <div ref={summary} tabIndex={-1}>
      <ErrorBox error={new Error(errors.join(" "))} />
    </div>
  );
}
