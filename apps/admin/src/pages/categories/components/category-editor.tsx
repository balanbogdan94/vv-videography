import { Plus } from "@phosphor-icons/react";
import type { Category } from "@vv/contracts";
import { ErrorBox } from "@/components/error-box";
import { Button } from "@/components/ui/button";
import { useCategoryRows } from "../hooks/use-category-rows";
import { CategoryRow } from "./category-row";

export function CategoryEditor({ initial }: { initial: Category[] }) {
  const { rows, error, save, add, rename, move, submit } =
    useCategoryRows(initial);
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Structura portofoliului</p>
          <h1>Categorii</h1>
          <p className="muted">Nume în ambele limbi și ordine de afișare.</p>
        </div>
        <Button onClick={add}>
          <Plus size={19} />
          Adaugă categorie
        </Button>
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <div className="category-list">
          {rows.map((row, index) => (
            <CategoryRow
              key={row.id}
              row={row}
              index={index}
              count={rows.length}
              onRename={(language, value) => rename(row.id, language, value)}
              onMove={(delta) => move(index, delta)}
            />
          ))}
        </div>
        {error && <ErrorBox error={new Error(error)} />}
        {save.error && <ErrorBox error={save.error} />}
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Se salvează…" : "Salvează categoriile"}
        </Button>
      </form>
    </>
  );
}
