import type { VideoFormat } from "./video-form";

export type UploadKind = "video" | "thumbnail";

const MAX_VIDEO = 500 * 1024 * 1024;
const MAX_IMAGE = 10 * 1024 * 1024;

// Returns the message to show for a rejected file, or null when it is acceptable.
export function uploadFileError(file: File, kind: UploadKind): string | null {
  const allowed =
    kind === "video"
      ? ["video/mp4", "video/webm"]
      : ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type))
    return kind === "video"
      ? "Alege un fișier MP4 sau WebM."
      : "Alege o imagine JPG, PNG sau WebP.";
  if (!file.size || file.size > (kind === "video" ? MAX_VIDEO : MAX_IMAGE))
    return kind === "video"
      ? "Fișierul trebuie să aibă între 1 byte și 500 MB."
      : "Imaginea trebuie să aibă între 1 byte și 10 MB.";
  return null;
}

export async function assertThumbnailRatio(file: File, format?: VideoFormat) {
  const bitmap = await createImageBitmap(file);
  const ratio = bitmap.width / bitmap.height;
  bitmap.close();
  const expected = format === "portrait" ? 9 / 16 : 16 / 9;
  if (Math.abs(ratio - expected) > 0.035)
    throw new Error(
      `Alege o imagine cu raport ${format === "portrait" ? "9:16" : "16:9"}.`,
    );
}
