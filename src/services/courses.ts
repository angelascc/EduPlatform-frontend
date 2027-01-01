import { validCourseSlug } from "../lib/courses.ts";
import { resourceFormat } from "../lib/curriculum.ts";
import { uploadFile, type UploadProgress } from "./uploads.ts";
import type {
  Category,
  Course,
  CourseDetail,
  List,
  courseChanges,
} from "../lib/courses.ts";
import { ApiError, getData, getAllPages, mutateContent } from "./api.ts";

export async function updateCourse(
  id: number | undefined,
  changes: ReturnType<typeof courseChanges>,
) {
  return mutateContent<Course>(
    id ? `courses/${id}` : "courses",
    id ? "PATCH" : "POST",
    changes,
  );
}

export function getCourse(id: number | string, signal?: AbortSignal) {
  return getData<CourseDetail>("courses/" + id, signal);
}

export function getCourseBySlug(slug: string, signal?: AbortSignal) {
  if (!validCourseSlug(slug)) throw new ApiError(404);
  return getData<CourseDetail>(
    "courses/slug/" + encodeURIComponent(slug),
    signal,
  );
}

export function getManagedCourse(id: string, signal: AbortSignal) {
  return getData<CourseDetail>("courses/" + id + "/management", signal);
}

export function getCategories(signal?: AbortSignal) {
  return getAllPages<Category>("categories", signal);
}

export function getCatalog(params: URLSearchParams) {
  return getData<List<Course>>("courses?" + params);
}

export async function saveCourseMedia(
  course: Course,
  kind: "image" | "video",
  file: File | null,
  onProgress: (progress: UploadProgress) => void,
): Promise<Course> {
  const path = `courses/${course.id}/media/${kind}`;
  if (!file) {
    await mutateContent(path, "DELETE");
    return { ...course, [`${kind}Url`]: null };
  }
  const result = await uploadFile<
    Pick<Course, "imageUrl" | "videoUrl" | "updatedAt">
  >(path, "PUT", file, resourceFormat(file).mime, onProgress);
  return { ...course, ...result };
}
