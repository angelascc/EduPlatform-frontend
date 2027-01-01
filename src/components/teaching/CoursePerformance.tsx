import { Pencil, Star } from "lucide-react";
import Link from "next/link";
import { courseStatuses, managedCoursePath } from "@/lib/courses";
import type { TeacherOverview } from "@/services/teaching";

const statusStyle = {
  PUBLISHED: "bg-emerald-50 text-emerald-800",
  DRAFT: "bg-amber-50 text-amber-800",
  ARCHIVED: "bg-slate-100 text-slate-600",
};

export function CoursePerformance({
  courses,
}: Pick<TeacherOverview, "courses">) {
  return (
    <section className="rounded-2xl border border-violet-100 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 p-5">
        <h2 className="text-xl font-bold">Rendimiento por curso</h2>
        <Link
          className="text-sm font-semibold text-brand hover:underline"
          href="/teaching/courses"
        >
          Ver mis cursos
        </Link>
      </div>
      {!courses.length ? (
        <p className="border-t border-violet-100 p-6 text-sm text-muted">
          Crea tu primer curso para ver aquí sus estadísticas.
        </p>
      ) : (
        <ul className="divide-y divide-slate-200 border-t border-violet-100">
          {courses.map((course) => (
            <li
              key={course.id}
              className="grid grid-cols-[1fr_auto] items-center gap-4 p-5 sm:px-6 @[40rem]:grid-cols-[1fr_45%_auto]"
            >
              <div className="min-w-0">
                <h3 className="mb-1.5 font-semibold wrap-anywhere">
                  <Link
                    href={managedCoursePath("teacher", course.id)}
                    className="hover:text-brand hover:underline"
                  >
                    {course.title}
                  </Link>
                </h3>
                <span
                  className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle[course.status]}`}
                >
                  {courseStatuses[course.status]}
                </span>
              </div>
              <dl className="col-span-full grid grid-cols-3 gap-2 text-sm tabular-nums @[40rem]:col-span-1">
                <div>
                  <dt className="text-xs text-muted">Alumnos</dt>
                  <dd className="mt-1 font-semibold">{course.students}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Certificados</dt>
                  <dd className="mt-1 font-semibold">{course.certificates}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Valoración</dt>
                  <dd className="mt-1 flex flex-wrap items-center gap-1 font-semibold">
                    {course.averageRating === null ? (
                      "—"
                    ) : (
                      <>
                        <Star
                          aria-hidden="true"
                          className="size-4 fill-amber-400 text-amber-500"
                        />
                        {course.averageRating.toFixed(1)}{" "}
                        <span className="text-xs font-normal text-muted">
                          ({course.reviews})
                        </span>
                      </>
                    )}
                  </dd>
                </div>
              </dl>
              <Link
                href={`/courses/${course.id}/edit`}
                aria-label={`Editar ${course.title}`}
                className="col-start-2 row-start-1 inline-flex items-center gap-2 rounded-lg p-2 text-sm font-semibold text-brand hover:bg-violet-50 @[40rem]:col-start-3"
              >
                <Pencil aria-hidden="true" className="size-4" />
                <span className="hidden @[50rem]:inline">Editar</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
