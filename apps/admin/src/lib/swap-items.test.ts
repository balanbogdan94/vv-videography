import { expect, it } from "vitest";
import { swapItems } from "./swap-items";

it("swaps an item with its neighbour without mutating the input", () => {
  const items = ["a", "b", "c"];
  expect(swapItems(items, 0, 1)).toEqual(["b", "a", "c"]);
  expect(swapItems(items, 2, -1)).toEqual(["a", "c", "b"]);
  expect(items).toEqual(["a", "b", "c"]);
});

it("returns null when either position is out of range", () => {
  expect(swapItems(["a", "b"], 0, -1)).toBeNull();
  expect(swapItems(["a", "b"], 1, 1)).toBeNull();
  expect(swapItems(["a", "b"], -1, 1)).toBeNull();
});
