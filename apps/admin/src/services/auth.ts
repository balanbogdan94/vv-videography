import { z } from "zod";
import type { Principal } from "@vv/contracts";
import { workspacePath } from "@/lib/workspace-path";

const isLocalDevelopment =
  import.meta.env.DEV &&
  ["127.0.0.1", "localhost", "[::1]"].includes(globalThis.location?.hostname);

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
