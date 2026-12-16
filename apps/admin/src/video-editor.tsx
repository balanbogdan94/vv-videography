import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SelectField } from "@/components/select-field";
import { useEffect, useRef, useState, type DragEvent } from "react";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowUpRight,
  UploadSimple,
  CheckCircle,
  X,
} from "@phosphor-icons/react";
import {
  videoInputSchema,
  youtubeIdFromUrl,
  type Asset,
  type Video,
  type Category,
  type VideoInput,
} from "@vv/contracts";
import { contentService, isDemo } from "./service";
import { useCommand, useSnapshot, errorMessage } from "./state";
import { ErrorBox } from "./ui";
const MAX_VIDEO = 500 * 1024 * 1024,
  MAX_IMAGE = 10 * 1024 * 1024;
export function VideoEditorPage() {
  const { videoId } = useParams({ strict: false }),
    { data } = useSnapshot();
  if (!data) return null;
  const video = data.videos.find((v) => v.id === videoId);
  if (videoId && !video)
    return (
      <section className="empty">
        <h1>Videoul nu există.</h1>
        <Link to="/videos">Înapoi la bibliotecă</Link>
      </section>
    );
  return (
    <VideoEditor
      key={`${video?.id || "new"}:${video?.updatedAt || ""}`}
      video={video}
      categories={data.categories}
      firstVideo={data.videos.length === 0}
    />
  );
}
function VideoEditor({
  video,
  categories,
  firstVideo,
}: {
  video?: Video;
  categories: Category[];
  firstVideo: boolean;
}) {
  const navigate = useNavigate(),
    [title, setTitle] = useState(video?.title || { ro: "", en: "" }),
    [description, setDescription] = useState(
      video?.description || { ro: "", en: "" },
    );
  const [categoryId, setCategoryId] = useState(
      video?.categoryId || categories[0]?.id || "",
    ),
    [sourceType, setSourceType] = useState<"file" | "youtube">(
      video?.source.type || "file",
    ),
    [format, setFormat] = useState<"portrait" | "landscape">(
      video?.format || "portrait",
    );
  const [youtubeUrl, setYoutubeUrl] = useState(
    video?.source.type === "youtube"
      ? `https://www.youtube.com/watch?v=${video.source.youtubeId}`
      : "",
  );
  const [asset, setAsset] = useState<Asset | undefined>(
    video?.source.type === "file"
      ? {
          id: video.source.assetId,
          url: video.fileUrl || "",
          kind: "video",
          contentType: "",
          bytes: 0,
        }
      : undefined,
  );
  const [poster, setPoster] = useState<Asset | undefined>(
    video?.thumbnailAssetId
      ? {
          id: video.thumbnailAssetId,
          url: video.thumbnailUrl || "",
          kind: "thumbnail",
          contentType: "",
          bytes: 0,
        }
      : undefined,
  );
  const [featured, setFeatured] = useState(video?.featured || false),
    [includeInSite, setIncludeInSite] = useState(video?.includeInSite || false),
    [validationErrors, setValidationErrors] = useState<string[]>([]),
    [uploading, setUploading] = useState<Record<string, boolean>>({});
  const validationSummary = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (validationErrors.length) validationSummary.current?.focus();
  }, [validationErrors]);
  const save = useCommand(
    (input: VideoInput) => contentService.saveVideo(input, video?.id),
    (input) =>
      input.includeInSite
        ? "Videoul a fost salvat în selecție. Salvarea nu actualizează site-ul."
        : "Ciorna a fost salvată în bibliotecă. Salvarea nu actualizează site-ul.",
  );
  const ytId = youtubeIdFromUrl(youtubeUrl),
    busy = Object.values(uploading).some(Boolean);
  return (
    <>
      <Link className="back-link" to="/videos">
        <ArrowLeft size={17} />
        Înapoi la videouri
      </Link>
      <div className="page-heading">
        <div>
          {!firstVideo && <p className="eyebrow">Fiecare cadru contează</p>}
          <h1>{video ? "Editează video" : "Un film nou."}</h1>
          <p className="muted">
            {firstVideo
              ? "Pentru prima ciornă, adaugă titlurile în română și engleză, alege o categorie și încarcă un video sau folosește un link YouTube."
              : "Pregătește povestea în ambele limbi."}
          </p>
        </div>
      </div>
      <form
        className="video-form"
        onSubmit={(event) => {
          event.preventDefault();
          if (busy || save.isPending) return;
          const parsed = videoInputSchema.safeParse({
            title,
            description,
            categoryId,
            format,
            source:
              sourceType === "file"
                ? { type: "file", assetId: asset?.id || "" }
                : { type: "youtube", youtubeId: ytId || "" },
            thumbnailAssetId: sourceType === "file" ? poster?.id : undefined,
            featured,
            includeInSite,
          });
          if (!parsed.success) {
            setValidationErrors(
              parsed.error.issues.map(({ path, message }) => {
                if (path[0] !== "title") return message;
                const language = path[1] === "ro" ? "română" : "engleză";
                return `Introdu un titlu în ${language}, de cel mult 200 de caractere.`;
              }),
            );
            return;
          }
          setValidationErrors([]);
          save.mutate(parsed.data, {
            onSuccess: () => {
              void navigate({ to: "/videos" });
            },
          });
        }}
      >
        <section className="form-section">
          <div className="section-heading">
            <span className="eyebrow">01 / Povestea</span>
            <span className="caption">
              Titlurile sunt obligatorii în RO și EN
            </span>
          </div>
          <div className="bilingual">
            {(["ro", "en"] as const).map((lang) => (
              <div className="language-column" key={lang}>
                <h2>
                  {lang === "ro" ? "Română" : "English"}
                  <span>{lang.toUpperCase()}</span>
                </h2>
                <label>
                  Titlu
                  <Input
                    required
                    maxLength={200}
                    aria-label={
                      lang === "ro" ? "Titlu în română" : "Titlu în engleză"
                    }
                    value={title[lang]}
                    onChange={(e) =>
                      setTitle({ ...title, [lang]: e.target.value })
                    }
                    placeholder={
                      lang === "ro"
                        ? "Cum se numește filmul?"
                        : "What is the film called?"
                    }
                  />
                </label>
                <label>
                  Descriere
                  <Textarea
                    rows={5}
                    maxLength={6000}
                    value={description[lang]}
                    onChange={(e) =>
                      setDescription({ ...description, [lang]: e.target.value })
                    }
                    placeholder={
                      lang === "ro"
                        ? "Puțin context pentru poveste…"
                        : "A little context for the story…"
                    }
                  />
                </label>
              </div>
            ))}
          </div>
        </section>
        <section className="form-section">
          <div className="section-heading">
            <span className="eyebrow">02 / Imaginea</span>
          </div>
          <div className="form-grid">
            <label>
              Categorie
              <SelectField
                required
                value={categoryId}
                onValueChange={setCategoryId}
                placeholder="Alege o categorie"
                options={categories.map((c) => ({
                  value: c.id,
                  label: c.name.ro,
                }))}
              />
            </label>
            <label>
              Format
              <SelectField
                value={format}
                onValueChange={(value) => {
                  setFormat(value as typeof format);
                  setPoster(undefined);
                }}
                options={[
                  { value: "portrait", label: "Vertical · 9:16" },
                  { value: "landscape", label: "Orizontal · 16:9" },
                ]}
              />
            </label>
          </div>
          {!categories.length && (
            <p className="caption">
              Adaugă mai întâi o categorie în pagina{" "}
              <Link className="inline-link" to="/categories">
                Categorii
              </Link>
              .
            </p>
          )}
          <fieldset className="source-picker">
            <legend>Sursă video</legend>
            {(["file", "youtube"] as const).map((type) => (
              <label
                className={sourceType === type ? "selected" : ""}
                key={type}
              >
                <input
                  type="radio"
                  name="source"
                  value={type}
                  checked={sourceType === type}
                  onChange={() => setSourceType(type)}
                />
                {type === "file" ? "Fișier propriu" : "YouTube"}
              </label>
            ))}
          </fieldset>
          {sourceType === "file" ? (
            <div className="media-grid">
              <div>
                <UploadField
                  kind="video"
                  onAsset={(uploaded) => {
                    setAsset(uploaded);
                  }}
                  onBusy={(value) =>
                    setUploading((s) => ({ ...s, video: value }))
                  }
                />
                {asset && (
                  <p className="upload-done">
                    <CheckCircle size={18} />
                    Fișier video pregătit
                  </p>
                )}
                {asset?.url && (
                  <video
                    className={`media-preview ${format}`}
                    src={asset.url}
                    controls
                    preload="metadata"
                    playsInline
                    onLoadedMetadata={(e) => {
                      const el = e.currentTarget;
                      const detected =
                        el.videoHeight > el.videoWidth
                          ? "portrait"
                          : "landscape";
                      if (detected !== format) {
                        setFormat(detected);
                        setPoster(undefined);
                      }
                    }}
                  />
                )}
              </div>
              <div>
                <UploadField
                  kind="thumbnail"
                  format={format}
                  onAsset={setPoster}
                  onBusy={(value) =>
                    setUploading((s) => ({ ...s, thumbnail: value }))
                  }
                />
                {poster && (
                  <p className="upload-done">
                    <CheckCircle size={18} />
                    Thumbnail pregătit
                  </p>
                )}
                {poster?.url && (
                  <img
                    className={`media-preview ${format}`}
                    src={poster.url}
                    alt="Previzualizare thumbnail"
                  />
                )}
                <p className="caption">
                  Obligatoriu pentru un fișier propriu: thumbnail{" "}
                  {format === "portrait"
                    ? "9:16, recomandat 900 × 1600 px"
                    : "16:9, recomandat 1600 × 900 px"}
                  . Raportul urmează formatul filmului.
                </p>
              </div>
            </div>
          ) : (
            <label>
              Link YouTube
              <Input
                type="url"
                required
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
                placeholder="https://www.youtube.com/shorts/…"
              />
              <span className="caption">
                Acceptă linkuri watch, Shorts și youtu.be. Thumbnail-ul vine de
                pe YouTube.
              </span>
              {ytId && (
                <a
                  className="inline-link"
                  href={`https://www.youtube.com/watch?v=${ytId}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Verifică filmul pe YouTube
                  <ArrowUpRight size={17} />
                </a>
              )}
            </label>
          )}
        </section>
        <section className="form-section">
          <div className="section-heading">
            <span className="eyebrow">03 / Selecția</span>
          </div>
          <label className="check-row">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
            />
            <span>
              Film ales
              <span className="caption">
                Poate apărea în selecția de pe pagina principală.
              </span>
            </span>
          </label>
          <label className="check-row">
            <input
              type="checkbox"
              checked={includeInSite}
              onChange={(e) => setIncludeInSite(e.target.checked)}
            />
            <span>
              Include în site
              <span className="caption">
                Lasă opțiunea debifată pentru a păstra filmul ca ciornă. Bifarea
                îl adaugă în selecția pentru următoarea publicare.
              </span>
            </span>
          </label>
        </section>
        {validationErrors.length > 0 && (
          <div ref={validationSummary} tabIndex={-1}>
            <ErrorBox error={new Error(validationErrors.join(" "))} />
          </div>
        )}
        {save.error && <ErrorBox error={save.error} />}
        <div className="form-bottom">
          <span className="caption" id="video-save-note">
            {isDemo
              ? "Salvezi doar în acest browser. Salvarea nu pornește simularea publicării."
              : "Salvarea nu declanșează publicarea."}
          </span>
          <div className="actions">
            <Button asChild variant="outline">
              <Link to="/videos">Renunță</Link>
            </Button>
            <Button
              type="submit"
              aria-describedby="video-save-note"
              disabled={save.isPending || busy}
            >
              {save.isPending
                ? "Se salvează…"
                : busy
                  ? "Upload în curs…"
                  : includeInSite
                    ? "Salvează video"
                    : "Salvează ciorna"}
              <ArrowUpRight size={18} />
            </Button>
          </div>
        </div>
      </form>
    </>
  );
}
function UploadField({
  kind,
  format,
  onAsset,
  onBusy,
}: {
  kind: "video" | "thumbnail";
  format?: "portrait" | "landscape";
  onAsset: (asset: Asset) => void;
  onBusy: (busy: boolean) => void;
}) {
  const input = useRef<HTMLInputElement>(null),
    abort = useRef<AbortController | null>(null),
    busyRef = useRef(false),
    [file, setFile] = useState<File>(),
    [progress, setProgress] = useState<number | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [drag, setDrag] = useState(false);
  const chooseLabel = kind === "video" ? "Alege videoul" : "Alege thumbnail-ul";
  useEffect(
    () => () => {
      abort.current?.abort();
    },
    [],
  );
  async function upload(selected: File) {
    if (busyRef.current) return;
    setFile(selected);
    setError("");
    setProgress(null);
    const allowed =
      kind === "video"
        ? ["video/mp4", "video/webm"]
        : ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(selected.type)) {
      setError(
        kind === "video"
          ? "Alege un fișier MP4 sau WebM."
          : "Alege o imagine JPG, PNG sau WebP.",
      );
      return;
    }
    if (
      !selected.size ||
      selected.size > (kind === "video" ? MAX_VIDEO : MAX_IMAGE)
    ) {
      setError(
        kind === "video"
          ? "Fișierul trebuie să aibă între 1 byte și 500 MB."
          : "Imaginea trebuie să aibă între 1 byte și 10 MB.",
      );
      return;
    }
    busyRef.current = true;
    setBusy(true);
    onBusy(true);
    abort.current = new AbortController();
    try {
      if (kind === "thumbnail") {
        const bitmap = await createImageBitmap(selected);
        const ratio = bitmap.width / bitmap.height;
        bitmap.close();
        const expected = format === "portrait" ? 9 / 16 : 16 / 9;
        if (Math.abs(ratio - expected) > 0.035)
          throw new Error(
            `Alege o imagine cu raport ${format === "portrait" ? "9:16" : "16:9"}.`,
          );
      }
      const asset = await contentService.upload({
        file: selected,
        kind,
        signal: abort.current.signal,
        onProgress: setProgress,
      });
      onAsset(asset);
    } catch (cause) {
      setError(
        cause instanceof DOMException && cause.name === "AbortError"
          ? "Upload oprit. Poți relua încărcarea de la început."
          : errorMessage(cause),
      );
    } finally {
      busyRef.current = false;
      setBusy(false);
      onBusy(false);
      abort.current = null;
    }
  }
  function drop(event: DragEvent) {
    event.preventDefault();
    setDrag(false);
    const selected = event.dataTransfer.files[0];
    if (selected) void upload(selected);
  }
  return (
    <div className="upload-field">
      <span className="field-label">
        {kind === "video" ? "Video" : "Thumbnail"}
      </span>
      <div
        className={`dropzone ${drag ? "dragging" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={drop}
      >
        <UploadSimple size={27} weight="light" />
        <p>{file?.name || "Trage fișierul aici"}</p>
        <span className="caption">
          {kind === "video"
            ? "MP4 / WebM · maximum 500 MB"
            : "JPG / PNG / WebP · maximum 10 MB"}
        </span>
        <Button
          type="button"
          variant="link"
          disabled={busy}
          onClick={() => input.current?.click()}
        >
          {chooseLabel}
        </Button>
        <input
          ref={input}
          type="file"
          hidden
          accept={
            kind === "video"
              ? "video/mp4,video/webm"
              : "image/jpeg,image/png,image/webp"
          }
          onChange={(e) => {
            const selected = e.target.files?.[0];
            if (selected) void upload(selected);
            e.target.value = "";
          }}
        />
      </div>
      {busy && (
        <div className="upload-progress">
          <progress
            max={100}
            {...(progress === null ? {} : { value: progress })}
            aria-label="Progres upload"
          />
          <span className="caption">
            {progress === null ? "Se încarcă…" : `${progress}%`}
          </span>
          <Button
            variant="ghost"
            size="icon"
            type="button"
            aria-label="Oprește uploadul"
            onClick={() => abort.current?.abort()}
          >
            <X size={18} />
          </Button>
        </div>
      )}
      {error && (
        <>
          <ErrorBox error={new Error(error)} />
          {file && (
            <Button
              type="button"
              variant="link"
              onClick={() => void upload(file)}
            >
              Reîncearcă uploadul
            </Button>
          )}
        </>
      )}
    </div>
  );
}
