// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Access } from "./access";
import { contentService } from "@/services/content-service";
import { StudioProvider } from "@/providers/studio-provider";

const principal = {
  userId: "vlad",
  userDetails: "vlad",
  userRoles: ["authenticated", "admin"],
  identityProvider: "aad",
};

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function renderAccess(path = "/videos/edit-1?tab=details") {
  const root = createRootRoute({
    component: () => (
      <StudioProvider>
        <Access>
          <Outlet />
        </Access>
      </StudioProvider>
    ),
  });
  const router = createRouter({
    history: createMemoryHistory({ initialEntries: [path] }),
    routeTree: root.addChildren([
      createRoute({
        getParentRoute: () => root,
        path: "/login",
      }),
      createRoute({
        getParentRoute: () => root,
        path: "/videos/$videoId",
        component: () => (
          <>
            <h1>Bibliotecă privată</h1>
            <button
              onClick={() => void contentService.publish().catch(() => {})}
            >
              Publică
            </button>
          </>
        ),
      }),
      createRoute({
        getParentRoute: () => root,
        path: "/videos",
        component: () => <h1>Bibliotecă privată</h1>,
      }),
    ]),
  });
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return router;
}

it("keeps private content hidden and returns login to the same workspace URL", async () => {
  const fetch = vi
    .fn<typeof globalThis.fetch>()
    .mockResolvedValue(Response.json({ clientPrincipal: null }));
  vi.stubGlobal("fetch", fetch);
  const router = renderAccess();

  const login = await screen.findByRole("link", {
    name: "Continuă cu Microsoft",
  });
  expect(router.state.location.pathname).toBe("/login");
  const url = new URL(login.getAttribute("href") ?? "", location.origin);
  expect(url.pathname).toBe("/.auth/login/aad");
  expect(url.searchParams.get("post_login_redirect_uri")).toBe(
    `${location.origin}/videos/edit-1?tab=details`,
  );
  expect(screen.queryByText("Bibliotecă privată")).not.toBeInTheDocument();
  expect(fetch).toHaveBeenCalledTimes(1);
});

it.each(["//[", "//example.com/videos", "/videos/../login"])(
  "ignores an unsafe return path on login: %s",
  async (returnTo) => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(Response.json({ clientPrincipal: principal })),
    );

    const router = renderAccess(
      `/login?returnTo=${encodeURIComponent(returnTo)}`,
    );

    await waitFor(() => expect(router.state.location.pathname).toBe("/videos"));
    expect(
      await screen.findByRole("heading", { name: "Bibliotecă privată" }),
    ).toBeInTheDocument();
  },
);

it("returns an authorized session from login to the requested workspace route", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn<typeof fetch>()
      .mockResolvedValue(Response.json({ clientPrincipal: principal })),
  );
  const target = "/videos/edit-1?tab=details";
  const router = renderAccess(`/login?returnTo=${encodeURIComponent(target)}`);

  expect(
    await screen.findByRole("button", { name: "Publică" }),
  ).toBeInTheDocument();
  expect(router.state.location.href).toBe(target);
});

it.each([
  { identityProvider: "aad", userRoles: ["authenticated"] },
  { identityProvider: "github", userRoles: ["authenticated", "admin"] },
])(
  "denies access for $identityProvider with roles $userRoles",
  async (session) => {
    vi.stubGlobal(
      "fetch",
      vi.fn<typeof fetch>().mockResolvedValue(
        Response.json({
          clientPrincipal: { ...principal, ...session },
        }),
      ),
    );
    renderAccess();

    expect(
      await screen.findByRole("heading", { name: "Acces refuzat." }),
    ).toBeInTheDocument();
    const logout = new URL(
      screen
        .getByRole("link", { name: "Schimbă contul" })
        .getAttribute("href") ?? "",
      location.origin,
    );
    expect(logout.pathname).toBe("/.auth/logout");
    expect(logout.searchParams.get("post_logout_redirect_uri")).toBe("/login");
    expect(screen.queryByText("Bibliotecă privată")).not.toBeInTheDocument();
  },
);

it("fails closed on a malformed session and can recover via a manual retry", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({}))
      .mockResolvedValueOnce(Response.json({ clientPrincipal: principal })),
  );
  renderAccess();

  expect(
    await screen.findByRole("heading", {
      name: "Nu am putut verifica accesul.",
    }),
  ).toBeInTheDocument();
  expect(screen.queryByText("Bibliotecă privată")).not.toBeInTheDocument();
  fireEvent.click(
    screen.getByRole("button", { name: "Reîncearcă verificarea" }),
  );
  expect(
    await screen.findByRole("heading", { name: "Bibliotecă privată" }),
  ).toBeInTheDocument();
});

it.each([
  {
    status: 401,
    title: "Sesiunea a expirat.",
    action: "Reconectează-te cu Microsoft",
  },
  { status: 403, title: "Acces refuzat.", action: "Schimbă contul" },
])(
  "locks the studio on $status without replaying the write",
  async ({ status, title, action }) => {
    const fetch = vi
      .fn<typeof globalThis.fetch>()
      .mockResolvedValueOnce(Response.json({ clientPrincipal: principal }))
      .mockResolvedValueOnce(new Response(null, { status }));
    vi.stubGlobal("fetch", fetch);
    const router = renderAccess();

    fireEvent.click(await screen.findByRole("button", { name: "Publică" }));
    expect(await screen.findByRole("heading", { name: title })).toHaveFocus();
    expect(router.state.location.pathname).toBe("/login");
    expect(screen.getByRole("link", { name: action })).toBeInTheDocument();
    expect(
      screen.getByText(/Modificările nesalvate nu se păstrează/),
    ).toBeInTheDocument();
    expect(screen.queryByText("Bibliotecă privată")).not.toBeInTheDocument();
    expect(fetch).toHaveBeenCalledTimes(2);
  },
);
