import { useEffect, useRef, useState } from "react";
import type { Asset } from "@vv/contracts";
import { errorMessage } from "@/lib/errors";
import { contentService } from "@/services/content-service";
import {
  assertThumbnailRatio,
  uploadFileError,
  type UploadKind,
} from "../models/upload-rules";
import type { VideoFormat } from "../models/video-form";

export function useAssetUpload({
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
  const abort = useRef<AbortController | null>(null);
  const busyRef = useRef(false);
  const [file, setFile] = useState<File>();
  const [progress, setProgress] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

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
    const rejection = uploadFileError(selected, kind);
    if (rejection) {
      setError(rejection);
      return;
    }
    busyRef.current = true;
    setBusy(true);
    onBusy(true);
    abort.current = new AbortController();
    try {
      if (kind === "thumbnail") await assertThumbnailRatio(selected, format);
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

  return {
    file,
    progress,
    busy,
    error,
    upload,
    cancel: () => abort.current?.abort(),
  };
}
