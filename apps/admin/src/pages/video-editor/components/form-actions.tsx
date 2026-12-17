import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

export function FormActions({
  saving,
  busy,
  includeInSite,
}: {
  saving: boolean;
  busy: boolean;
  includeInSite: boolean;
}) {
  return (
    <div className="form-bottom">
      <span className="caption" id="video-save-note">
        Salvarea nu declanșează publicarea.
      </span>
      <div className="actions">
        <Button asChild variant="outline">
          <Link to="/videos">Renunță</Link>
        </Button>
        <Button
          type="submit"
          aria-describedby="video-save-note"
          disabled={saving || busy}
        >
          {saving
            ? "Se salvează…"
            : busy
              ? "Upload în curs…"
              : includeInSite
                ? "Salvează video"
                : "Salvează ciorna"}
          <ArrowUpRight size={18} />
        </Button>
      </div>
    </div>
  );
}
