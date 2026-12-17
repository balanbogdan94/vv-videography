import { Link } from "@tanstack/react-router";
import { FilmStrip } from "@phosphor-icons/react";
import type { Category, Video } from "@vv/contracts";
import { videoState } from "../models/video-state";
import { videoThumbnail } from "../models/video-thumbnail";
import { VideoRowActions } from "./video-row-actions";
import { VideoStatusIcon } from "./video-status-icon";

export function VideoRow({
  video,
  categories,
  index,
  count,
  reorderLocked,
  onMove,
  onDelete,
}: {
  video: Video;
  categories: Category[];
  index: number;
  count: number;
  reorderLocked: boolean;
  onMove: (delta: number) => void;
  onDelete: () => void;
}) {
  const thumbnail = videoThumbnail(video);
  const categoryName =
    categories.find((c) => c.id === video.categoryId)?.name.ro || "—";
  return (
    <tr>
      <td>
        <Link
          className="film-row"
          to="/videos/$videoId"
          params={{ videoId: video.id }}
        >
          {thumbnail ? (
            <img src={thumbnail} alt="" width="96" height="60" />
          ) : (
            <span className="film-placeholder">
              <FilmStrip size={26} weight="light" />
            </span>
          )}
          <span>
            {video.title.ro}
            <small className="film-meta">
              <span className="meta-category">{categoryName} · </span>
              {video.format === "portrait" ? "9:16" : "16:9"}
            </small>
          </span>
        </Link>
      </td>
      <td className="col-category">{categoryName}</td>
      <td className="muted" aria-label="Redări indisponibile">
        —
      </td>
      <td>
        <VideoStatusIcon state={videoState(video)} />
      </td>
      <td>
        <VideoRowActions
          video={video}
          canMoveUp={!reorderLocked && index !== 0}
          canMoveDown={!reorderLocked && index !== count - 1}
          onMove={onMove}
          onDelete={onDelete}
        />
      </td>
    </tr>
  );
}
