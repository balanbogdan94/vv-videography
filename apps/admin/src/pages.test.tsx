// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { VideosPage } from "./pages";
import { StudioProvider } from "./state";
import { seedExamples } from "./service-demo";

beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
    removeItem: (key: string) => store.delete(key),
  });
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  seedExamples();
});

async function renderVideos() {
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
      <StudioProvider>
        <RouterProvider router={router} />
      </StudioProvider>
    </QueryClientProvider>,
  );
  await screen.findByRole("heading", { level: 1 });
}

describe("Biblioteca de videouri", () => {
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
});
