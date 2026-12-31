"use client";

import { ArrowLeft, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient } from "@/services/auth-client";
import {
  canEditCourse,
  courseStatuses,
  managementRole,
  price,
} from "@/lib/courses";
import { ApiError } from "@/services/api";
import { loadManagedCourses, type ManagedCourses } from "@/services/courses";
import { EditCourseForm } from "@/components/form/EditCourseForm";
import { Pagination } from "@/components/ui/Pagination";

type Props = {
  page?: number;
  teaching?: boolean;
  create?: boolean;
};
type User = typeof authClient.$Infer.Session.user;

export function CourseManagement({ page = 1, teaching, create }: Props) {
  const { data, isPending, error } = authClient.useSession();
  const user = data?.user;
  const role = managementRole(user);
  const back = role === "teacher" ? "/teaching/courses" : "/account/courses";
  return (
    <main className="mx-auto w-[88%] max-w-4xl flex-1 py-10">
      <Link
        className="font-semibold text-brand hover:underline"
        href={
          create
            ? back
            : teaching
              ? "/teaching"
              : role === "admin"
                ? "/admin"
                : "/account"
        }
      >
        <ArrowLeft
          aria-hidden="true"
          className="inline size-4 align-text-bottom"
        />{" "}
        {create
          ? "Gestionar cursos"
          : teaching
            ? "Panel docente"
            : role === "admin"
              ? "Administración"
              : "Mi cuenta"}
      </Link>
      <h1 className="mt-5 mb-7 text-3xl font-bold">
        {create
          ? "Crear curso"
          : teaching
            ? "Cursos que imparto"
            : "Gestionar cursos"}
      </h1>
      {isPending ? (
        <p role="status">Comprobando sesión…</p>
      ) : error ? (
        <p role="alert">No pudimos comprobar tu sesión.</p>
      ) : !user ? (
        <Link href="/login" className="text-brand hover:underline">
          Inicia sesión para gestionar cursos
        </Link>
      ) : !role || (teaching && role !== "teacher") ? (
        <p role="alert">No tienes permiso para editar cursos.</p>
      ) : (
        <ManagementContent
          key={JSON.stringify([user.id, user.role, page, teaching, create])}
          user={user}
          teaching={teaching}
          create={create}
          page={page}
        />
      )}
    </main>
  );
}

function ManagementContent({
  user,
  page,
  teaching,
  create,
}: Props & { user: User }) {
  const [status, setStatus] = useState("");
  const [result, setResult] = useState<ManagedCourses>();
  const [error, setError] = useState("");

  const role = managementRole(user);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    loadManagedCourses({ create, teaching, page }, signal)
      .then((value) => {
        if (!signal.aborted) setResult(value);
      })
      .catch((reason) => {
        if (signal.aborted) return;
        const status = reason instanceof ApiError ? reason.status : 0;
        setError(
          status === 403
            ? "No tienes permiso para editar este curso."
            : status === 404
              ? "Curso no disponible."
              : status === 401
                ? "Tu sesión venció. Vuelve a iniciar sesión."
                : "No pudimos cargar los datos. Inténtalo de nuevo.",
        );
      });
    return () => controller.abort();
  }, [page, teaching, create]);

  if (error) return <p role="alert">{error}</p>;
  if (!result) return <p role="status">Cargando datos…</p>;
  if ("course" in result)
    return (
      <EditCourseForm
        back={role === "teacher" ? "/teaching/courses" : "/account/courses"}
        initial={result.course}
        categories={result.categories}
      />
    );
  const courses = (Array.isArray(result) ? result : result.data).filter(
    (course) =>
      canEditCourse(user, course.createdBy) &&
      (!status || course.status === status),
  );
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        {teaching && (
          <div className="flex flex-wrap gap-2">
            {Object.entries({
              "": "Todos",
              PUBLISHED: "Publicados",
              DRAFT: "Borradores",
              ARCHIVED: "Archivados",
            }).map(([value, label]) => (
              <button
                type="button"
                key={value}
                aria-pressed={value === status}
                onClick={() => setStatus(value)}
                className="rounded-full border border-violet-200 px-3 py-2 text-sm font-semibold aria-pressed:bg-ink aria-pressed:text-white"
              >
                {label}
              </button>
            ))}
          </div>
        )}
        <Link
          href="/courses/new"
          className="rounded-xl bg-brand px-4 py-3 font-semibold text-white hover:bg-violet-800"
        >
          <Plus
            aria-hidden="true"
            className="inline size-4 align-text-bottom"
          />{" "}
          Crear curso
        </Link>
      </div>
      {!courses.length && <p>No hay cursos para editar en esta página.</p>}
      <ul className="divide-y divide-violet-100 rounded-2xl border border-violet-100 empty:hidden">
        {courses.map((course) => (
          <li
            key={course.id}
            className="flex flex-wrap items-center justify-between gap-4 p-5"
          >
            <div className="min-w-0">
              <h2 className="font-bold wrap-anywhere">{course.title}</h2>
              <p className="text-sm text-muted">
                {courseStatuses[course.status]} · {price(course.price)}
              </p>
            </div>
            <Link
              href={`/courses/${course.id}/edit`}
              className="font-semibold text-brand hover:underline"
            >
              Editar curso
            </Link>
          </li>
        ))}
      </ul>
      {!Array.isArray(result) && (
        <Pagination meta={result.meta} base="/account/courses?page=" />
      )}
    </>
  );
}
