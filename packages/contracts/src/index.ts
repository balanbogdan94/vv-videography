import { z } from "zod";

export const localizedTextSchema = z.object({
  ro: z.string().trim().min(1).max(200),
  en: z.string().trim().min(1).max(200),
});
export const categorySchema = z.object({
  id: z.string().min(1),
  name: localizedTextSchema,
  order: z.number().int().nonnegative(),
});
export const videoFields = z.object({
  title: localizedTextSchema,
  description: z.object({
    ro: z.string().trim().max(6000),
    en: z.string().trim().max(6000),
  }),
  categoryId: z.string().min(1, "Alege o categorie."),
  format: z.enum(["landscape", "portrait"]),
  source: z.discriminatedUnion("type", [
    z.object({
      type: z.literal("file"),
      assetId: z.string().min(1, "Adaugă fișierul video."),
    }),
    z.object({
      type: z.literal("youtube"),
      youtubeId: z
        .string()
        .regex(/^[A-Za-z0-9_-]{11}$/, "Link YouTube invalid."),
    }),
  ]),
  thumbnailAssetId: z.string().optional(),
  featured: z.boolean(),
  includeInSite: z.boolean(),
});
export const videoInputSchema = videoFields.superRefine((video, context) => {
  if (video.source.type === "file" && !video.thumbnailAssetId)
    context.addIssue({
      code: "custom",
      path: ["thumbnailAssetId"],
      message: "Adaugă un thumbnail în formatul filmului.",
    });
});
export const videoSchema = videoFields.extend({
  id: z.string().min(1),
  order: z.number().int().nonnegative(),
  updatedAt: z.string(),
  thumbnailUrl: z.string().optional(),
  fileUrl: z.string().optional(),
});
export const settingsSchema = z.object({
  displayName: z.string().trim().min(1).max(100),
  email: z.string().email().or(z.literal("")),
  phone: z.string().max(40),
  instagramUrl: z.string().url().or(z.literal("")),
});
export const publicationSchema = z.object({
  id: z.string(),
  revision: z.string(),
  status: z.enum(["building", "published", "failed"]),
  startedAt: z.string(),
  finishedAt: z.string().optional(),
  count: z.number().int().nonnegative(),
  message: z.string().optional(),
});
export const snapshotSchema = z.object({
  videos: z.array(videoSchema),
  categories: z.array(categorySchema),
  settings: settingsSchema,
  publication: publicationSchema.nullable(),
  contentUpdatedAt: z.string().optional(),
});
export const assetSchema = z.object({
  id: z.string(),
  url: z.string(),
  kind: z.enum(["video", "thumbnail"]),
  contentType: z.string(),
  bytes: z.number().nonnegative(),
});
export const uploadTicketSchema = z.object({
  assetId: z.string(),
  uploadUrl: z.string().url(),
});
export type VideoInput = z.infer<typeof videoInputSchema>;
export type Video = z.infer<typeof videoSchema>;
export type Category = z.infer<typeof categorySchema>;
export type Settings = z.infer<typeof settingsSchema>;
export type Publication = z.infer<typeof publicationSchema>;
export type Snapshot = z.infer<typeof snapshotSchema>;
export type Asset = z.infer<typeof assetSchema>;
export type Principal = {
  userId: string;
  userDetails: string;
  userRoles: string[];
  identityProvider: string;
};
export function hasAdminRole(principal: Principal | null): boolean {
  return principal?.userRoles.includes("admin") === true;
}
export function youtubeIdFromUrl(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    const id =
      host === "youtu.be"
        ? url.pathname.slice(1).split("/")[0]
        : ["youtube.com", "m.youtube.com"].includes(host)
          ? url.searchParams.get("v") ||
            (/^\/(shorts|embed)\//.test(url.pathname)
              ? url.pathname.split("/")[2]
              : "")
          : "";
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}
