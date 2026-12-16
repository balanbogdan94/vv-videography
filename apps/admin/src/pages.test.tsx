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
});
