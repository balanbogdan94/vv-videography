// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import type { Snapshot } from "@vv/contracts";
import { VideoEditorPage } from "./index";

const snapshot: Snapshot = {
  videos: [],
  categories: [
    { id: "commercial", name: { ro: "Comercial", en: "Commercial" }, order: 0 },
  ],
  settings: { displayName: "Studio", email: "", phone: "", instagramUrl: "" },
  publication: null,
};

afterEach(() => vi.unstubAllGlobals());

it("salvează un film YouTube ca ciornă și revine în bibliotecă", async () => {
  const fetch = vi
    .fn<typeof globalThis.fetch>()
    .mockImplementation(async (_input, init) =>
      init?.method === "POST"
        ? new Response(null, { status: 204 })
        : Response.json(snapshot),
    );
  vi.stubGlobal("fetch", fetch);
  const root = createRootRoute();
  const router = createRouter({
    routeTree: root.addChildren([
      createRoute({
        getParentRoute: () => root,
        path: "/videos/new",
        component: VideoEditorPage,
      }),
      createRoute({
        getParentRoute: () => root,
        path: "/videos",
        component: () => <h1>Biblioteca</h1>,
      }),
    ]),
    history: createMemoryHistory({ initialEntries: ["/videos/new"] }),
  });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );

  await userEvent.click(await screen.findByRole("radio", { name: "YouTube" }));
  await userEvent.type(
    screen.getByRole("textbox", { name: "Titlu în română" }),
    "Studiu",
  );
  await userEvent.type(
    screen.getByRole("textbox", { name: "Titlu în engleză" }),
    "Study",
  );
  await userEvent.type(
    screen.getByRole("textbox", { name: /Link YouTube/ }),
    "https://youtu.be/abcdefghijk",
  );
  await userEvent.click(
    screen.getByRole("button", { name: "Salvează ciorna" }),
  );

  const post = await waitFor(() => {
    const call = fetch.mock.calls.find(([, init]) => init?.method === "POST");
    expect(call).toBeDefined();
    return call!;
  });
  expect(post[0]).toBe("/api/admin/videos");
  expect(JSON.parse(String(post[1]?.body))).toMatchObject({
    title: { ro: "Studiu", en: "Study" },
    categoryId: "commercial",
    source: { type: "youtube", youtubeId: "abcdefghijk" },
    featured: false,
    includeInSite: false,
  });
  expect(
    await screen.findByRole("heading", { name: "Biblioteca" }),
  ).toBeInTheDocument();
});
