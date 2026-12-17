import { describe, expect, it } from "vitest";
import { uploadFileError } from "./upload-rules";

const file = (type: string, size = 1) =>
  Object.defineProperty(new File(["x"], "f", { type }), "size", {
    value: size,
  });

describe("Reguli de upload", () => {
  it("acceptă MP4/WebM pentru video și JPG/PNG/WebP pentru thumbnail", () => {
    expect(uploadFileError(file("video/mp4"), "video")).toBeNull();
    expect(uploadFileError(file("video/webm"), "video")).toBeNull();
    expect(uploadFileError(file("image/webp"), "thumbnail")).toBeNull();
  });
  it("respinge tipurile greșite pentru fiecare fel de fișier", () => {
    expect(uploadFileError(file("image/png"), "video")).toBe(
      "Alege un fișier MP4 sau WebM.",
    );
    expect(uploadFileError(file("video/mp4"), "thumbnail")).toBe(
      "Alege o imagine JPG, PNG sau WebP.",
    );
  });
  it("respinge fișierele goale sau peste limită (500 MB video, 10 MB imagine)", () => {
    expect(uploadFileError(file("video/mp4", 0), "video")).toMatch(
      /între 1 byte și 500 MB/,
    );
    expect(
      uploadFileError(file("video/mp4", 500 * 1024 * 1024 + 1), "video"),
    ).toMatch(/500 MB/);
    expect(
      uploadFileError(file("image/png", 10 * 1024 * 1024 + 1), "thumbnail"),
    ).toMatch(/10 MB/);
    expect(
      uploadFileError(file("image/png", 10 * 1024 * 1024), "thumbnail"),
    ).toBeNull();
  });
});
