import { Funnel } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SelectField } from "@/components/select-field";
import type { Category } from "@vv/contracts";
import { roCount } from "@/lib/plural";

export type VideoFilters = { category: string; format: string; status: string };

export const noVideoFilters: VideoFilters = {
  category: "all",
  format: "all",
  status: "all",
};

export function resultsLabel(count: number) {
  return roCount(count, "rezultat", "rezultate");
}

export function countActiveFilters(filters: VideoFilters) {
  return Object.values(filters).filter((value) => value !== "all").length;
}

export function VideoFiltersSheet({
  categories,
  filters,
  onChange,
  resultCount,
}: {
  categories: Category[];
  filters: VideoFilters;
  onChange: (filters: VideoFilters) => void;
  resultCount: number;
}) {
  const active = countActiveFilters(filters);
  const fields = [
    {
      key: "category",
      label: "Categorie",
      options: [
        { value: "all", label: "Toate categoriile" },
        ...categories.map((c) => ({ value: c.id, label: c.name.ro })),
      ],
    },
    {
      key: "format",
      label: "Format",
      options: [
        { value: "all", label: "Toate formatele" },
        { value: "portrait", label: "Vertical · 9:16" },
        { value: "landscape", label: "Orizontal · 16:9" },
      ],
    },
    {
      key: "status",
      label: "Stare",
      options: [
        { value: "all", label: "Toate stările" },
        { value: "live", label: "Pe site" },
        { value: "home", label: "Pe prima pagină" },
        { value: "draft", label: "Ciornă" },
      ],
    },
  ] as const;
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" className="filters-trigger">
          <Funnel size={18} />
          Filtre
          {active > 0 && (
            <span
              className="filters-count"
              aria-label={`${active} filtre active`}
            >
              {active}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Filtre</SheetTitle>
          <SheetDescription>
            Rezultatele se actualizează imediat.
          </SheetDescription>
        </SheetHeader>
        <div className="filters-fields">
          {fields.map(({ key, label, options }) => (
            <div key={key} className="filters-field">
              <span>{label}</span>
              <SelectField
                label={label}
                value={filters[key]}
                onValueChange={(value) =>
                  onChange({ ...filters, [key]: value })
                }
                options={[...options]}
              />
            </div>
          ))}
        </div>
        <SheetFooter>
          <SheetClose asChild>
            <Button className="h-11">Arată {resultsLabel(resultCount)}</Button>
          </SheetClose>
          <Button
            variant="outline"
            className="h-11"
            disabled={!active}
            onClick={() => onChange(noVideoFilters)}
          >
            Resetează filtrele
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
