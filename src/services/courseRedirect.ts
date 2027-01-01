import {
  canEditCourse,
  coursePath,
  managedCoursePath,
  managementRole,
  validCourseSlug,
  type Course,
} from "../lib/courses.ts";
import { ApiError, origin } from "./api.ts";

type Session = { user: Parameters<typeof managementRole>[0] } | null;

export async function courseRedirect(
  id: number,
  page: number,
  cookie?: string,
) {
  const options: RequestInit = {
    cache: "no-store",
    redirect: "error",
    headers: cookie ? { cookie } : {},
    signal: AbortSignal.timeout(8000),
  };
  async function read<T>(path: string): Promise<T> {
    const response = await fetch(new URL("/api/" + path, origin), options);
    if (!response.ok) throw new ApiError(response.status);
    return response.json();
  }

  const [course, session] = await Promise.all([
    read<Course>("courses/" + id),
    cookie ? read<Session>("auth/get-session") : null,
  ]);
  const role = managementRole(session?.user);
  if (role && canEditCourse(session?.user, course.createdBy))
    return managedCoursePath(role, id);
  if (course.status !== "PUBLISHED" || !validCourseSlug(course.slug))
    throw new ApiError(404);
  return coursePath(course.slug) + (page > 1 ? "?page=" + page : "");
}
