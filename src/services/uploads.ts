import { origin, ApiError } from "./api.ts";

export type UploadProgress = {
  name: string;
  percent: number | null;
  phase: "sending" | "saving";
};

export function storageError(error: unknown) {
  if (!(error instanceof ApiError)) return;
  if (error.status === 502 || error.status === 503)
    return "El almacenamiento no está disponible. Vuelve a intentarlo en unos instantes.";
  if (error.status === 504 || error.status === 0)
    return "No se pudo confirmar el guardado. Comprueba si el archivo se guardó antes de volver a subirlo.";
}

// XMLHttpRequest reports bytes sent separately from the server's response.
export function uploadFile<T>(
  path: string,
  method: "POST" | "PUT",
  file: File,
  mime: string,
  onProgress: (progress: UploadProgress) => void,
  metadata?: { name: string; downloadable: boolean },
): Promise<T> {
  const url = new URL("/api/" + path, origin);
  if (metadata) {
    url.searchParams.set("name", metadata.name);
    url.searchParams.set("downloadable", String(metadata.downloadable));
  }
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    const report = (percent: number | null) =>
      onProgress({ name: file.name, percent, phase: "sending" });
    request.upload.onprogress = ({ lengthComputable, loaded, total }) => {
      report(
        lengthComputable && total ? Math.floor((100 * loaded) / total) : null,
      );
    };
    // The API still needs to confirm private storage and save the record.
    request.upload.onload = () =>
      onProgress({ name: file.name, percent: 100, phase: "saving" });
    request.onload = () => {
      if (request.status >= 200 && request.status < 300 && request.response) {
        resolve(request.response);
      } else {
        reject(new ApiError(request.status));
      }
    };
    request.onerror =
      request.onabort =
      request.ontimeout =
        () => reject(new ApiError(request.status));
    request.open(method, url.href);
    request.responseType = "json";
    request.withCredentials = true;
    request.setRequestHeader("Content-Type", mime);
    report(0);
    request.send(file);
  });
}
