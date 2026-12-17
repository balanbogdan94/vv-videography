import type { Category, Video } from "@vv/contracts";
import type { SelectOption } from "@/components/select-field";
import { roCount } from "@/lib/plural";
import { matchesStatus } from "./video-state";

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

export function filterVideos(
  videos: Video[],
  filters: VideoFilters,
  query: string,
) {
  return videos.filter(
    (video) =>
      (filters.category === "all" || video.categoryId === filters.category) &&
      (filters.format === "all" || video.format === filters.format) &&
      matchesStatus(video, filters.status) &&
      `${video.title.ro} ${video.title.en}`
        .toLocaleLowerCase("ro")
        .includes(query.toLocaleLowerCase("ro")),
  );
}

export type VideoFilterField = {
  key: keyof VideoFilters;
  label: string;
  options: SelectOption[];
};

export function videoFilterFields(categories: Category[]): VideoFilterField[] {
  return [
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
  ];
}
