// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { Snapshot } from "@vv/contracts";
import { CategoriesPage } from "./index";

const snapshot: Snapshot = {
  videos: [],
  categories: [
    { id: "a", name: { ro: "Comercial", en: "Commercial" }, order: 0 },
    { id: "b", name: { ro: "Nuntă", en: "Wedding" }, order: 1 },
  ],
  settings: { displayName: "Studio", email: "", phone: "", instagramUrl: "" },
  publication: null,
};

afterEach(() => vi.unstubAllGlobals());

it("salvează categoriile în noua ordine, cu ordinea renumerotată", async () => {
  const fetch = vi
    .fn<typeof globalThis.fetch>()
    .mockImplementation(async (_input, init) =>
      init?.method === "PUT"
        ? new Response(null, { status: 204 })
        : Response.json(snapshot),
    );
  vi.stubGlobal("fetch", fetch);
  render(
    <QueryClientProvider client={new QueryClient()}>
      <CategoriesPage />
    </QueryClientProvider>,
  );

  await userEvent.click(
    await screen.findByRole("button", { name: "Mută jos Comercial" }),
  );
  await userEvent.click(
    screen.getByRole("button", { name: "Salvează categoriile" }),
  );

  const put = await waitFor(() => {
    const call = fetch.mock.calls.find(([, init]) => init?.method === "PUT");
    expect(call).toBeDefined();
    return call!;
  });
  expect(put[0]).toBe("/api/admin/categories");
  expect(JSON.parse(String(put[1]?.body)).categories).toEqual([
    { id: "b", name: { ro: "Nuntă", en: "Wedding" }, order: 0 },
    { id: "a", name: { ro: "Comercial", en: "Commercial" }, order: 1 },
  ]);
});
