import type { Video } from "@vv/contracts";

export const videoStateLabels = {
  home: "Pe prima pagină",
  live: "Pe site",
  draft: "Ciornă",
} as const;

export type VideoState = keyof typeof videoStateLabels;

export function videoState(video: Video): VideoState {
  if (!video.includeInSite) return "draft";
  return video.featured ? "home" : "live";
}

export function matchesStatus(video: Video, status: string) {
  const state = videoState(video);
  return (
    status === "all" ||
    state === status ||
    (status === "live" && state === "home")
  );
}
