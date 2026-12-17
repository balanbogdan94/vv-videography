import { z } from "zod";
import {
  assetSchema,
  snapshotSchema,
  publicationSchema,
  uploadTicketSchema,
  type Asset,
  type Category,
  type Publication,
  type Settings,
  type Snapshot,
  type VideoInput,
} from "@vv/contracts";
import { request } from "./api-client";
import { putBlob } from "./blob-upload";

export type UploadOptions = {
  file: File;
  kind: "video" | "thumbnail";
  signal?: AbortSignal;
  onProgress?: (percent: number | null) => void;
};
export interface ContentService {
  getSnapshot(signal?: AbortSignal): Promise<Snapshot>;
  saveVideo(input: VideoInput, id?: string): Promise<void>;
  deleteVideo(id: string): Promise<void>;
  reorderVideos(ids: string[]): Promise<void>;
  saveCategories(categories: Category[]): Promise<void>;
  saveSettings(settings: Settings): Promise<void>;
  publish(): Promise<Publication>;
  upload(options: UploadOptions): Promise<Asset>;
}

const emptyResponse = z.unknown().transform(() => undefined);

export const contentService: ContentService = {
  getSnapshot: (signal) => request("/snapshot", snapshotSchema, { signal }),
  saveVideo: (input, id) =>
    request(
      id ? `/videos/${encodeURIComponent(id)}` : "/videos",
      emptyResponse,
      { method: id ? "PUT" : "POST", body: JSON.stringify(input) },
    ),
  deleteVideo: (id) =>
    request(`/videos/${encodeURIComponent(id)}`, emptyResponse, {
      method: "DELETE",
    }),
  reorderVideos: (ids) =>
    request("/videos/order", emptyResponse, {
      method: "PUT",
      body: JSON.stringify({ ids }),
    }),
  saveCategories: (categories) =>
    request("/categories", emptyResponse, {
      method: "PUT",
      body: JSON.stringify({ categories }),
    }),
  saveSettings: (settings) =>
    request("/settings", emptyResponse, {
      method: "PUT",
      body: JSON.stringify(settings),
    }),
  publish: () =>
    request("/publications", publicationSchema, { method: "POST", body: "{}" }),
  async upload({ file, kind, signal, onProgress }) {
    const ticket = await request("/uploads", uploadTicketSchema, {
      method: "POST",
      signal,
      body: JSON.stringify({
        fileName: file.name,
        contentType: file.type,
        bytes: file.size,
        kind,
      }),
    });
    if (new URL(ticket.uploadUrl).protocol !== "https:")
      throw new Error("Destinația upload-ului trebuie să folosească HTTPS.");
    await putBlob({ uploadUrl: ticket.uploadUrl, file, signal, onProgress });
    return request(
      `/uploads/${encodeURIComponent(ticket.assetId)}/complete`,
      assetSchema,
      { method: "POST", signal, body: "{}" },
    );
  },
};
