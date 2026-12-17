import { ArrowDown, ArrowUp } from "@phosphor-icons/react";
import type { Category } from "@vv/contracts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  categoryLanguages,
  type CategoryLanguage,
} from "../models/category-rows";

export function CategoryRow({
  row,
  index,
  count,
  onRename,
  onMove,
}: {
  row: Category;
  index: number;
  count: number;
  onRename: (language: CategoryLanguage, value: string) => void;
  onMove: (delta: number) => void;
}) {
  return (
    <div className="category-row">
      <span className="muted">{String(index + 1).padStart(2, "0")}</span>
      {categoryLanguages.map((lang) => (
        <label key={lang}>
          {lang === "ro" ? "Română" : "English"}
          <Input
            required
            value={row.name[lang]}
            onChange={(e) => onRename(lang, e.target.value)}
          />
        </label>
      ))}
      <div className="row-actions">
        {[-1, 1].map((delta) => (
          <Button
            key={delta}
            type="button"
            variant="ghost"
            size="icon"
            disabled={index + delta < 0 || index + delta >= count}
            aria-label={`${delta < 0 ? "Mută sus" : "Mută jos"} ${row.name.ro}`}
            onClick={() => onMove(delta)}
          >
            {delta < 0 ? <ArrowUp size={18} /> : <ArrowDown size={18} />}
          </Button>
        ))}
      </div>
    </div>
  );
}
