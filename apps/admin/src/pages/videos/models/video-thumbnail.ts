import type { Video } from "@vv/contracts";

export function videoThumbnail(video: Video): string | undefined {
  return (
    video.thumbnailUrl ||
    (video.source.type === "youtube"
      ? `https://i.ytimg.com/vi/${video.source.youtubeId}/hqdefault.jpg`
      : undefined)
  );
}
