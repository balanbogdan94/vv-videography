import { useQuery } from "@tanstack/react-query";
import { contentService } from "@/services/content-service";

export function useSnapshot() {
  return useQuery({
    queryKey: ["snapshot"],
    queryFn: ({ signal }) => contentService.getSnapshot(signal),
    refetchInterval: (query) =>
      query.state.data?.publication?.status === "building" ? 700 : false,
  });
}
