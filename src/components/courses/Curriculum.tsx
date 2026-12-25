"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { CourseError, getAllPages } from "@/lib/courses";

type Item = { id: number; title: string };
type Content = Item[] | "loading" | "locked" | "error";

function useContent(path: string | null) {
  const [content, setContent] = useState<Content>("loading");
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    getAllPages<Item>(path, controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setContent(items);
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setContent(
            error instanceof CourseError && [401, 403].includes(error.status)
              ? "locked"
              : "error",
          );
      });
    return () => controller.abort();
  }, [path]);
  return content;
}

function Module({ item }: { item: Item }) {
  const [open, setOpen] = useState(false);
  const lessons = useContent(open ? `modules/${item.id}/lessons` : null);
  return (
    <details
      className="border-b border-violet-100 last:border-0"
      onToggle={(e) => setOpen(e.currentTarget.open)}
    >
      <summary className="cursor-pointer bg-violet-50 px-5 py-4 font-semibold wrap-anywhere">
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
          lessons.map((lesson) => <li key={lesson.id}>{lesson.title}</li>)
        ) : (
          <li className="list-none">Sin lecciones publicadas.</li>
        )}
      </ol>
    </details>
  );
}

function Modules({ id }: { id: number }) {
  const modules = useContent(`courses/${id}/modules`);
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
    <div className="overflow-hidden rounded-xl border border-violet-100">
      {modules.map((item) => (
        <Module key={item.id} item={item} />
      ))}
    </div>
  );
}

export function Curriculum({ id }: { id: number }) {
  const { data, isPending, error } = authClient.useSession();
  if (isPending) return <p role="status">Comprobando acceso…</p>;
  if (error) return <p>No pudimos comprobar tu acceso al curso.</p>;
  if (!data)
    return (
      <p className="rounded-xl border border-violet-100 bg-violet-50 p-5 text-muted">
        ¿Ya tienes acceso?{" "}
        <Link
          className="font-semibold text-brand hover:underline"
          href={`/login?course=${id}`}
        >
          Inicia sesión
        </Link>{" "}
        para consultar los módulos y lecciones.
      </p>
    );
  return <Modules key={id + ":" + data.user.id} id={id} />;
}
