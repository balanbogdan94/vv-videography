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
  CheckCircle,
  WarningCircle,
  UploadSimple,
} from "@phosphor-icons/react";
import { categorySchema, settingsSchema, type Category } from "@vv/contracts";
import { contentService, isDemo } from "./service";
import { seedExamples } from "./service-demo";
import {
  useCommand,
  useSnapshot,
  useStudio,
  dateLabel,
  errorMessage,
} from "./state";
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
      i = ids.indexOf(id);
    [ids[i], ids[i + delta]] = [ids[i + delta], ids[i]];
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
        <Link to="/videos/new" className="button primary">
          <Plus size={19} />
          Adaugă video
        </Link>
      </div>
      <div className="filters">
        <label className="search">
          <MagnifyingGlass size={20} />
          <input
            type="search"
            aria-label="Caută un video"
            placeholder="Caută după titlu…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          aria-label="Categorie"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="all">Toate categoriile</option>
          {data.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name.ro}
            </option>
          ))}
        </select>
        <select
          aria-label="Format"
          value={format}
          onChange={(e) => setFormat(e.target.value)}
        >
          <option value="all">Toate formatele</option>
          <option value="portrait">Vertical · 9:16</option>
          <option value="landscape">Orizontal · 16:9</option>
        </select>
        <select
          aria-label="Stare"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">Toate stările</option>
          <option value="ready">În selecție</option>
          <option value="draft">Ciornă</option>
        </select>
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
                        <button
                          type="button"
                          className="icon-button"
                          disabled={
                            filtered || index === 0 || reorder.isPending
                          }
                          aria-label={`Mută sus ${video.title.ro}`}
                          onClick={() => move(video.id, -1)}
                        >
                          <ArrowUp size={17} />
                        </button>
                        <button
                          type="button"
                          className="icon-button"
                          disabled={
                            filtered ||
                            index === all.length - 1 ||
                            reorder.isPending
                          }
                          aria-label={`Mută jos ${video.title.ro}`}
                          onClick={() => move(video.id, 1)}
                        >
                          <ArrowDown size={17} />
                        </button>
                        <button
                          type="button"
                          className="icon-button"
                          aria-label={`Șterge ${video.title.ro}`}
                          onClick={() => setDeleting(video.id)}
                        >
                          <Trash size={18} />
                        </button>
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
            <button
              className="button secondary"
              onClick={() => {
                setQuery("");
                setCategory("all");
                setFormat("all");
                setStatus("all");
              }}
            >
              Resetează filtrele
            </button>
          ) : (
            <>
              <p className="muted">
                Adaugă un fișier video sau un link YouTube, în format orizontal
                sau vertical.
              </p>
              <Link className="button primary" to="/videos/new">
                Adaugă primul video
                <ArrowUpRight size={19} />
              </Link>
              {isDemo && (
                <button
                  className="text-button"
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
                </button>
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
            <button
              className="button secondary"
              onClick={() => setDeleting(null)}
            >
              Renunță
            </button>
            <button
              className="button primary"
              disabled={remove.isPending}
              onClick={() =>
                remove.mutate(deleting, { onSuccess: () => setDeleting(null) })
              }
            >
              {remove.isPending ? "Se elimină…" : "Elimină video"}
            </button>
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
        <button
          className="button primary"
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
        </button>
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
                  <input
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
                  <button
                    key={delta}
                    type="button"
                    className="icon-button"
                    disabled={index + delta < 0 || index + delta >= rows.length}
                    aria-label={`${delta < 0 ? "Mută sus" : "Mută jos"} ${row.name.ro}`}
                    onClick={() => {
                      const copy = [...rows];
                      [copy[index], copy[index + delta]] = [
                        copy[index + delta],
                        copy[index],
                      ];
                      setRows(copy);
                    }}
                  >
                    {delta < 0 ? (
                      <ArrowUp size={18} />
                    ) : (
                      <ArrowDown size={18} />
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        {error && <ErrorBox error={new Error(error)} />}{" "}
        {save.error && <ErrorBox error={save.error} />}
        <button
          className="button primary"
          type="submit"
          disabled={save.isPending}
        >
          {save.isPending ? "Se salvează…" : "Salvează categoriile"}
        </button>
      </form>
    </>
  );
}
export function SettingsPage() {
  const { data } = useSnapshot();
  const save = useCommand(
    contentService.saveSettings,
    "Setările au fost salvate. Publică pentru a actualiza site-ul.",
  );
  const [error, setError] = useState("");
  if (!data) return null;
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">Identitate și contact</p>
          <h1>Setări</h1>
          <p className="muted">Informațiile afișate pe site-ul public.</p>
        </div>
      </div>
      <form
        className="settings-form"
        key={JSON.stringify(data.settings)}
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget),
            parsed = settingsSchema.safeParse(Object.fromEntries(form));
          if (!parsed.success) {
            setError("Verifică numele, adresa de email și linkul Instagram.");
            return;
          }
          setError("");
          save.mutate(parsed.data);
        }}
      >
        <label>
          Nume afișat
          <input
            required
            name="displayName"
            defaultValue={data.settings.displayName}
          />
        </label>
        <label>
          Email
          <input type="email" name="email" defaultValue={data.settings.email} />
        </label>
        <label>
          Telefon
          <input type="tel" name="phone" defaultValue={data.settings.phone} />
        </label>
        <label>
          Instagram
          <input
            type="url"
            name="instagramUrl"
            defaultValue={data.settings.instagramUrl}
            placeholder="https://instagram.com/…"
          />
        </label>
        {error && <ErrorBox error={new Error(error)} />}{" "}
        {save.error && <ErrorBox error={save.error} />}
        <button className="button primary" disabled={save.isPending}>
          {save.isPending ? "Se salvează…" : "Salvează setările"}
        </button>
      </form>
    </>
  );
}
export function PublishingPage() {
  const { data } = useSnapshot();
  if (!data) return null;
  const publication = data.publication;
  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">De la idee la site</p>
          <h1>Publicare</h1>
          <p className="muted">
            Salvarea conținutului și publicarea sunt operații separate.
          </p>
        </div>
      </div>
      <div className="publishing-summary">
        <h2>
          {data.videos.filter((v) => v.includeInSite).length} filme în selecție
        </h2>
        <p className="muted">
          La publicare, Content Service pregătește un snapshot și declanșează
          build-ul Astro. Site-ul anterior rămâne disponibil până când noua
          versiune este gata.
        </p>
      </div>
      {publication ? (
        <section className="publication-state" role="status">
          {publication.status === "building" ? (
            <UploadSimple size={30} weight="light" />
          ) : publication.status === "published" ? (
            <CheckCircle size={30} weight="light" />
          ) : (
            <WarningCircle size={30} weight="light" />
          )}
          <h2>
            {publication.status === "building"
              ? isDemo
                ? "Simulare în curs…"
                : "Publicare în curs…"
              : publication.status === "published"
                ? isDemo
                  ? "Simulare încheiată."
                  : "Versiunea a fost publicată."
                : "Publicarea a eșuat."}
          </h2>
          <p>{publication.message}</p>
          <dl>
            <div>
              <dt>Versiune</dt>
              <dd>{publication.revision}</dd>
            </div>
            <div>
              <dt>Filme</dt>
              <dd>{publication.count}</dd>
            </div>
            <div>
              <dt>Început</dt>
              <dd>{dateLabel(publication.startedAt)}</dd>
            </div>
            {publication.finishedAt && (
              <div>
                <dt>Finalizat</dt>
                <dd>{dateLabel(publication.finishedAt)}</dd>
              </div>
            )}
          </dl>
        </section>
      ) : (
        <Empty title="Încă nicio publicare.">
          <p className="muted">
            Pregătește selecția, apoi folosește butonul de publicare din header.
          </p>
        </Empty>
      )}
    </>
  );
}
