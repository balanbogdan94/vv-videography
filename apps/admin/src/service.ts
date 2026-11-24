import { z } from "zod";
import {
  assetSchema,
  snapshotSchema,
  publicationSchema,
  uploadTicketSchema,
  type Asset,
  type Category,
  type Principal,
  type Publication,
  type Settings,
  type Snapshot,
  type VideoInput,
} from "@vv/contracts";
import { demoService } from "./service-demo";

const configuredMode = import.meta.env.VITE_DATA_MODE;
if (configuredMode && !["api", "demo"].includes(configuredMode))
  throw new Error("VITE_DATA_MODE must be api or demo.");
export const isDemo =
  configuredMode === "demo" || (!configuredMode && import.meta.env.DEV);
const apiBase = (import.meta.env.VITE_API_BASE_URL || "/api/admin").replace(
  /\/$/,
  "",
);
export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}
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
async function request<T>(
  path: string,
  schema: z.ZodType<T>,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${apiBase}${path}`, {
    ...options,
    credentials: "same-origin",
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
  if (!response.ok)
    throw new ApiError(
      response.status === 401
        ? "Sesiunea a expirat. Autentifică-te din nou."
        : response.status === 403
          ? "Contul nu are rolul admin."
          : "Serviciul de conținut nu este disponibil. Reîncearcă.",
      response.status,
    );
  if (response.status === 204) return schema.parse(undefined);
  try {
    return schema.parse(await response.json());
  } catch {
    throw new ApiError(
      "Serviciul de conținut a trimis un răspuns neașteptat.",
      502,
    );
  }
}
const emptyResponse = z.unknown().transform(() => undefined);
const apiService: ContentService = {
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
    await new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const abort = () => xhr.abort();
      const clean = () => signal?.removeEventListener("abort", abort);
      xhr.open("PUT", ticket.uploadUrl);
      xhr.setRequestHeader("x-ms-blob-type", "BlockBlob");
      xhr.setRequestHeader(
        "Content-Type",
        file.type || "application/octet-stream",
      );
      xhr.upload.onprogress = (event) =>
        onProgress?.(
          event.lengthComputable
            ? Math.round((event.loaded / event.total) * 100)
            : null,
        );
      xhr.onload = () => {
        clean();
        if (xhr.status >= 200 && xhr.status < 300) resolve();
        else reject(new Error("Upload-ul a eșuat. Poți reîncerca."));
      };
      xhr.onerror = () => {
        clean();
        reject(new Error("Conexiunea s-a întrerupt. Reîncearcă upload-ul."));
      };
      xhr.onabort = () => {
        clean();
        reject(new DOMException("Upload anulat.", "AbortError"));
      };
      if (signal?.aborted) {
        reject(new DOMException("Upload anulat.", "AbortError"));
        return;
      }
      signal?.addEventListener("abort", abort, { once: true });
      xhr.send(file);
    });
    return request(
      `/uploads/${encodeURIComponent(ticket.assetId)}/complete`,
      assetSchema,
      { method: "POST", signal, body: "{}" },
    );
  },
};
export const contentService: ContentService = isDemo ? demoService : apiService;
export async function getPrincipal(): Promise<Principal | null> {
  if (isDemo)
    return sessionStorage.getItem("vv-admin:session") === "demo"
      ? {
          userId: "demo",
          userDetails: "Vlad Vira / demo",
          userRoles: ["admin"],
          identityProvider: "demo",
        }
      : null;
  const response = await fetch("/.auth/me", { credentials: "same-origin" });
  if (!response.ok)
    throw new Error(
      "Autentificarea Azure Static Web Apps nu este disponibilă.",
    );
  const principal = z
    .object({
      clientPrincipal: z
        .object({
          userId: z.string(),
          userDetails: z.string(),
          userRoles: z.array(z.string()),
          identityProvider: z.string(),
        })
        .nullable(),
    })
    .parse(await response.json());
  return principal.clientPrincipal;
}
export function signIn(): void {
  if (isDemo) sessionStorage.setItem("vv-admin:session", "demo");
  else
    location.assign(
      `/.auth/login/aad?post_login_redirect_uri=${encodeURIComponent(new URL("/videos", location.origin).href)}`,
    );
}
export function signOut(): void {
  if (isDemo) sessionStorage.removeItem("vv-admin:session");
  else
    location.assign(
      `/.auth/logout?post_logout_redirect_uri=${encodeURIComponent(location.origin)}`,
    );
}
