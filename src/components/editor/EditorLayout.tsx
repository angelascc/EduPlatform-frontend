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
import { heading, panel } from "@/styles/adminStyles";
import { editorMessage } from "@/lib/editorMessage";

type Props = { id: number; children: ReactNode };
export function EditorLayout({ id, children }: Props) {
  const { data, isPending, error } = authClient.useSession();
  const role = managementRole(data?.user);
  return (
    <main
      data-admin
      data-course-editor
      className="flex min-h-0 min-w-0 flex-1 flex-col bg-[#f7f7fc] font-sans text-sm text-ink md:flex-row [&>p]:p-6 [&>a]:p-6"
    >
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
          id={id}
          userId={data.user.id}
          role={role}
        >
          {children}
        </Workspace>
      )}
    </main>
  );
}

function Workspace({
  id,
  userId,
  role,
  children,
}: Props & {
  userId: string;
  role: "teacher" | "admin";
}) {
  const pathname = usePathname();
  const active = editorSections.find(
    ({ suffix }) => pathname === `/courses/${id}/edit` + suffix,
  );
  const [course, setCourse] = useState<Course>();
  const [error, setError] = useState("");
  const back = role === "teacher" ? "/teaching/courses" : "/admin?view=courses";
  useEffect(() => {
    const ctrl = new AbortController();
    getCourse(id, ctrl.signal)
      .then(setCourse)
      .catch((err) => {
        if (!ctrl.signal.aborted) setError(editorMessage(err));
      });
    return () => ctrl.abort();
  }, [id]);

  const backLink = (
    <Link
      className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
      href={back}
    >
      <ArrowLeft aria-hidden className="size-4" />
      {role === "teacher" ? "Cursos que imparto" : "Cursos"}
    </Link>
  );
  if (!course || !canEditCourse({ id: userId, role }, course.createdBy)) {
    const message = course
      ? "No tienes permiso para editar este curso."
      : error;
    return (
      <div className="space-y-4 p-[var(--admin-gutter)]">
        {backLink}
        <p role={message ? "alert" : "status"}>
          {message || "Cargando curso…"}
        </p>
      </div>
    );
  }

  return (
    <EditorContext.Provider value={{ course, setCourse, back }}>
      <EditorSidebar course={course} current={pathname} />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 p-[var(--admin-gutter)] md:gap-5 [@media(max-height:36rem)]:gap-1 [@media(max-height:36rem)]:py-1">
        <header className="flex shrink-0 flex-col gap-2 [@media(max-height:36rem)]:flex-row [@media(max-height:36rem)]:items-center">
          {backLink}
          <div className="flex min-w-0 items-center gap-3">
            <h1
              title={course.title}
              className={
                heading + " truncate [@media(max-height:36rem)]:text-lg"
              }
            >
              {course.title}
            </h1>
            <span
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${course.status === "PUBLISHED" ? "bg-emerald-50 text-emerald-800" : course.status === "DRAFT" ? "bg-amber-50 text-amber-800" : "bg-slate-100 text-slate-700"}`}
            >
              <span aria-hidden className="size-1.5 rounded-full bg-current" />
              {courseStatuses[course.status]}
            </span>
          </div>
        </header>
        <section className={panel + " flex min-h-0 flex-1 flex-col"}>
          <h2
            id="editor-section-title"
            className="flex shrink-0 items-center gap-3 border-b border-violet-100 px-4 py-3 text-base font-bold tracking-tight sm:px-6 sm:py-4 sm:text-xl [@media(max-height:36rem)]:py-1"
          >
            {active && (
              <active.icon
                aria-hidden
                className="size-8 rounded-lg bg-violet-100 p-1.5 text-brand"
              />
            )}
            {active?.label}
          </h2>
          <div
            key={pathname}
            role="region"
            aria-labelledby="editor-section-title"
            tabIndex={0}
            className="scrollbar-hidden min-h-0 flex-1 scroll-pb-24 overflow-y-auto overscroll-contain p-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand sm:p-6 [&:has(>form)]:pb-0"
          >
            {children}
          </div>
        </section>
      </div>
    </EditorContext.Provider>
  );
}
