"use client";

import { statusStyle, navButton } from "@/styles/learningStyles";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { authClient } from "@/services/auth-client";
import { ApiError } from "@/services/api";
import { coursePath, managementRole } from "@/lib/courses";
import { firstLesson, lessonLocation, lessonProgress } from "@/lib/classroom";
import { setLessonProgress } from "@/services/lessons";
import { loadClassroom, type ClassroomData } from "@/services/classroom";
import { CourseReviewForm } from "@/components/form/CourseReviewForm";
import { LessonContent } from "./LessonContent";
import { CourseOutline } from "./CourseOutline";

export function Classroom({ id }: { id: number }) {
  const { data, isPending, error } = authClient.useSession();
  if (isPending)
    return (
      <p role="status" className={statusStyle}>
        Comprobando sesión…
      </p>
    );
  if (error)
    return (
      <p role="alert" className={statusStyle}>
        No pudimos comprobar tu sesión.
      </p>
    );
  if (!data)
    return (
      <div className={statusStyle}>
        <h1 className="mb-4 text-2xl font-bold">
          Inicia sesión para entrar al aula
        </h1>
        <Link className="font-semibold text-brand" href={`/login?course=${id}`}>
          Iniciar sesión{" "}
          <ArrowRight
            aria-hidden="true"
            className="inline size-4 align-text-bottom"
          />
        </Link>
      </div>
    );
  const role = managementRole(data.user);
  return (
    <CourseRoom
      key={`${id}:${data.user.id}:${role}`}
      id={id}
      userId={data.user.id}
      role={role}
    />
  );
}

function CourseRoom({
  id,
  userId,
  role,
}: {
  id: number;
  userId: string;
  role: string | null;
}) {
  const [room, setRoom] = useState<ClassroomData>();
  const [error, setError] = useState("");
  useEffect(() => {
    const ctrl = new AbortController();
    loadClassroom(id, { id: userId, role }, ctrl.signal)
      .then((data) => {
        if (!ctrl.signal.aborted) setRoom(data);
      })
      .catch((reason) => {
        if (ctrl.signal.aborted) return;
        const status = reason instanceof ApiError ? reason.status : 0;
        setError(
          status === 403
            ? "Necesitas una compra o membresía vigente para acceder al aula."
            : status === 404
              ? "Este curso no está disponible."
              : "No pudimos cargar el aula. Vuelve a intentarlo.",
        );
      });
    return () => ctrl.abort();
  }, [id, userId, role]);
  if (error || room?.lessons.length === 0)
    return (
      <div className={statusStyle}>
        <p className="mb-5">
          {error || "Este curso todavía no tiene lecciones."}
        </p>
        <Link
          className={navButton}
          href={room ? coursePath(room.course.slug) : "/courses"}
        >
          {room ? "Volver al curso" : "Volver al catálogo"}
        </Link>
      </div>
    );
  if (!room)
    return (
      <p role="status" className={statusStyle}>
        Cargando el contenido del curso…
      </p>
    );
  return <Player initial={room} />;
}

function Player({ initial }: { initial: ClassroomData }) {
  const { course, modules, preview } = initial;
  const [lessons, setLessons] = useState(initial.lessons);
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState("");
  const selected = useSearchParams().get("lesson");
  const start = firstLesson(initial.lessons);
  const location = lessonLocation(
    lessons,
    selected === null ? start.id : Number(selected),
  );
  const progress = lessonProgress(lessons);
  const back = preview
    ? `/courses/${course.id}/edit/curriculum`
    : coursePath(course.slug);
  if (!location)
    return (
      <div className={statusStyle}>
        <p className="mb-4">Esta lección no pertenece al temario actual.</p>
        <Link className={navButton} href={`/courses/${course.id}/learn`}>
          Volver al aula
        </Link>
      </div>
    );
  const { lesson, index, previous, next } = location;
  const activeModule = modules.find((item) => item.id === lesson.moduleId);
  function select(id: number) {
    if (saving) return;
    if (id !== lesson.id) window.history.pushState(null, "", "?lesson=" + id);
    setFailure("");
    window.scrollTo({ top: 0 });
  }
  async function toggle() {
    if (saving || preview) return;
    setSaving(true);
    setFailure("");
    try {
      const result = await setLessonProgress(lesson.id, !lesson.completed);
      setLessons((current) =>
        current.map((item) =>
          item.id === lesson.id
            ? { ...item, completed: result.completed }
            : item,
        ),
      );
    } catch (error) {
      setFailure(
        error instanceof ApiError && error.status === 403
          ? "Tu acceso al curso ya no está vigente."
          : "No se pudo guardar el progreso. Vuelve a intentarlo.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="bg-ink text-white">
        <div className="mx-auto flex w-[92%] max-w-site flex-wrap items-center justify-between gap-4 py-5">
          <div className="min-w-0 flex-1 basis-64">
            <Link
              href={back}
              className="text-sm font-medium text-violet-200 hover:underline"
            >
              <ArrowLeft
                aria-hidden="true"
                className="inline size-4 align-text-bottom"
              />{" "}
              {preview ? "Volver al editor" : "Volver al curso"}
            </Link>
            <h1 className="mt-1 text-xl font-bold wrap-anywhere sm:text-2xl">
              {course.title}
            </h1>
          </div>
          {preview ? (
            <p className="rounded-full bg-white/10 px-4 py-2 text-sm">
              Vista previa · Sin registro de progreso
            </p>
          ) : (
            <div className="w-full max-w-sm text-sm sm:w-72" aria-live="polite">
              <div className="mb-2 flex justify-between gap-3">
                <span>
                  {progress.completed} de {progress.total} lecciones
                </span>
                <strong>{progress.percentage}%</strong>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full rounded-full bg-violet-400 transition-all"
                  style={{ width: progress.percentage + "%" }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
      <div className="mx-auto w-[92%] max-w-5xl space-y-5 py-6">
        <article className="overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm">
          <LessonContent
            key={lesson.id}
            lesson={lesson}
            courseId={course.id}
            moduleTitle={activeModule?.title}
            number={index + 1}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              {previous ? (
                <button
                  disabled={saving}
                  className={navButton}
                  onClick={() => select(previous.id)}
                >
                  <ArrowLeft
                    aria-hidden="true"
                    className="inline size-4 align-text-bottom"
                  />{" "}
                  Anterior
                </button>
              ) : (
                <Link className={navButton} href={back}>
                  <ArrowLeft
                    aria-hidden="true"
                    className="inline size-4 align-text-bottom"
                  />{" "}
                  Atrás
                </Link>
              )}
              {!preview && (
                <button
                  type="button"
                  aria-pressed={lesson.completed}
                  disabled={saving}
                  onClick={toggle}
                  className="order-first w-full rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-800 disabled:opacity-60 aria-pressed:bg-emerald-100 aria-pressed:text-emerald-900 sm:order-none sm:w-auto"
                >
                  {saving ? (
                    "Guardando…"
                  ) : lesson.completed ? (
                    <>
                      <Check
                        aria-hidden="true"
                        className="inline size-4 align-text-bottom"
                      />{" "}
                      Completada
                    </>
                  ) : (
                    "Marcar como completada"
                  )}
                </button>
              )}
              {next ? (
                <button
                  disabled={saving}
                  className={navButton}
                  onClick={() => select(next.id)}
                >
                  Siguiente{" "}
                  <ArrowRight
                    aria-hidden="true"
                    className="inline size-4 align-text-bottom"
                  />
                </button>
              ) : !preview &&
                progress.completed < progress.total &&
                firstLesson(lessons).id !== lesson.id ? (
                <Link className={navButton} href={back}>
                  Volver al curso{" "}
                  <ArrowRight
                    aria-hidden="true"
                    className="inline size-4 align-text-bottom"
                  />
                </Link>
              ) : (
                <Link
                  className={navButton}
                  href={preview ? back : "/my-learning"}
                >
                  {preview ? "Editor" : "Mi aprendizaje"}{" "}
                  <ArrowRight
                    aria-hidden="true"
                    className="inline size-4 align-text-bottom"
                  />
                </Link>
              )}
            </div>
            {failure && (
              <p role="alert" className="mt-3 text-sm text-red-700">
                {failure}
              </p>
            )}
            {!preview && progress.completed === progress.total && (
              <>
                <p
                  role="status"
                  className="mt-4 rounded-xl bg-emerald-50 p-3 text-center font-semibold text-emerald-900"
                >
                  ¡Completaste todas las lecciones del curso!
                </p>
                <CourseReviewForm
                  courseId={course.id}
                  authorId={course.createdBy}
                />
              </>
            )}
          </LessonContent>
        </article>
        <CourseOutline
          modules={modules}
          lessons={lessons}
          current={lesson}
          onSelect={select}
          disabled={saving}
          preview={preview}
        />
      </div>
    </>
  );
}
