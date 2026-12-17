import { CheckCircle } from "@phosphor-icons/react";
import type { UploadKind } from "../models/upload-rules";
import type { FormUpdate, VideoFormValues } from "../models/video-form";
import { UploadField } from "./upload-field";

export function FileSourceFields({
  values,
  update,
  onUploadBusy,
}: {
  values: VideoFormValues;
  update: FormUpdate;
  onUploadBusy: (kind: UploadKind, busy: boolean) => void;
}) {
  const { asset, poster, format } = values;
  return (
    <div className="media-grid">
      <div>
        <UploadField
          kind="video"
          onAsset={(uploaded) => update({ asset: uploaded })}
          onBusy={(value) => onUploadBusy("video", value)}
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
                el.videoHeight > el.videoWidth ? "portrait" : "landscape";
              if (detected !== format)
                update({ format: detected, poster: undefined });
            }}
          />
        )}
      </div>
      <div>
        <UploadField
          kind="thumbnail"
          format={format}
          onAsset={(uploaded) => update({ poster: uploaded })}
          onBusy={(value) => onUploadBusy("thumbnail", value)}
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
  );
}
