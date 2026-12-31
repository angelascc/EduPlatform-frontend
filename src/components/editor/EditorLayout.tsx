"use client";

import { ArrowLeft } from "lucide-react";
import { useState, useEffect, type ReactNode } from "react";
import { EditorContext } from "@/hooks/useEditor";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { authClient } from "@/services/auth-client";
import {
  canEditCourse,
  courseStatuses,
  managementRole,
  type Course,
} from "@/lib/courses";
import { getCourse } from "@/services/courses";
import { EditorSidebar, editorSections } from "./EditorSidebar";
import { editorMessage } from "@/lib/editorMessage";

type Props = { id: number; children: ReactNode };
export function EditorLayout({ id, children }: Props) {
  const { data, isPending, error } = authClient.useSession();
  const role = managementRole(data?.user);
  const pathname = usePathname();
  const active = editorSections.find(
    ({ suffix }) => pathname === `/courses/${id}/edit` + suffix,
  );
  return (
    <main
      data-course-editor
      className="flex min-h-0 flex-1 flex-col bg-white font-sans text-sm text-ink"
    >
      <div className="mx-auto w-[92%] max-w-site flex min-h-0 flex-1 flex-col pt-3 md:pt-5 [@media(max-height:36rem)]:pt-1">
        {isPending ? (
          <p role="status">Comprobando sesión…</p>
        ) : error ? (
          <p role="alert">No pudimos comprobar tu sesión.</p>
        ) : !data ? (
          <Link className="font-semibold text-brand" href="/login">
            Inicia sesión para editar el curso
          </Link>
        ) : !role ? (
          <p role="alert">No tienes permiso para editar cursos.</p>
        ) : (
          <Workspace
            key={`${id}-${data.user.id}-${role}`}
            active={active}
            id={id}
            userId={data.user.id}
            role={role}
          >
            {children}
          </Workspace>
        )}
      </div>
    </main>
  );
}

function Workspace({
  active,
  id,
  userId,
  role,
  children,
}: Props & {
  active?: (typeof editorSections)[number];
  userId: string;
  role: "teacher" | "admin";
}) {
  const [course, setCourse] = useState<Course>();
  const [error, setError] = useState("");
  const back = role === "teacher" ? "/teaching/courses" : "/account/courses";
  useEffect(() => {
    const ctrl = new AbortController();
    getCourse(id, ctrl.signal)
      .then(setCourse)
      .catch((err) => {
        if (!ctrl.signal.aborted) setError(editorMessage(err));
      });
    return () => ctrl.abort();
  }, [id]);

  return (
    <>
      <Link
        className="self-start text-sm font-semibold text-brand hover:underline"
        href={back}
      >
        <ArrowLeft
          aria-hidden="true"
          className="inline size-4 align-text-bottom"
        />{" "}
        {role === "teacher" ? "Cursos que imparto" : "Gestionar cursos"}
      </Link>
      {error ? (
        <p role="alert" className="mt-6">
          {error}
        </p>
      ) : !course ? (
        <p role="status" className="mt-6">
          Cargando curso…
        </p>
      ) : !canEditCourse({ id: userId, role }, course.createdBy) ? (
        <p role="alert" className="mt-6">
          No tienes permiso para editar este curso.
        </p>
      ) : (
        <EditorContext.Provider value={{ course, setCourse, back }}>
          <div className="my-3 flex items-center gap-3 md:my-5 [@media(max-height:36rem)]:my-1">
            <h1
              title={course.title}
              className="font-bold tracking-tight wrap-anywhere line-clamp-2 text-xl md:text-3xl [@media(max-height:36rem)]:text-lg/6"
            >
              {course.title}
            </h1>
            <span
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${course.status === "PUBLISHED" ? "bg-emerald-50 text-emerald-800" : course.status === "DRAFT" ? "bg-amber-50 text-amber-800" : "bg-slate-100 text-slate-700"}`}
            >
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-current"
              />
              {courseStatuses[course.status]}
            </span>
          </div>
          <div className="grid items-start md:grid-cols-[15rem_minmax(0,1fr)] lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-8 relative min-h-0 flex-1 grid-rows-[auto_minmax(0,1fr)] gap-3 md:grid-rows-1 md:gap-6">
            <EditorSidebar course={course} active={active} />
            <section className="flex min-h-0 min-w-0 flex-col self-stretch">
              <h2
                id="editor-section-title"
                className="text-2xl font-bold tracking-tight mb-3 md:mb-5 [@media(max-height:36rem)]:mb-1 [@media(max-height:36rem)]:text-lg/6"
              >
                {active?.label}
              </h2>
              <div
                key={active?.suffix}
                role="region"
                aria-labelledby="editor-section-title"
                tabIndex={0}
                className="scrollbar-hidden min-h-0 flex-1 scroll-pb-24 overflow-y-auto overscroll-contain px-1 pt-1 focus-visible:outline-brand"
              >
                {children}
              </div>
            </section>
          </div>
        </EditorContext.Provider>
      )}
    </>
  );
}
