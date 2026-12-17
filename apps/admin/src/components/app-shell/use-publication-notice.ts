import { useEffect, useRef } from "react";
import type { Publication } from "@vv/contracts";
import { useNotificationStore } from "@/stores/notification-store";

// Announces the outcome once a publication leaves the "building" state.
export function usePublicationNotice(publication?: Publication | null) {
  const notify = useNotificationStore((state) => state.notify);
  const status = publication?.status;
  const message = publication?.message;
  const previousStatus = useRef(status);
  useEffect(() => {
    const was = previousStatus.current;
    previousStatus.current = status;
    if (was !== "building" || status === "building") return;
    notify(
      status === "failed"
        ? "Publicarea a eșuat. Încearcă din nou."
        : (message ?? "Site-ul a fost publicat."),
    );
  }, [status, message, notify]);
}
