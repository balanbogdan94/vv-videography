import { Outlet, useLocation } from "@tanstack/react-router";
import { useState } from "react";
import { Loading } from "@/components/loading";
import { useSnapshot } from "@/hooks/use-snapshot";
import { AppHeader } from "./app-header";
import { PublishDialog } from "./publish-dialog";
import { StudioContentError } from "./studio-content-error";
import { usePublicationNotice } from "./use-publication-notice";
import { useSnapshotRetry } from "./use-snapshot-retry";

export function AppShell() {
  const pathname = useLocation({ select: (location) => location.pathname });
  const pageTitle = pathname.startsWith("/categories")
    ? "Categorii"
    : "Videouri";
  const snapshot = useSnapshot();
  const [publishing, setPublishing] = useState(false);
  const { retrying, retry } = useSnapshotRetry(snapshot.refetch);
  usePublicationNotice(snapshot.data?.publication);
  const selected =
    snapshot.data?.videos.filter((video) => video.includeInSite).length ?? 0;

  return (
    <div className="studio-shell">
      <a className="skip-link" href="#content">
        Sari la conținut
      </a>
      <AppHeader
        snapshot={snapshot.error ? undefined : snapshot.data}
        onPublish={() => setPublishing(true)}
      />
      <div className="workspace">
        <main id="content" tabIndex={-1}>
          {snapshot.error || (retrying && !snapshot.data) ? (
            <StudioContentError
              retrying={retrying}
              onRetry={() => void retry()}
            />
          ) : snapshot.isPending ? (
            <>
              <h1 className="studio-loading-title">{pageTitle}</h1>
              <Loading />
            </>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
      {publishing && (
        <PublishDialog
          selected={selected}
          onClose={() => setPublishing(false)}
        />
      )}
    </div>
  );
}
