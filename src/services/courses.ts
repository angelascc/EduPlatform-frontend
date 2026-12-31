import { resourceFormat } from "../lib/curriculum.ts";
import { uploadFile, type UploadProgress } from "./uploads.ts";
import type {
  Category,
  Course,
  CourseDetail,
  List,
  courseChanges,
} from "../lib/courses.ts";
import { getData, getAllPages, mutateContent } from "./api.ts";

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

export function getCategories(signal?: AbortSignal) {
  return getAllPages<Category>("categories", signal);
}

export function getCatalog(params: URLSearchParams) {
  return getData<List<Course>>("courses?" + params);
}

export type ManagedCourses =
  { course: Course | null; categories: Category[] } | List<Course> | Course[];

export async function loadManagedCourses(
  {
    create,
    teaching,
    page = 1,
  }: { create?: boolean; teaching?: boolean; page?: number },
  signal: AbortSignal,
): Promise<ManagedCourses> {
  if (create)
    return {
      course: null,
      categories: await getCategories(signal),
    };
  if (teaching) return getAllPages<Course>("courses/my-courses", signal);
  return getData<List<Course>>(
    `courses/my-courses?page=${page}&limit=12`,
    signal,
  );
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
