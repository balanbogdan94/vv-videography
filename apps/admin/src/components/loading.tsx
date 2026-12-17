import { Skeleton } from "@/components/ui/skeleton";

export function Loading() {
  return (
    <div className="loading" role="status" aria-label="Se încarcă">
      <Skeleton className="h-20" />
      <Skeleton className="h-20" />
      <Skeleton className="h-20" />
      <span className="text-muted-foreground">Se încarcă biblioteca…</span>
    </div>
  );
}
