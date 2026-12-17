import type { Asset, Category, Video } from "@vv/contracts";

export type VideoFormat = "portrait" | "landscape";
export type SourceType = "file" | "youtube";
export type Localized = { ro: string; en: string };
export const formLanguages = ["ro", "en"] as const;

export type VideoFormValues = {
  title: Localized;
  description: Localized;
  categoryId: string;
  sourceType: SourceType;
  format: VideoFormat;
  youtubeUrl: string;
  asset: Asset | undefined;
  poster: Asset | undefined;
  featured: boolean;
  includeInSite: boolean;
};

export type FormUpdate = (patch: Partial<VideoFormValues>) => void;

export function initialFormValues(
  video: Video | undefined,
  categories: Category[],
): VideoFormValues {
  return {
    title: video?.title || { ro: "", en: "" },
    description: video?.description || { ro: "", en: "" },
    categoryId: video?.categoryId || categories[0]?.id || "",
    sourceType: video?.source.type || "file",
    format: video?.format || "portrait",
    youtubeUrl:
      video?.source.type === "youtube"
        ? `https://www.youtube.com/watch?v=${video.source.youtubeId}`
        : "",
    asset:
      video?.source.type === "file"
        ? {
            id: video.source.assetId,
            url: video.fileUrl || "",
            kind: "video",
            contentType: "",
            bytes: 0,
          }
        : undefined,
    poster: video?.thumbnailAssetId
      ? {
          id: video.thumbnailAssetId,
          url: video.thumbnailUrl || "",
          kind: "thumbnail",
          contentType: "",
          bytes: 0,
        }
      : undefined,
    featured: video?.featured || false,
    includeInSite: video?.includeInSite || false,
  };
}

// Shape validated by videoInputSchema before anything is sent to the API.
export function toVideoInputCandidate(
  values: VideoFormValues,
  youtubeId: string | null,
) {
  return {
    title: values.title,
    description: values.description,
    categoryId: values.categoryId,
    format: values.format,
    source:
      values.sourceType === "file"
        ? { type: "file", assetId: values.asset?.id || "" }
        : { type: "youtube", youtubeId: youtubeId || "" },
    thumbnailAssetId:
      values.sourceType === "file" ? values.poster?.id : undefined,
    featured: values.featured,
    includeInSite: values.includeInSite,
  };
}

export function validationMessages(
  issues: { path: PropertyKey[]; message: string }[],
) {
  return issues.map(({ path, message }) => {
    if (path[0] !== "title") return message;
    const language = path[1] === "ro" ? "română" : "engleză";
    return `Introdu un titlu în ${language}, de cel mult 200 de caractere.`;
  });
}

export function saveMessage(includeInSite: boolean) {
  return includeInSite
    ? "Videoul a fost salvat în selecție. Salvarea nu actualizează site-ul."
    : "Ciorna a fost salvată în bibliotecă. Salvarea nu actualizează site-ul.";
}
