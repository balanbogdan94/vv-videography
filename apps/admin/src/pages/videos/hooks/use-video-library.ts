import { useState } from "react";
import type { Video } from "@vv/contracts";
import {
  countActiveFilters,
  filterVideos,
  noVideoFilters,
} from "../models/video-filters";

export function useVideoLibrary(videos: Video[] = []) {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState(noVideoFilters);
  const all = [...videos].sort((a, b) => a.order - b.order);
  const rows = filterVideos(all, filters, query);
  const filtered = !!query || countActiveFilters(filters) > 0;
  const reset = () => {
    setQuery("");
    setFilters(noVideoFilters);
  };
  return { query, setQuery, filters, setFilters, all, rows, filtered, reset };
}
