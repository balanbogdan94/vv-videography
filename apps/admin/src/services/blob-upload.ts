export type BlobUploadOptions = {
  uploadUrl: string;
  file: File;
  signal?: AbortSignal;
  onProgress?: (percent: number | null) => void;
};

export function putBlob({
  uploadUrl,
  file,
  signal,
  onProgress,
}: BlobUploadOptions) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const abort = () => xhr.abort();
    const clean = () => signal?.removeEventListener("abort", abort);
    xhr.open("PUT", uploadUrl);
    xhr.setRequestHeader("x-ms-blob-type", "BlockBlob");
    xhr.setRequestHeader(
      "Content-Type",
      file.type || "application/octet-stream",
    );
    xhr.upload.onprogress = (event) =>
      onProgress?.(
        event.lengthComputable
          ? Math.round((event.loaded / event.total) * 100)
          : null,
      );
    xhr.onload = () => {
      clean();
      if (xhr.status >= 200 && xhr.status < 300) resolve();
      else reject(new Error("Upload-ul a eșuat. Poți reîncerca."));
    };
    xhr.onerror = () => {
      clean();
      reject(new Error("Conexiunea s-a întrerupt. Reîncearcă upload-ul."));
    };
    xhr.onabort = () => {
      clean();
      reject(new DOMException("Upload anulat.", "AbortError"));
    };
    if (signal?.aborted) {
      reject(new DOMException("Upload anulat.", "AbortError"));
      return;
    }
    signal?.addEventListener("abort", abort, { once: true });
    xhr.send(file);
  });
}
