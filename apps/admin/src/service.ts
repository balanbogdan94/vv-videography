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
import { workspacePath } from "./login-path";

const isLocalDevelopment =
  import.meta.env.DEV &&
  ["127.0.0.1", "localhost", "[::1]"].includes(globalThis.location?.hostname);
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
type AccessFailure = 401 | 403;
const accessListeners = new Set<(status: AccessFailure) => void>();

export function onAccessFailure(listener: (status: AccessFailure) => void) {
  accessListeners.add(listener);
  return () => {
    accessListeners.delete(listener);
  };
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
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      const status = response.status;
      accessListeners.forEach((listener) => listener(status));
    }
    throw new ApiError(
      response.status === 401
        ? "Sesiunea a expirat. Autentifică-te din nou."
        : response.status === 403
          ? "Contul nu are rolul admin."
          : "Serviciul de conținut nu este disponibil. Reîncearcă.",
      response.status,
    );
  }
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
export async function getPrincipal(
  signal?: AbortSignal,
): Promise<Principal | null> {
  const timeout = AbortSignal.timeout(12_000);
  const response = await fetch("/.auth/me", {
    credentials: "same-origin",
    cache: "no-store",
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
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
export function signInHref(returnTo: string): string {
  const destination = new URL(workspacePath(returnTo), location.origin);
  return `/.auth/login/aad?post_login_redirect_uri=${encodeURIComponent(destination.href)}`;
}

export function signOutHref(): string {
  // SWA CLI prepends the origin to the logout redirect path.
  const destination = isLocalDevelopment
    ? "/login"
    : new URL("/login", location.origin).href;
  return `/.auth/logout?post_logout_redirect_uri=${encodeURIComponent(destination)}`;
}
