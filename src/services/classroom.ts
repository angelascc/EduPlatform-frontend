import { ApiError, getAllPages, getData } from "./api.ts";
import { canEditCourse, type Course } from "../lib/courses.ts";
import type { Module, Lesson } from "../lib/classroom.ts";

export async function loadClassroom(
  id: number,
  user: { id: string; role?: string | null },
  signal: AbortSignal,
) {
  const [course, modules] = await Promise.all([
    getData<Course>("courses/" + id, signal),
    getAllPages<Module>(`courses/${id}/modules`, signal),
  ]);
  try {
    const lessons = await getAllPages<Lesson>(`courses/${id}/progress`, signal);
    return { course, modules, lessons, preview: false };
  } catch (error) {
    // The progress endpoint requires enrollment, even for course editors.
    if (
      !(error instanceof ApiError) ||
      error.status !== 403 ||
      !canEditCourse(user, course.createdBy)
    )
      throw error;
    const groups = await Promise.all(
      modules.map((module) =>
        getAllPages<Omit<Lesson, "completed">>(
          `modules/${module.id}/lessons`,
          signal,
        ),
      ),
    );
    const lessons = groups
      .flat()
      .map((lesson) => ({ ...lesson, completed: false }));
    return { course, modules, lessons, preview: true };
  }
}

export type ClassroomData = Awaited<ReturnType<typeof loadClassroom>>;
