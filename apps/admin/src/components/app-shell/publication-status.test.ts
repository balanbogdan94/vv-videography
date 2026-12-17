import { describe, expect, it } from "vitest";
import type { Publication } from "@vv/contracts";
import { describePublication } from "./publication-status";
import { roCount } from "@/lib/plural";

const now = Date.parse("2026-12-14T12:00:00Z");
const published = (startedAt: string): Publication => ({
  id: "p",
  revision: "r",
  status: "published",
  startedAt,
  finishedAt: startedAt,
  count: 1,
});

describe("Starea publicării", () => {
  it("marchează modificările făcute după ultima publicare", () => {
    const state = describePublication(
      {
        videos: [],
        publication: published("2026-12-14T11:00:00Z"),
        contentUpdatedAt: "2026-12-14T11:30:00Z",
      },
      now,
    );
    expect(state.state).toBe("dirty");
    expect(state.text).toContain("Modificări nepublicate");
  });
  it("nu cere publicare când conținutul e neschimbat sau nu se știe", () => {
    expect(
      describePublication(
        {
          videos: [],
          publication: published("2026-12-14T11:00:00Z"),
          contentUpdatedAt: "2026-12-14T10:00:00Z",
        },
        now,
      ).state,
    ).toBe("idle");
    expect(
      describePublication({ videos: [], publication: null }, now).state,
    ).toBe("idle");
  });
  it("arată publicarea în curs și eșecul", () => {
    const base = published("2026-12-14T11:00:00Z");
    expect(
      describePublication(
        { videos: [], publication: { ...base, status: "building" } },
        now,
      ).state,
    ).toBe("building");
    expect(
      describePublication(
        { videos: [], publication: { ...base, status: "failed" } },
        now,
      ).state,
    ).toBe("failed");
  });
});

describe("Numerale românești", () => {
  it("tratează 1, 2–19 și 20+", () => {
    expect([1, 5, 20, 0].map((n) => roCount(n, "film", "filme"))).toEqual([
      "1 film",
      "5 filme",
      "20 de filme",
      "0 filme",
    ]);
  });
});
