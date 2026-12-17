import { categorySchema, type Category } from "@vv/contracts";

export const categoryLanguages = ["ro", "en"] as const;
export type CategoryLanguage = (typeof categoryLanguages)[number];

export function newCategory(order: number): Category {
  return { id: crypto.randomUUID(), name: { ro: "", en: "" }, order };
}

export function renameCategory(
  rows: Category[],
  id: string,
  language: CategoryLanguage,
  value: string,
): Category[] {
  return rows.map((row) =>
    row.id === id ? { ...row, name: { ...row.name, [language]: value } } : row,
  );
}

export function parseCategories(rows: Category[]) {
  return categorySchema
    .array()
    .safeParse(rows.map((row, order) => ({ ...row, order })));
}
