import { Link } from "@tanstack/react-router";
import { FilmStrip, SquaresFour } from "@phosphor-icons/react";
import type { Snapshot } from "@vv/contracts";
import { PublishButton } from "./publish-button";
import { UserMenu } from "./user-menu";

export function AppHeader({
  snapshot,
  onPublish,
}: {
  snapshot?: Snapshot;
  onPublish: () => void;
}) {
  return (
    <header className="studio-bar">
      <Link to="/videos" className="wordmark">
        Vlad Vira<span>STUDIO / ADMIN</span>
      </Link>
      <nav aria-label="Navigație principală">
        <Link to="/videos" activeOptions={{ exact: false }}>
          <FilmStrip size={21} weight="light" />
          Videouri
        </Link>
        <Link to="/categories">
          <SquaresFour size={21} weight="light" />
          Categorii
        </Link>
      </nav>
      <div className="topbar-actions">
        {snapshot && (
          <PublishButton
            snapshot={snapshot}
            label="Publică site-ul"
            onClick={onPublish}
          />
        )}
        <UserMenu />
      </div>
    </header>
  );
}
