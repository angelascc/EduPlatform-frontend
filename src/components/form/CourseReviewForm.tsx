"use client";

import { Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type SubmitEvent } from "react";
import { authClient } from "@/services/auth-client";
import { ApiError } from "@/services/api";
import {
  getMyReview,
  saveReview,
  type CourseReview,
  type ReviewState,
} from "@/services/reviews";
import { input, primary } from "@/styles/formStyles";
import { RequiredMark } from "./RequiredMark";

export function CourseReviewForm({
  courseId,
  authorId,
}: {
  courseId: number;
  authorId: string;
}) {
  const { data } = authClient.useSession();
  if (!data || data.user.id === authorId) return null;
  return (
    <ReviewAccess key={courseId + ":" + data.user.id} courseId={courseId} />
  );
}

function ReviewAccess({ courseId }: { courseId: number }) {
  const [state, setState] = useState<ReviewState | null>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    getMyReview(courseId, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setState(result);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        if (error instanceof ApiError && [401, 403, 404].includes(error.status))
          setState(null);
        else setFailed(true);
      });
    return () => controller.abort();
  }, [courseId, attempt]);
  if (failed)
    return (
      <p role="alert" className="mb-4 text-sm text-muted">
        No pudimos comprobar tu progreso.{" "}
        <button
          type="button"
          className="font-semibold text-brand hover:underline"
          onClick={() => {
            setFailed(false);
            setAttempt((n) => n + 1);
          }}
        >
          Reintentar
        </button>
      </p>
    );
  if (!state) return null;
  if (!state.completed)
    return (
      <p className="mb-4 text-sm text-muted">
        Completa todas las lecciones para valorar este curso.
      </p>
    );
  return <ReviewEditor courseId={courseId} initial={state.review} />;
}

function ReviewEditor({
  courseId,
  initial,
}: {
  courseId: number;
  initial: CourseReview | null;
}) {
  const router = useRouter();
  const [review, setReview] = useState(initial);
  const [editing, setEditing] = useState(!initial);
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [hover, setHover] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !rating) return;
    const comment = String(
      new FormData(event.currentTarget).get("comment") ?? "",
    );
    setBusy(true);
    setError("");
    try {
      const result = await saveReview(courseId, rating, comment);
      setReview(result);
      setEditing(false);
      setNotice(review ? "Valoración actualizada." : "Valoración publicada.");
      router.refresh();
    } catch (reason) {
      const status = reason instanceof ApiError ? reason.status : 0;
      setError(
        status === 409
          ? "Vuelve a comprobar que hayas completado todas las lecciones."
          : status === 403
            ? "Necesitas acceso al curso para valorarlo."
            : status === 401
              ? "Tu sesión venció. Vuelve a iniciar sesión."
              : "No pudimos guardar la valoración. Vuelve a intentarlo.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="my-5 rounded-2xl border border-violet-100 bg-violet-50/50 p-5">
      {review && !editing ? (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <div>
            {notice && (
              <p role="status" className="mb-1 font-semibold text-emerald-800">
                {notice}
              </p>
            )}
            <p className="font-semibold">
              Tu valoración{" "}
              <Star
                aria-hidden="true"
                className="ml-2 inline size-4 fill-amber-500 text-amber-500 align-text-bottom"
              />{" "}
              {review.rating}/5
            </p>
          </div>
          <button
            type="button"
            className="font-semibold text-brand hover:underline"
            onClick={() => {
              setRating(review.rating);
              setHover(0);
              setError("");
              setNotice("");
              setEditing(true);
            }}
          >
            Editar valoración
          </button>
        </div>
      ) : (
        <form method="post" onSubmit={submit}>
          <fieldset disabled={busy} className="min-w-0">
            <legend className="text-lg font-bold">
              ¿Cómo valorarías este curso?
              <RequiredMark />
            </legend>
            <div
              className="my-2 flex w-fit items-center"
              onMouseLeave={() => setHover(0)}
            >
              {[1, 2, 3, 4, 5].map((value) => (
                <label
                  key={value}
                  className="cursor-pointer rounded-lg p-1.5 focus-within:ring-2 focus-within:ring-brand"
                  onMouseEnter={() => setHover(value)}
                >
                  <input
                    className="sr-only"
                    type="radio"
                    name="rating"
                    value={value}
                    checked={rating === value}
                    required
                    onChange={() => setRating(value)}
                  />
                  <span className="sr-only">
                    {value} {value === 1 ? "estrella" : "estrellas"}
                  </span>
                  <Star
                    aria-hidden="true"
                    className={`size-7 ${value <= (hover || rating) ? "fill-amber-400 text-amber-500" : "text-slate-400"}`}
                  />
                </label>
              ))}
            </div>
            <label className="block text-sm font-semibold">
              Comentario (opcional)
              <textarea
                className={input}
                name="comment"
                rows={3}
                maxLength={2000}
                defaultValue={review?.comment ?? ""}
                placeholder="¿Qué te resultó más útil del curso?"
              />
            </label>
            {error && (
              <p className="mt-3 text-sm text-red-700" role="alert">
                {error}
              </p>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <button
                className={primary}
                type="submit"
                disabled={!rating || busy}
              >
                {busy
                  ? "Guardando…"
                  : review
                    ? "Guardar cambios"
                    : "Publicar valoración"}
              </button>
              {review && (
                <button
                  className="text-sm font-semibold text-muted"
                  type="button"
                  onClick={() => setEditing(false)}
                >
                  Cancelar
                </button>
              )}
            </div>
          </fieldset>
        </form>
      )}
    </div>
  );
}
