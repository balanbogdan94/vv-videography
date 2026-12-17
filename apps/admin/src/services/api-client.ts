import { z } from "zod";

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

export async function request<T>(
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
