import { Funnel } from "@phosphor-icons/react";
import type { Category } from "@vv/contracts";
import { SelectField } from "@/components/select-field";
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
import {
  countActiveFilters,
  noVideoFilters,
  resultsLabel,
  videoFilterFields,
  type VideoFilters,
} from "../models/video-filters";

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
          {videoFilterFields(categories).map(({ key, label, options }) => (
            <div key={key} className="filters-field">
              <span>{label}</span>
              <SelectField
                label={label}
                value={filters[key]}
                onValueChange={(value) =>
                  onChange({ ...filters, [key]: value })
                }
                options={options}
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
