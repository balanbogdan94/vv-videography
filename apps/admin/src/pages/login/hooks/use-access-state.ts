import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "@tanstack/react-router";
import { workspacePath } from "@/lib/workspace-path";
import { onAccessFailure } from "@/services/api-client";
import { getPrincipal } from "@/services/auth";
import { deriveAccessState, type AccessFailure } from "../models/access-state";

export function useAccessState() {
  const client = useQueryClient();
  const auth = useQuery({
    queryKey: ["principal"],
    queryFn: ({ signal }) => getPrincipal(signal),
    networkMode: "always",
  });
  const { pathname, href, search } = useLocation();
  const onLogin = pathname === "/login" || pathname === "/login/";
  const returnTo = workspacePath(search.returnTo);
  const [failure, setFailure] = useState<AccessFailure>();

  useEffect(
    () =>
      onAccessFailure((status) => {
        setFailure((current) => current ?? status);
        client.removeQueries({ queryKey: ["snapshot"] });
      }),
    [client],
  );

  const state = deriveAccessState({
    failure,
    isPending: auth.isPending,
    isError: auth.isError,
    isFetching: auth.isFetching,
    principal: auth.data,
  });

  return {
    state,
    failure,
    onLogin,
    returnTo,
    href,
    retry: () => void auth.refetch(),
  };
}
