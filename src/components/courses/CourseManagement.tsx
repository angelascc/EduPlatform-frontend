"use client";

import { ArrowLeft, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { authClient } from "@/services/auth-client";
import {
  canEditCourse,
  courseStatuses,
  managementRole,
  price,
  type Category,
  type Course,
} from "@/lib/courses";
import { useCollection } from "@/hooks/useCollection";
import { CollectionState } from "@/components/ui/CollectionState";
import { EditCourseForm } from "@/components/form/EditCourseForm";

type User = typeof authClient.$Infer.Session.user;

export function CourseManagement({ create = false }: { create?: boolean }) {
  const { data, isPending, error } = authClient.useSession();
  const user = data?.user;
  const role = managementRole(user);
  const back = role === "teacher" ? "/teaching/courses" : "/admin?view=courses";
  return (
    <main className="mx-auto w-[88%] max-w-4xl flex-1 py-10">
      <Link
        className="font-semibold text-brand hover:underline"
        href={create ? back : "/teaching"}
      >
        <ArrowLeft
          aria-hidden="true"
          className="inline size-4 align-text-bottom"
        />{" "}
        {create ? "Volver a cursos" : "Panel docente"}
      </Link>
      <h1 className="mt-5 mb-7 text-3xl font-bold">
        {create ? "Crear curso" : "Cursos que imparto"}
      </h1>
      {isPending ? (
        <p role="status">Comprobando sesión…</p>
      ) : error ? (
        <p role="alert">No pudimos comprobar tu sesión.</p>
      ) : !user ? (
        <Link href="/login" className="text-brand hover:underline">
          Inicia sesión para gestionar cursos
        </Link>
      ) : !role || (!create && role !== "teacher") ? (
        <p role="alert">No tienes permiso para editar cursos.</p>
      ) : create ? (
        <NewCourse key={user.id} back={back} />
      ) : (
        <TeacherCourses key={user.id} user={user} />
      )}
    </main>
  );
}

function NewCourse({ back }: { back: string }) {
  const categories = useCollection<Category>("categories");
  if (!categories.items) return <CollectionState state={categories} />;
  return (
    <EditCourseForm back={back} initial={null} categories={categories.items} />
  );
}

function TeacherCourses({ user }: { user: User }) {
  const [status, setStatus] = useState("");
  const collection = useCollection<Course>("courses/my-courses");
  if (!collection.items) return <CollectionState state={collection} />;
  const courses = collection.items.filter(
    (course) =>
      canEditCourse(user, course.createdBy) &&
      (!status || course.status === status),
  );
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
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
      {!courses.length && <p>No hay cursos para mostrar.</p>}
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
    </>
  );
}
