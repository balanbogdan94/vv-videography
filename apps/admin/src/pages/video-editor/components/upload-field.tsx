import { useRef, useState, type DragEvent } from "react";
import { UploadSimple, X } from "@phosphor-icons/react";
import type { Asset } from "@vv/contracts";
import { ErrorBox } from "@/components/error-box";
import { Button } from "@/components/ui/button";
import { useAssetUpload } from "../hooks/use-asset-upload";
import type { UploadKind } from "../models/upload-rules";
import type { VideoFormat } from "../models/video-form";

export function UploadField({
  kind,
  format,
  onAsset,
  onBusy,
}: {
  kind: UploadKind;
  format?: VideoFormat;
  onAsset: (asset: Asset) => void;
  onBusy: (busy: boolean) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const { file, progress, busy, error, upload, cancel } = useAssetUpload({
    kind,
    format,
    onAsset,
    onBusy,
  });
  const chooseLabel = kind === "video" ? "Alege videoul" : "Alege thumbnail-ul";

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
            onClick={cancel}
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
