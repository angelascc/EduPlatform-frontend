import { additionalResources, type Resource } from "../lib/curriculum.ts";
import { ApiError, getData, getAllPages, mutateContent } from "./api.ts";

export type LessonDetail = {
  id: number;
  description: string | null;
  file?: Resource | null;
  module: { courseId: number };
};

export async function loadLessonFile(id: number, signal: AbortSignal) {
  const path = "lessons/" + id;

  const detail = await getData<{ file?: Resource | null }>(path, signal);
  // Older API versions return the primary file in the resources list.
  if (detail.file !== undefined) return detail.file;
  const files = await getAllPages<Resource>(path + "/resources", signal);
  return files.find((f) => f.isPrimary) ?? null;
}

export async function loadLesson(
  courseId: number,
  lessonId: number,
  signal: AbortSignal,
) {
  const [info, files] = await Promise.all([
    getData<LessonDetail>("lessons/" + lessonId, signal),
    getAllPages<Resource>(`lessons/${lessonId}/resources`, signal),
  ]);
  if (info.id !== lessonId || info.module.courseId !== courseId)
    throw new ApiError(404);
  const file =
    info.file === undefined
      ? (files.find((f) => f.isPrimary) ?? null)
      : info.file;
  return { detail: { ...info, file }, resources: additionalResources(files) };
}

export function setLessonProgress(id: number, completed: boolean) {
  return mutateContent<{ completed: boolean }>(
    `lessons/${id}/progress`,
    "PUT",
    { completed },
  );
}
