import { useState } from "react";
import type { Category } from "@vv/contracts";
import { useCommand } from "@/hooks/use-command";
import { swapItems } from "@/lib/swap-items";
import { contentService } from "@/services/content-service";
import {
  newCategory,
  parseCategories,
  renameCategory,
  type CategoryLanguage,
} from "../models/category-rows";

export function useCategoryRows(initial: Category[]) {
  const [rows, setRows] = useState(initial);
  const [error, setError] = useState("");
  const save = useCommand(
    (categories: Category[]) => contentService.saveCategories(categories),
    "Categoriile au fost salvate.",
  );

  function add() {
    setRows([...rows, newCategory(rows.length)]);
  }
  function rename(id: string, language: CategoryLanguage, value: string) {
    setRows(renameCategory(rows, id, language, value));
  }
  function move(index: number, delta: number) {
    const next = swapItems(rows, index, delta);
    if (next) setRows(next);
  }
  function submit() {
    const parsed = parseCategories(rows);
    if (!parsed.success) {
      setError("Completează numele fiecărei categorii în română și engleză.");
      return;
    }
    setError("");
    save.mutate(parsed.data);
  }

  return { rows, error, save, add, rename, move, submit };
}
