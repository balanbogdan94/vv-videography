import { hasAdminRole, type Principal } from "@vv/contracts";

export type AccessFailure = 401 | 403;

export const accessCopy = {
  checking: {
    title: "Verificăm accesul.",
    detail: "Verificăm sesiunea înainte să deschidem studioul.",
  },
  "signed-out": {
    title: "Intră în studio.",
    detail: "Conectează-te cu contul Microsoft autorizat pentru studio.",
  },
  unavailable: {
    title: "Nu am putut verifica accesul.",
    detail:
      "Verifică conexiunea și încearcă din nou. Studioul rămâne închis până când accesul poate fi verificat.",
  },
  denied: {
    title: "Acces refuzat.",
    detail:
      "Contul conectat nu are acces la studio. Schimbă contul sau cere acces administratorului.",
  },
  expired: {
    title: "Sesiunea a expirat.",
    detail: "Reconectează-te pentru a reveni la această pagină.",
  },
} as const;

export type ScreenState = keyof typeof accessCopy;
export type AccessState = ScreenState | "authorized";

export function deriveAccessState({
  failure,
  isPending,
  isError,
  isFetching,
  principal,
}: {
  failure?: AccessFailure;
  isPending: boolean;
  isError: boolean;
  isFetching: boolean;
  principal?: Principal | null;
}): AccessState {
  if (failure === 401) return "expired";
  if (failure === 403) return "denied";
  if (isPending || (isError && isFetching)) return "checking";
  if (isError) return "unavailable";
  if (!principal) return "signed-out";
  return hasAdminRole(principal) && principal.identityProvider === "aad"
    ? "authorized"
    : "denied";
}
