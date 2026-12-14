import {
  snapshotSchema,
  settingsSchema,
  videoInputSchema,
  categorySchema,
  type Asset,
  type Snapshot,
  type Video,
} from "@vv/contracts";
import type { ContentService, UploadOptions } from "./service";
const key = "vv-admin:content:v1";
const defaultSnapshot = (): Snapshot => ({
  videos: [],
  categories: [
    { id: "commercial", name: { ro: "Comercial", en: "Commercial" }, order: 0 },
    { id: "events", name: { ro: "Evenimente", en: "Events" }, order: 1 },
  ],
  settings: {
    displayName: "Vlad Vira",
    email: "",
    phone: "",
    instagramUrl: "",
  },
  publication: null,
});
export function readDemoSnapshot(
  storage: Pick<Storage, "getItem"> = localStorage,
): Snapshot {
  const data = storage.getItem(key);
  if (!data) return defaultSnapshot();
  const result = snapshotSchema.safeParse(JSON.parse(data));
  if (!result.success)
    throw new Error(
      "Datele demo salvate sunt incompatibile cu această versiune.",
    );
  return result.data;
}
function persist(snapshot: Snapshot): void {
  localStorage.setItem(key, JSON.stringify(snapshot));
}
function persistContent(snapshot: Snapshot): void {
  persist({ ...snapshot, contentUpdatedAt: new Date().toISOString() });
}
export function validateCategoryReferences(snapshot: Snapshot): void {
  if (
    snapshot.videos.some(
      (video) =>
        !snapshot.categories.some(
          (category) => category.id === video.categoryId,
        ),
    )
  )
    throw new Error("O categorie folosită de un video nu poate fi eliminată.");
  if (
    new Set(snapshot.categories.map((c) => c.id)).size !==
    snapshot.categories.length
  )
    throw new Error("Categoriile trebuie să aibă ID-uri unice.");
}
const objectUrls = new Map<string, string>();
async function openAssets(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("vv-admin-assets", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("assets");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(new Error("Stocarea locală a fișierelor nu este disponibilă."));
  });
}
async function getAssetUrl(id?: string): Promise<string | undefined> {
  if (!id?.startsWith("local:")) return undefined;
  if (objectUrls.has(id)) return objectUrls.get(id);
  const db = await openAssets();
  try {
    const blob = await new Promise<Blob | undefined>((resolve, reject) => {
      const request = db.transaction("assets").objectStore("assets").get(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    if (!blob) return undefined;
    const url = URL.createObjectURL(blob);
    objectUrls.set(id, url);
    return url;
  } finally {
    db.close();
  }
}
async function saveAsset({
  file,
  kind,
  signal,
  onProgress,
}: UploadOptions): Promise<Asset> {
  if (signal?.aborted)
    throw new DOMException("Pregătire anulată.", "AbortError");
  onProgress?.(null);
  const id = `local:${crypto.randomUUID()}`,
    db = await openAssets();
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction("assets", "readwrite");
      const abort = () => transaction.abort();
      signal?.addEventListener("abort", abort, { once: true });
      transaction.objectStore("assets").put(file, id);
      transaction.oncomplete = () => {
        signal?.removeEventListener("abort", abort);
        resolve();
      };
      transaction.onabort = () => {
        signal?.removeEventListener("abort", abort);
        reject(new DOMException("Pregătire anulată.", "AbortError"));
      };
      transaction.onerror = () =>
        reject(
          new Error(
            "Fișierul nu a putut fi salvat în browser. Verifică spațiul disponibil.",
          ),
        );
    });
  } finally {
    db.close();
  }
  onProgress?.(100);
  const url = URL.createObjectURL(file);
  objectUrls.set(id, url);
  return { id, url, kind, contentType: file.type, bytes: file.size };
}
export const demoService: ContentService = {
  async getSnapshot() {
    const snapshot = readDemoSnapshot();
    if (
      snapshot.publication?.status === "building" &&
      Date.now() - Date.parse(snapshot.publication.startedAt) > 1800
    ) {
      snapshot.publication = {
        ...snapshot.publication,
        status: "published",
        finishedAt: new Date().toISOString(),
        message: "Simulare locală încheiată. Nu a fost declanșat un deploy.",
      };
      persist(snapshot);
    }
    return {
      ...snapshot,
      videos: await Promise.all(
        snapshot.videos.map(async (video) => ({
          ...video,
          thumbnailUrl:
            (await getAssetUrl(video.thumbnailAssetId)) || video.thumbnailUrl,
          fileUrl:
            video.source.type === "file"
              ? await getAssetUrl(video.source.assetId)
              : undefined,
        })),
      ),
    };
  },
  async saveVideo(input, id) {
    const checked = videoInputSchema.parse(input),
      snapshot = readDemoSnapshot();
    if (!snapshot.categories.some((c) => c.id === checked.categoryId))
      throw new Error("Categoria nu mai există. Alege o categorie validă.");
    const existing = id
      ? snapshot.videos.find((video) => video.id === id)
      : undefined;
    if (id && !existing) throw new Error("Videoul nu mai există.");
    const video: Video = {
      ...(existing?.source.type === "youtube" &&
      checked.source.type === "youtube" &&
      existing.source.youtubeId === checked.source.youtubeId
        ? { thumbnailUrl: existing.thumbnailUrl }
        : {}),
      ...checked,
      id: id || crypto.randomUUID(),
      order: existing?.order ?? snapshot.videos.length,
      updatedAt: new Date().toISOString(),
    };
    snapshot.videos = existing
      ? snapshot.videos.map((v) => (v.id === id ? video : v))
      : [...snapshot.videos, video];
    persistContent(snapshot);
  },
  async deleteVideo(id) {
    const snapshot = readDemoSnapshot();
    snapshot.videos = snapshot.videos
      .filter((v) => v.id !== id)
      .map((v, order) => ({ ...v, order }));
    persistContent(snapshot);
  },
  async reorderVideos(ids) {
    const snapshot = readDemoSnapshot();
    if (
      ids.length !== snapshot.videos.length ||
      new Set(ids).size !== ids.length ||
      ids.some((id) => !snapshot.videos.some((v) => v.id === id))
    )
      throw new Error(
        "Ordinea nu mai corespunde listei. Reîncarcă videourile.",
      );
    snapshot.videos = ids.map((id, order) => ({
      ...snapshot.videos.find((v) => v.id === id)!,
      order,
    }));
    persistContent(snapshot);
  },
  async saveCategories(categories) {
    const snapshot = readDemoSnapshot();
    snapshot.categories = categories.map((c, order) =>
      categorySchema.parse({ ...c, order }),
    );
    validateCategoryReferences(snapshot);
    persistContent(snapshot);
  },
  async saveSettings(settings) {
    const snapshot = readDemoSnapshot();
    snapshot.settings = settingsSchema.parse(settings);
    persistContent(snapshot);
  },
  async publish() {
    const snapshot = readDemoSnapshot();
    if (snapshot.publication?.status === "building")
      return snapshot.publication;
    snapshot.publication = {
      id: crypto.randomUUID(),
      revision: `demo-${Date.now()}`,
      status: "building",
      startedAt: new Date().toISOString(),
      count: snapshot.videos.filter((v) => v.includeInSite).length,
    };
    persist(snapshot);
    return snapshot.publication;
  },
  upload: saveAsset,
};
export function seedExamples(): void {
  const snapshot = readDemoSnapshot();
  if (snapshot.videos.length)
    throw new Error("Exemplele pot fi încărcate doar într-o bibliotecă goală.");
  for (const category of defaultSnapshot().categories) {
    if (!snapshot.categories.some((c) => c.id === category.id))
      snapshot.categories.push({
        ...category,
        order: snapshot.categories.length,
      });
  }
  snapshot.videos = [
    {
      id: "example-movement",
      title: { ro: "Studiu de mișcare", en: "A study of movement" },
      image: "dance",
      categoryId: "commercial",
      format: "landscape",
    },
    {
      id: "example-ocean",
      title: { ro: "Între mare și cer", en: "Between sea and sky" },
      image: "ocean",
      categoryId: "commercial",
      format: "landscape",
    },
    {
      id: "example-concert",
      title: { ro: "Muzică sub cer", en: "Under an open sky" },
      image: "concert-portrait",
      categoryId: "events",
      format: "portrait",
    },
  ].map((item, order) => ({
    id: item.id,
    title: item.title,
    description: {
      ro: "Conținut demonstrativ pentru explorarea interfeței.",
      en: "Illustrative content for exploring the interface.",
    },
    categoryId: item.categoryId,
    format: item.format as Video["format"],
    source: { type: "youtube", youtubeId: "aqz-KE-bpKQ" },
    featured: true,
    includeInSite: true,
    order,
    updatedAt: new Date().toISOString(),
    thumbnailUrl: `/demo/${item.image}.webp`,
  }));
  persistContent(snapshot);
}
