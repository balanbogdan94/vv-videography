import { useParams } from "@tanstack/react-router";
import { useSnapshot } from "@/hooks/use-snapshot";
import { VideoEditor } from "./components/video-editor";
import { VideoNotFound } from "./components/video-not-found";
import "./index.styles.css";

export function VideoEditorPage() {
  const { videoId } = useParams({ strict: false });
  const { data } = useSnapshot();
  if (!data) return null;
  const video = data.videos.find((v) => v.id === videoId);
  if (videoId && !video) return <VideoNotFound />;
  return (
    <VideoEditor
      key={`${video?.id || "new"}:${video?.updatedAt || ""}`}
      video={video}
      categories={data.categories}
      firstVideo={data.videos.length === 0}
    />
  );
}
