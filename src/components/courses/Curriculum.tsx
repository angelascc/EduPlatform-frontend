"use client";

import { ArrowRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { authClient } from "@/services/auth-client";
import { useCourseContent, type Item } from "@/hooks/useCourseContent";

function Module({ item, courseId }: { item: Item; courseId: number }) {
  const [open, setOpen] = useState(false);
  const lessons = useCourseContent(open ? `modules/${item.id}/lessons` : null);
  return (
    <details
      className="group/module border-b border-violet-100 last:border-0"
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer bg-violet-50 px-5 py-4 font-semibold wrap-anywhere">
        <ChevronDown
          aria-hidden="true"
          className="mr-2 inline size-4 align-text-bottom transition-transform group-open/module:rotate-180"
        />{" "}
        {item.title}
      </summary>
      <ol className="list-inside list-decimal space-y-3 p-5 text-sm text-muted">
        {typeof lessons === "string" ? (
          <li className="list-none">
            {lessons === "loading"
              ? "Cargando lecciones…"
              : "No se pudieron cargar las lecciones."}
          </li>
        ) : lessons.length ? (
          lessons.map((lesson) => (
            <li key={lesson.id}>
              <Link
                href={`/courses/${courseId}/learn?lesson=${lesson.id}`}
                className="font-medium text-brand hover:underline"
              >
                {lesson.title}
              </Link>
            </li>
          ))
        ) : (
          <li className="list-none">Sin lecciones publicadas.</li>
        )}
      </ol>
    </details>
  );
}

function Modules({ id }: { id: number }) {
  const modules = useCourseContent(`courses/${id}/modules`);
  if (modules === "loading")
    return <p role="status">Consultando el temario…</p>;
  if (modules === "locked")
    return (
      <p>
        El temario está disponible con acceso al curso o una membresía que lo
        incluya.
      </p>
    );
  if (modules === "error") return <p>No pudimos cargar el temario.</p>;
  if (!modules.length) return <p>Aún no hay módulos publicados.</p>;
  return (
    <>
      <Link
        href={`/courses/${id}/learn`}
        className="mb-4 inline-block rounded-xl bg-brand px-5 py-3 font-semibold text-white hover:bg-violet-800"
      >
        Ir al aula{" "}
        <ArrowRight
          aria-hidden="true"
          className="inline size-4 align-text-bottom"
        />
      </Link>
      <div className="overflow-hidden rounded-xl border border-violet-100">
        {modules.map((item) => (
          <Module key={item.id} item={item} courseId={id} />
        ))}
      </div>
    </>
  );
}

export function Curriculum({ id, slug }: { id: number; slug: string }) {
  const { data, isPending, error } = authClient.useSession();
  if (isPending) return <p role="status">Comprobando acceso…</p>;
  if (error) return <p>No pudimos comprobar tu acceso al curso.</p>;
  if (!data)
    return (
      <p className="rounded-xl border border-violet-100 bg-violet-50 p-5 text-muted">
        ¿Ya tienes acceso?{" "}
        <Link
          className="font-semibold text-brand hover:underline"
          href={`/login?course=${encodeURIComponent(slug)}`}
        >
          Inicia sesión
        </Link>{" "}
        para consultar los módulos y lecciones.
      </p>
    );
  return <Modules key={id + ":" + data.user.id} id={id} />;
}
