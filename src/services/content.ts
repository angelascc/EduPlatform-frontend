import {
  resourceFormat,
  moveItem,
  type SectionItem,
} from "../lib/curriculum.ts";
import { mutateContent } from "./api.ts";
import { uploadFile, type UploadProgress } from "./uploads.ts";

type ProgressHandler = (progress: UploadProgress) => void;

export function uploadResource<T>(
  path: string,
  replace: boolean,
  file: File,
  metadata: { name: string; downloadable: boolean },
  onProgress: ProgressHandler,
) {
  return uploadFile<T>(
    replace ? path + "/file" : path,
    replace ? "PUT" : "POST",
    file,
    resourceFormat(file).mime,
    onProgress,
    metadata,
  );
}

export function uploadLessonFile(
  id: number,
  file: File,
  onProgress: ProgressHandler,
) {
  return uploadFile(
    `lessons/${id}/file`,
    "POST",
    file,
    resourceFormat(file).mime,
    onProgress,
  );
}

export function reorderContent(
  kind: "lessons" | "modules",
  items: SectionItem[],
  index: number,
  step: -1 | 1,
) {
  return moveItem(items, index, step, (id, position) =>
    mutateContent<void>(kind + "/" + id, "PATCH", { position }),
  );
}
