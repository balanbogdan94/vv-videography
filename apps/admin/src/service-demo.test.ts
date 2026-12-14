import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  demoService,
  readDemoSnapshot,
  validateCategoryReferences,
} from "./service-demo";
import type { VideoInput } from "@vv/contracts";
let store: Map<string, string>;
beforeEach(() => {
  store = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
  });
});
const input: VideoInput = {
  title: { ro: "Test", en: "Test" },
  description: { ro: "", en: "" },
  categoryId: "commercial",
  format: "portrait",
  source: { type: "youtube", youtubeId: "aqz-KE-bpKQ" },
  featured: false,
  includeInSite: true,
};
describe("Persistență demo", () => {
  it("salvează, reordonează și șterge proiecte păstrând ordinea", async () => {
    await demoService.saveVideo(input);
    await demoService.saveVideo({
      ...input,
      title: { ro: "Al doilea", en: "Second" },
    });
    const ids = readDemoSnapshot()
      .videos.map((v) => v.id)
      .reverse();
    await demoService.reorderVideos(ids);
    expect(readDemoSnapshot().videos.map((v) => v.id)).toEqual(ids);
    await demoService.deleteVideo(ids[0]!);
    expect(readDemoSnapshot().videos.map((v) => v.order)).toEqual([0]);
  });
  it("respinge o ordine incompletă sau cu ID-uri duplicate", async () => {
    await demoService.saveVideo(input);
    const id = readDemoSnapshot().videos[0]!.id;
    await expect(demoService.reorderVideos([])).rejects.toThrow();
    await expect(demoService.reorderVideos([id, id])).rejects.toThrow();
  });
  it("respinge o categorie inexistentă și eliminarea unei categorii folosite", async () => {
    await expect(
      demoService.saveVideo({ ...input, categoryId: "missing" }),
    ).rejects.toThrow();
    await demoService.saveVideo(input);
    const snapshot = readDemoSnapshot();
    snapshot.categories = [];
    expect(() => validateCategoryReferences(snapshot)).toThrow();
  });
  it("publicarea capturează numărul proiectelor selectate și evită un job paralel", async () => {
    await demoService.saveVideo(input);
    await demoService.saveVideo({ ...input, includeInSite: false });
    const job = await demoService.publish();
    expect(job.count).toBe(1);
    expect(job.status).toBe("building");
    expect((await demoService.publish()).id).toBe(job.id);
  });
  it("prima ciornă rămâne în bibliotecă fără să pornească publicarea", async () => {
    await demoService.saveVideo({ ...input, includeInSite: false });
    const snapshot = readDemoSnapshot();
    expect(snapshot.videos).toMatchObject([
      { title: input.title, includeInSite: false },
    ]);
    expect(snapshot.publication).toBeFalsy();
  });
});
