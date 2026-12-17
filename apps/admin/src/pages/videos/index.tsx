import { useState } from "react";
import type { Video } from "@vv/contracts";
import { ErrorBox } from "@/components/error-box";
import { useSnapshot } from "@/hooks/use-snapshot";
import { DeleteVideoDialog } from "./components/delete-video-dialog";
import { VideoLibraryEmpty } from "./components/video-library-empty";
import { VideoLibraryHeader } from "./components/video-library-header";
import { VideoTable } from "./components/video-table";
import { VideoToolbar } from "./components/video-toolbar";
import { useReorderVideos } from "./hooks/use-reorder-videos";
import { useVideoLibrary } from "./hooks/use-video-library";
import "./index.styles.css";

export function VideosPage() {
  const { data } = useSnapshot();
  const { query, setQuery, filters, setFilters, all, rows, filtered, reset } =
    useVideoLibrary(data?.videos);
  const reorder = useReorderVideos(all);
  const [deleting, setDeleting] = useState<Video | null>(null);
  if (!data) return null;
  const showLibraryControls = all.length > 0 || filtered;

  return (
    <>
      <VideoLibraryHeader
        videos={data.videos}
        showControls={showLibraryControls}
      />
      {showLibraryControls && (
        <VideoToolbar
          query={query}
          onQueryChange={setQuery}
          categories={data.categories}
          filters={filters}
          onFiltersChange={setFilters}
          resultCount={rows.length}
        />
      )}
      {rows.length ? (
        <VideoTable
          rows={rows}
          all={all}
          categories={data.categories}
          reorderLocked={filtered || reorder.isPending}
          onMove={reorder.move}
          onDelete={setDeleting}
        />
      ) : (
        <VideoLibraryEmpty filtered={filtered} onReset={reset} />
      )}
      {filtered && rows.length > 0 && (
        <p className="caption">
          Reordonarea se activează după resetarea filtrelor.
        </p>
      )}
      {reorder.error && <ErrorBox error={reorder.error} />}
      {deleting && (
        <DeleteVideoDialog video={deleting} onClose={() => setDeleting(null)} />
      )}
    </>
  );
}
