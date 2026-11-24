import { describe, it, expect } from "vitest";
import {
  hasAdminRole,
  videoInputSchema,
  youtubeIdFromUrl,
  type Principal,
} from "./index";
const video = {
  title: { ro: "Un film", en: "A film" },
  description: { ro: "", en: "" },
  categoryId: "commercial",
  format: "portrait",
  source: { type: "file", assetId: "asset-123" },
  featured: false,
  includeInSite: false,
};
describe("Conținut video", () => {
  it("cere thumbnail pentru fișiere proprii și titlu în ambele limbi", () => {
    expect(videoInputSchema.safeParse(video).success).toBe(false);
    expect(
      videoInputSchema.safeParse({ ...video, thumbnailAssetId: "poster" })
        .success,
    ).toBe(true);
    expect(
      videoInputSchema.safeParse({
        ...video,
        thumbnailAssetId: "poster",
        title: { ro: "Film", en: "  " },
      }).success,
    ).toBe(false);
  });
  it("acceptă YouTube fără un thumbnail încărcat manual", () => {
    expect(
      videoInputSchema.safeParse({
        ...video,
        source: { type: "youtube", youtubeId: "aqz-KE-bpKQ" },
      }).success,
    ).toBe(true);
  });
});
describe("Linkuri YouTube", () => {
  it.each([
    "https://youtube.com/watch?v=aqz-KE-bpKQ&t=10",
    "https://youtu.be/aqz-KE-bpKQ",
    "https://www.youtube.com/shorts/aqz-KE-bpKQ",
    "https://m.youtube.com/embed/aqz-KE-bpKQ",
  ])("extrage ID-ul din %s", (url) =>
    expect(youtubeIdFromUrl(url)).toBe("aqz-KE-bpKQ"),
  );
  it.each([
    "https://youtube.com.attacker.test/watch?v=aqz-KE-bpKQ",
    "http://youtube.com/watch?v=aqz-KE-bpKQ",
    "javascript:alert(1)",
    "https://youtube.com/watch?v=wrong",
    "nu e un URL",
  ])("respinge %s", (url) => expect(youtubeIdFromUrl(url)).toBeNull());
});
it("un utilizator autentificat nu primește implicit rolul admin", () => {
  const principal: Principal = {
    userId: "1",
    userDetails: "user",
    identityProvider: "aad",
    userRoles: ["anonymous", "authenticated"],
  };
  expect(hasAdminRole(principal)).toBe(false);
  expect(
    hasAdminRole({
      ...principal,
      userRoles: [...principal.userRoles, "admin"],
    }),
  ).toBe(true);
  expect(hasAdminRole(null)).toBe(false);
});
