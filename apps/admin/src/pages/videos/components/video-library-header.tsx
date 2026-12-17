import { Link } from "@tanstack/react-router";
import { Plus } from "@phosphor-icons/react";
import type { Video } from "@vv/contracts";
import { Button } from "@/components/ui/button";
import { roCount } from "@/lib/plural";

export function VideoLibraryHeader({
  videos,
  showControls,
}: {
  videos: Video[];
  showControls: boolean;
}) {
  return (
    <div className="page-heading video-library-heading">
      <div>
        <h1>Videouri</h1>
        {showControls && (
          <p className="muted">
            {roCount(videos.length, "proiect", "proiecte")} ·{" "}
            {videos.filter((v) => v.includeInSite).length} pe site
          </p>
        )}
      </div>
      {showControls && (
        <Button asChild className="h-11">
          <Link to="/videos/new">
            <Plus size={19} />
            Adaugă video
          </Link>
        </Button>
      )}
    </div>
  );
}
