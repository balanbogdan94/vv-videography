// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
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
import { VideosPage } from "./index";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { Snapshot } from "@vv/contracts";

const snapshot: Snapshot = {
  videos: ["Studiu de mișcare", "Concert", "Ocean"].map((title, order) => ({
    id: `video-${order}`,
    order,
    title: { ro: title, en: title },
    description: { ro: "", en: "" },
    categoryId: "commercial",
    format: "landscape",
    source: { type: "youtube", youtubeId: "abcdefghijk" },
    updatedAt: "2026-01-01T00:00:00.000Z",
    featured: true,
    includeInSite: true,
  })),
  categories: [
    { id: "commercial", name: { ro: "Comercial", en: "Commercial" }, order: 0 },
  ],
  settings: { displayName: "Studio", email: "", phone: "", instagramUrl: "" },
  publication: null,
};

afterEach(() => vi.unstubAllGlobals());

async function renderVideos(data = snapshot) {
  const fetch = vi
    .fn<typeof globalThis.fetch>()
    .mockImplementation(async () => Response.json(data));
  vi.stubGlobal("fetch", fetch);
  const root = createRootRoute();
  const router = createRouter({
    routeTree: root.addChildren([
      createRoute({
        getParentRoute: () => root,
        path: "/",
        component: VideosPage,
      }),
    ]),
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  render(
    <QueryClientProvider client={new QueryClient()}>
      <TooltipProvider>
        <RouterProvider router={router} />
      </TooltipProvider>
    </QueryClientProvider>,
  );
  await screen.findByRole("heading", { level: 1 });
  return fetch;
}

describe("Biblioteca de videouri", () => {
  it("păstrează biblioteca goală când API-ul nu returnează videouri", async () => {
    const fetch = await renderVideos({ ...snapshot, videos: [] });
    expect(fetch).toHaveBeenCalledWith(
      "/api/admin/snapshot",
      expect.anything(),
    );
    expect(
      screen.getByRole("link", { name: "Adaugă primul video" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /încarcă exemple/i }),
    ).not.toBeInTheDocument();
  });
  it("afișează proiectele și filtrează după căutare", async () => {
    await renderVideos();
    const status = await screen.findByRole("status", { name: "" });
    const total = Number(status.textContent?.match(/\d+/)?.[0]);
    expect(total).toBeGreaterThan(0);
    await userEvent.type(
      screen.getByRole("searchbox", { name: "Caută un video" }),
      "zzz-inexistent",
    );
    expect(await screen.findByText("0 rezultate")).toBeInTheDocument();
  });
  it("arată în listă doar starea esențială, iar acțiunile stau în meniul rândului", async () => {
    await renderVideos();
    expect(
      screen.getAllByRole("img", { name: "Pe prima pagină" }),
    ).toHaveLength(3);
    expect(
      screen.queryByRole("img", { name: "Ciornă" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("columnheader", { name: "Format" }),
    ).not.toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "Acțiuni pentru Studiu de mișcare" }),
    );
    expect(
      await screen.findByRole("menuitem", { name: "Mută jos" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("menuitem", { name: "Șterge" }),
    ).toBeInTheDocument();
  });
  it("păstrează doar căutarea în pagină, iar celelalte filtre stau în panoul lateral", async () => {
    await renderVideos();
    expect(
      screen.getByRole("searchbox", { name: "Caută un video" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("combobox", { name: "Categorie" }),
    ).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Filtre" }));
    for (const name of ["Categorie", "Format", "Stare"])
      expect(await screen.findByRole("combobox", { name })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Resetează filtrele" }),
    ).toBeDisabled();
  });
  it("cere confirmarea ștergerii cu numele filmului și buton destructiv", async () => {
    await renderVideos();
    await userEvent.click(
      screen.getByRole("button", { name: "Acțiuni pentru Studiu de mișcare" }),
    );
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Șterge" }),
    );
    expect(
      await screen.findByRole("heading", {
        name: "Ștergi „Studiu de mișcare”?",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Șterge video" }),
    ).toBeInTheDocument();
  });
  it("salvează ordinea nouă când mutăm un film mai jos", async () => {
    const fetch = await renderVideos();
    await userEvent.click(
      screen.getByRole("button", { name: "Acțiuni pentru Studiu de mișcare" }),
    );
    await userEvent.click(
      await screen.findByRole("menuitem", { name: "Mută jos" }),
    );
    await waitFor(() =>
      expect(fetch).toHaveBeenCalledWith(
        "/api/admin/videos/order",
        expect.objectContaining({
          method: "PUT",
          body: JSON.stringify({ ids: ["video-1", "video-0", "video-2"] }),
        }),
      ),
    );
  });
});
