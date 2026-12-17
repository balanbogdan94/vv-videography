import type { Snapshot } from "@vv/contracts";

export type PublishState = "building" | "failed" | "dirty" | "idle";

const relative = new Intl.RelativeTimeFormat("ro", { numeric: "auto" });

export function relativeTime(iso: string, now: number) {
  const minutes = Math.round((Date.parse(iso) - now) / 60_000);
  if (Number.isNaN(minutes)) return "";
  if (minutes > -1) return "chiar acum";
  if (minutes > -60) return relative.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (hours > -24) return relative.format(hours, "hour");
  return relative.format(Math.round(hours / 24), "day");
}

export function describePublication(
  snapshot: Pick<Snapshot, "publication" | "contentUpdatedAt" | "videos">,
  now: number,
): { state: PublishState; text: string } {
  const { publication, contentUpdatedAt } = snapshot;
  if (publication?.status === "building")
    return { state: "building", text: "Se publică…" };
  const dirty =
    contentUpdatedAt !== undefined &&
    (!publication ||
      Date.parse(contentUpdatedAt) > Date.parse(publication.startedAt));
  if (publication?.status === "failed")
    return {
      state: "failed",
      text: "Ultima publicare a eșuat. Încearcă din nou.",
    };
  if (!publication)
    return {
      state: dirty ? "dirty" : "idle",
      text: dirty ? "Modificări nepublicate" : "Nu ai publicat încă",
    };
  const when = relativeTime(
    publication.finishedAt ?? publication.startedAt,
    now,
  );
  return dirty
    ? {
        state: "dirty",
        text: `Modificări nepublicate · ultima publicare ${when}`,
      }
    : { state: "idle", text: `Totul e publicat · ${when}` };
}
