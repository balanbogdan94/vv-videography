import type { Category, Video } from "@vv/contracts";
import { VideoRow } from "./video-row";

export function VideoTable({
  rows,
  all,
  categories,
  reorderLocked,
  onMove,
  onDelete,
}: {
  rows: Video[];
  all: Video[];
  categories: Category[];
  reorderLocked: boolean;
  onMove: (id: string, delta: number) => void;
  onDelete: (video: Video) => void;
}) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Proiect</th>
            <th className="col-category">Categorie</th>
            <th>Redări</th>
            <th>Stare</th>
            <th>
              <span className="sr-only">Acțiuni</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((video) => (
            <VideoRow
              key={video.id}
              video={video}
              categories={categories}
              index={all.findIndex((v) => v.id === video.id)}
              count={all.length}
              reorderLocked={reorderLocked}
              onMove={(delta) => onMove(video.id, delta)}
              onDelete={() => onDelete(video)}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
