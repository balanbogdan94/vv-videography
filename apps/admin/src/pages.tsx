import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  Plus,
  MagnifyingGlass,
  ArrowUp,
  ArrowDown,
  ArrowUpRight,
  Trash,
  DotsThreeVertical,
  FilmStrip,
  Globe,
  House,
  PencilSimpleLine,
} from "@phosphor-icons/react";
import { categorySchema, type Category, type Video } from "@vv/contracts";
import { contentService, isDemo } from "./service";
import { seedExamples } from "./service-demo";
import { useCommand, useSnapshot, useStudio, errorMessage } from "./state";
import { Dialog, Empty, ErrorBox } from "./ui";
import {
  VideoFiltersSheet,
  countActiveFilters,
  noVideoFilters,
  resultsLabel,
} from "./video-filters";
import { roCount } from "./plural";
import { useQueryClient } from "@tanstack/react-query";
const stateLabels = {
  home: "Pe prima pagină",
  live: "Pe site",
  draft: "Ciornă",
} as const;
function videoState(video: Video): keyof typeof stateLabels {
  if (!video.includeInSite) return "draft";
  return video.featured ? "home" : "live";
}
function matchesStatus(video: Video, status: string) {
  const state = videoState(video);
  return (
    status === "all" ||
    state === status ||
    (status === "live" && state === "home")
  );
}
function StatusIcon({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="status-icon" role="img" aria-label={label}>
          {children}
        </span>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
export function VideosPage() {
  const { data } = useSnapshot(),
    [query, setQuery] = useState(""),
    [filters, setFilters] = useState(noVideoFilters),
    [deleting, setDeleting] = useState<Video | null>(null),
    client = useQueryClient(),
    { notify } = useStudio();
  const remove = useCommand(
    (id: string) => contentService.deleteVideo(id),
    "Videoul a fost șters din bibliotecă. Publică pentru a actualiza site-ul.",
  );
  const reorder = useCommand(
    (ids: string[]) => contentService.reorderVideos(ids),
    "Ordinea a fost salvată.",
  );
  if (!data) return null;
  const all = [...data.videos].sort((a, b) => a.order - b.order);
  const rows = all.filter(
    (video) =>
      (filters.category === "all" || video.categoryId === filters.category) &&
      (filters.format === "all" || video.format === filters.format) &&
      matchesStatus(video, filters.status) &&
      `${video.title.ro} ${video.title.en}`
        .toLocaleLowerCase("ro")
        .includes(query.toLocaleLowerCase("ro")),
  );
  const filtered = !!query || countActiveFilters(filters) > 0;
  const showLibraryControls = all.length > 0 || filtered;
  const move = (id: string, delta: number) => {
    const ids = all.map((v) => v.id),
      i = ids.indexOf(id),
      target = ids[i + delta],
      current = ids[i];
    if (target === undefined || current === undefined) return;
    ids[i] = target;
    ids[i + delta] = current;
    reorder.mutate(ids);
  };
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Videouri</h1>
          {showLibraryControls && (
            <p className="muted">
              {roCount(data.videos.length, "proiect", "proiecte")} ·{" "}
              {data.videos.filter((v) => v.includeInSite).length} pe site
            </p>
          )}
        </div>
        {showLibraryControls && (
          <Button asChild className="h-11">
            <Link to="/videos/new">
              <Plus size={19} />
              Adaugă video
            </Link>
          </Button>
        )}
      </div>
      {showLibraryControls && (
        <>
          <div className="filters">
            <label className="search">
              <MagnifyingGlass size={20} />
              <Input
                type="search"
                aria-label="Caută un video"
                placeholder="Caută după titlu…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <VideoFiltersSheet
              categories={data.categories}
              filters={filters}
              onChange={setFilters}
              resultCount={rows.length}
            />
          </div>
          <p className="result" role="status">
            {resultsLabel(rows.length)}
          </p>
        </>
      )}
      {rows.length ? (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Proiect</th>
                <th className="col-category">Categorie</th>
                <th>Redări</th>
                <th>Stare</th>
                <th>
                  <span className="sr-only">Acțiuni</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((video) => {
                const index = all.findIndex((v) => v.id === video.id);
                const thumbnail =
                  video.thumbnailUrl ||
                  (video.source.type === "youtube"
                    ? `https://i.ytimg.com/vi/${video.source.youtubeId}/hqdefault.jpg`
                    : undefined);
                const state = videoState(video);
                const categoryName =
                  data.categories.find((c) => c.id === video.categoryId)?.name
                    .ro || "—";
                return (
                  <tr key={video.id}>
                    <td>
                      <Link
                        className="film-row"
                        to="/videos/$videoId"
                        params={{ videoId: video.id }}
                      >
                        {thumbnail ? (
                          <img src={thumbnail} alt="" width="96" height="60" />
                        ) : (
                          <span className="film-placeholder">
                            <FilmStrip size={26} weight="light" />
                          </span>
                        )}
                        <span>
                          {video.title.ro}
                          <small className="film-meta">
                            <span className="meta-category">
                              {categoryName} ·{" "}
                            </span>
                            {video.format === "portrait" ? "9:16" : "16:9"}
                          </small>
                        </span>
                      </Link>
                    </td>
                    <td className="col-category">{categoryName}</td>
                    <td className="muted" aria-label="Redări indisponibile">
                      —
                    </td>
                    <td>
                      <StatusIcon label={stateLabels[state]}>
                        {state === "home" ? (
                          <House size={20} />
                        ) : state === "live" ? (
                          <Globe size={20} />
                        ) : (
                          <PencilSimpleLine size={20} />
                        )}
                      </StatusIcon>
                    </td>
                    <td>
                      <DropdownMenu modal={false}>
                        <DropdownMenuTrigger asChild>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-11"
                            aria-label={`Acțiuni pentru ${video.title.ro}`}
                          >
                            <DotsThreeVertical size={22} weight="bold" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            disabled={
                              filtered || index === 0 || reorder.isPending
                            }
                            onSelect={() => move(video.id, -1)}
                          >
                            <ArrowUp size={18} />
                            Mută sus
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            disabled={
                              filtered ||
                              index === all.length - 1 ||
                              reorder.isPending
                            }
                            onSelect={() => move(video.id, 1)}
                          >
                            <ArrowDown size={18} />
                            Mută jos
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onSelect={() => setDeleting(video)}>
                            <Trash size={18} />
                            Șterge
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty
          title={filtered ? "Niciun proiect găsit." : "Salvează primul film."}
        >
          {filtered ? (
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setFilters(noVideoFilters);
              }}
            >
              Resetează filtrele
            </Button>
          ) : (
            <>
              <p className="muted">
                Adaugă un fișier video sau un link YouTube și păstrează filmul
                ca ciornă în bibliotecă. Salvarea nu îl publică.
              </p>
              <Button asChild>
                <Link to="/videos/new">
                  Adaugă primul video
                  <ArrowUpRight size={19} />
                </Link>
              </Button>
              {isDemo && (
                <Button
                  variant="link"
                  onClick={() => {
                    try {
                      seedExamples();
                      void client.invalidateQueries({ queryKey: ["snapshot"] });
                      notify("Au fost încărcate trei proiecte demonstrative.");
                    } catch (error) {
                      notify(errorMessage(error));
                    }
                  }}
                >
                  Încarcă exemple demonstrative
                </Button>
              )}
            </>
          )}
        </Empty>
      )}
      {filtered && rows.length > 0 && (
        <p className="caption">
          Reordonarea se activează după resetarea filtrelor.
        </p>
      )}
      {reorder.error && <ErrorBox error={reorder.error} />}{" "}
      {deleting && (
        <Dialog
          title={`Ștergi „${deleting.title.ro}”?`}
          close={() => setDeleting(null)}
        >
          <p>
            Filmul dispare din bibliotecă. Site-ul public se actualizează la
            următoarea publicare.
            {deleting.source.type === "file" &&
              " Fișierele încărcate nu sunt șterse automat."}
          </p>
          {remove.error && <ErrorBox error={remove.error} />}
          <div className="actions">
            <Button
              variant="outline"
              className="h-11"
              onClick={() => setDeleting(null)}
            >
              Renunță
            </Button>
            <Button
              variant="destructive"
              className="h-11"
              disabled={remove.isPending}
              onClick={() =>
                remove.mutate(deleting.id, {
                  onSuccess: () => setDeleting(null),
                })
              }
            >
              {remove.isPending ? "Se șterge…" : "Șterge video"}
            </Button>
          </div>
        </Dialog>
      )}
    </>
  );
}
export function CategoriesPage() {
  const { data } = useSnapshot();
  return data ? (
    <CategoryEditor
      key={JSON.stringify(data.categories)}
      initial={data.categories}
    />
  ) : null;
}
function CategoryEditor({ initial }: { initial: Category[] }) {
  const [rows, setRows] = useState(initial),
    [error, setError] = useState("");
  const save = useCommand(
    (categories: Category[]) => contentService.saveCategories(categories),
    "Categoriile au fost salvate.",
  );
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Structura portofoliului</p>
          <h1>Categorii</h1>
          <p className="muted">Nume în ambele limbi și ordine de afișare.</p>
        </div>
        <Button
          onClick={() =>
            setRows([
              ...rows,
              {
                id: crypto.randomUUID(),
                name: { ro: "", en: "" },
                order: rows.length,
              },
            ])
          }
        >
          <Plus size={19} />
          Adaugă categorie
        </Button>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const parsed = categorySchema
            .array()
            .safeParse(rows.map((row, order) => ({ ...row, order })));
          if (!parsed.success) {
            setError(
              "Completează numele fiecărei categorii în română și engleză.",
            );
            return;
          }
          setError("");
          save.mutate(parsed.data);
        }}
      >
        <div className="category-list">
          {rows.map((row, index) => (
            <div className="category-row" key={row.id}>
              <span className="muted">
                {String(index + 1).padStart(2, "0")}
              </span>
              {(["ro", "en"] as const).map((lang) => (
                <label key={lang}>
                  {lang === "ro" ? "Română" : "English"}
                  <Input
                    required
                    value={row.name[lang]}
                    onChange={(e) =>
                      setRows(
                        rows.map((r) =>
                          r.id === row.id
                            ? {
                                ...r,
                                name: { ...r.name, [lang]: e.target.value },
                              }
                            : r,
                        ),
                      )
                    }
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
                    disabled={index + delta < 0 || index + delta >= rows.length}
                    aria-label={`${delta < 0 ? "Mută sus" : "Mută jos"} ${row.name.ro}`}
                    onClick={() => {
                      const copy = [...rows],
                        target = copy[index + delta],
                        current = copy[index];
                      if (!target || !current) return;
                      copy[index] = target;
                      copy[index + delta] = current;
                      setRows(copy);
                    }}
                  >
                    {delta < 0 ? (
                      <ArrowUp size={18} />
                    ) : (
                      <ArrowDown size={18} />
                    )}
                  </Button>
                ))}
              </div>
            </div>
          ))}
        </div>
        {error && <ErrorBox error={new Error(error)} />}{" "}
        {save.error && <ErrorBox error={save.error} />}
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? "Se salvează…" : "Salvează categoriile"}
        </Button>
      </form>
    </>
  );
}
