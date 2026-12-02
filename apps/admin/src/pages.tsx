import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SelectField } from "@/components/select-field";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Plus,
  MagnifyingGlass,
  ArrowUp,
  ArrowDown,
  ArrowUpRight,
  Trash,
  FilmStrip,
} from "@phosphor-icons/react";
import { categorySchema, type Category } from "@vv/contracts";
import { contentService, isDemo } from "./service";
import { seedExamples } from "./service-demo";
import { useCommand, useSnapshot, useStudio, errorMessage } from "./state";
import { Dialog, Empty, ErrorBox } from "./ui";
import { useQueryClient } from "@tanstack/react-query";
export function VideosPage() {
  const { data } = useSnapshot(),
    [query, setQuery] = useState(""),
    [category, setCategory] = useState("all"),
    [format, setFormat] = useState("all"),
    [status, setStatus] = useState("all"),
    [deleting, setDeleting] = useState<string | null>(null),
    client = useQueryClient(),
    { notify } = useStudio();
  const remove = useCommand(
    (id: string) => contentService.deleteVideo(id),
    "Videoul a fost eliminat din bibliotecă. Publică pentru a actualiza site-ul.",
  );
  const reorder = useCommand(
    (ids: string[]) => contentService.reorderVideos(ids),
    "Ordinea a fost salvată.",
  );
  if (!data) return null;
  const all = [...data.videos].sort((a, b) => a.order - b.order);
  const rows = all.filter(
    (video) =>
      (category === "all" || video.categoryId === category) &&
      (format === "all" || video.format === format) &&
      (status === "all" || video.includeInSite === (status === "ready")) &&
      `${video.title.ro} ${video.title.en}`
        .toLocaleLowerCase("ro")
        .includes(query.toLocaleLowerCase("ro")),
  );
  const filtered =
    !!query || category !== "all" || format !== "all" || status !== "all";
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
          <p className="eyebrow">Biblioteca ta</p>
          <h1>Videouri</h1>
          <p className="muted">
            {data.videos.length} proiecte ·{" "}
            {data.videos.filter((v) => v.includeInSite).length} în selecția
            pentru site
          </p>
        </div>
        <Button asChild>
          <Link to="/videos/new">
            <Plus size={19} />
            Adaugă video
          </Link>
        </Button>
      </div>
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
        <SelectField
          label="Categorie"
          value={category}
          onValueChange={setCategory}
          options={[
            { value: "all", label: "Toate categoriile" },
            ...data.categories.map((c) => ({ value: c.id, label: c.name.ro })),
          ]}
        />
        <SelectField
          label="Format"
          value={format}
          onValueChange={setFormat}
          options={[
            { value: "all", label: "Toate formatele" },
            { value: "portrait", label: "Vertical · 9:16" },
            { value: "landscape", label: "Orizontal · 16:9" },
          ]}
        />
        <SelectField
          label="Stare"
          value={status}
          onValueChange={setStatus}
          options={[
            { value: "all", label: "Toate stările" },
            { value: "ready", label: "În selecție" },
            { value: "draft", label: "Ciornă" },
          ]}
        />
      </div>
      <p className="result" role="status">
        {rows.length} rezultate
      </p>
      {rows.length ? (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Proiect</th>
                <th>Categorie</th>
                <th>Format</th>
                <th>Stare</th>
                <th>Acțiuni</th>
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
                          <small>
                            {video.source.type === "youtube"
                              ? "YouTube"
                              : "Fișier video"}
                            {video.featured ? " / Featured" : ""}
                          </small>
                        </span>
                      </Link>
                    </td>
                    <td>
                      {data.categories.find((c) => c.id === video.categoryId)
                        ?.name.ro || "—"}
                    </td>
                    <td>{video.format === "portrait" ? "9:16" : "16:9"}</td>
                    <td>
                      <span className="status">
                        {video.includeInSite ? "În selecție" : "Ciornă"}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <Link
                          to="/videos/$videoId"
                          params={{ videoId: video.id }}
                        >
                          Editează
                        </Link>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          disabled={
                            filtered || index === 0 || reorder.isPending
                          }
                          aria-label={`Mută sus ${video.title.ro}`}
                          onClick={() => move(video.id, -1)}
                        >
                          <ArrowUp size={17} />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          disabled={
                            filtered ||
                            index === all.length - 1 ||
                            reorder.isPending
                          }
                          aria-label={`Mută jos ${video.title.ro}`}
                          onClick={() => move(video.id, 1)}
                        >
                          <ArrowDown size={17} />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Șterge ${video.title.ro}`}
                          onClick={() => setDeleting(video.id)}
                        >
                          <Trash size={18} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty
          title={
            filtered ? "Niciun proiect găsit." : "Primul film începe aici."
          }
        >
          {filtered ? (
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setCategory("all");
                setFormat("all");
                setStatus("all");
              }}
            >
              Resetează filtrele
            </Button>
          ) : (
            <>
              <p className="muted">
                Adaugă un fișier video sau un link YouTube, în format orizontal
                sau vertical.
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
        <Dialog title="Elimini acest video?" close={() => setDeleting(null)}>
          <p>
            Proiectul va fi eliminat din bibliotecă. Site-ul public se
            actualizează după următoarea publicare. Fișierele media necesită
            curățare separată în backend.
          </p>
          {remove.error && <ErrorBox error={remove.error} />}
          <div className="actions">
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Renunță
            </Button>
            <Button
              disabled={remove.isPending}
              onClick={() =>
                remove.mutate(deleting, { onSuccess: () => setDeleting(null) })
              }
            >
              {remove.isPending ? "Se elimină…" : "Elimină video"}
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
