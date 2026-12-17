import { MagnifyingGlass } from "@phosphor-icons/react";
import type { Category } from "@vv/contracts";
import { Input } from "@/components/ui/input";
import { resultsLabel, type VideoFilters } from "../models/video-filters";
import { VideoFiltersSheet } from "./video-filters-sheet";

export function VideoToolbar({
  query,
  onQueryChange,
  categories,
  filters,
  onFiltersChange,
  resultCount,
}: {
  query: string;
  onQueryChange: (query: string) => void;
  categories: Category[];
  filters: VideoFilters;
  onFiltersChange: (filters: VideoFilters) => void;
  resultCount: number;
}) {
  return (
    <>
      <div className="filters">
        <label className="search">
          <MagnifyingGlass size={20} />
          <Input
            type="search"
            aria-label="Caută un video"
            placeholder="Caută după titlu…"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
          />
        </label>
        <VideoFiltersSheet
          categories={categories}
          filters={filters}
          onChange={onFiltersChange}
          resultCount={resultCount}
        />
      </div>
      <p className="result" role="status">
        {resultsLabel(resultCount)}
      </p>
    </>
  );
}
