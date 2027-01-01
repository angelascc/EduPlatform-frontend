import { RequiredMark } from "./RequiredMark";
import { input, primary } from "@/styles/formStyles";
import { sectionTitle } from "@/styles/editorStyles";
import { CourseCategories } from "./CourseCategories";
import Link from "next/link";
import { UploadStatus } from "./UploadStatus";
import {
  CourseMediaFields,
  mediaKinds,
  type CourseMediaSelection,
} from "./CourseMediaFields";
import { useRouter } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import {
  courseChanges,
  courseStatuses,
  type Category,
  type Course,
} from "@/lib/courses";
import { ApiError } from "@/services/api";
import { updateCourse, saveCourseMedia } from "@/services/courses";
import type { UploadProgress } from "@/services/uploads";

const messages: Record<number, string> = {
  400: "Revisa los campos y las categorías seleccionadas.",
  401: "Tu sesión venció. Vuelve a iniciar sesión.",
  403: "No tienes permiso para editar este curso.",
  404: "El curso ya no está disponible.",
  413: "El archivo supera el tamaño permitido.",
  415: "El contenido del archivo no corresponde al formato permitido.",
  409: "El slug ya está en uso. Elige otro.",
};

export function EditCourseForm({
  initial,
  categories,
  back,
  onSaved,
}: {
  initial: Course | null;
  categories: Category[];
  back: string;
  onSaved?: (course: Course) => void;
}) {
  const router = useRouter();
  const [course, setCourse] = useState(initial);
  const [media, setMedia] = useState<CourseMediaSelection>({});
  const [upload, setUpload] = useState<UploadProgress>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function clearMessages() {
    setNotice("");
    setError("");
  }

  async function save(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError("");
    setNotice("");
    let changes;
    try {
      changes = courseChanges(course, new FormData(event.currentTarget));
    } catch (reason) {
      return setError(
        reason instanceof Error ? reason.message : "Revisa los datos.",
      );
    }
    const hasChanges = Object.keys(changes).length > 0;
    if (!hasChanges && !Object.keys(media).length)
      return setNotice("No hay cambios pendientes.");
    setBusy(true);
    let pending = "";
    function remember(saved: Course) {
      setCourse(saved);
      onSaved?.(saved);
    }
    try {
      let saved: Course;
      if (!course || hasChanges) {
        saved = await updateCourse(course?.id, changes);
        remember(saved);
      } else saved = course;
      for (const kind of mediaKinds) {
        const file = media[kind];
        if (file === undefined) continue;
        pending = kind === "image" ? "la portada" : "el video de presentación";
        saved = await saveCourseMedia(saved, kind, file, setUpload);
        setUpload(undefined);
        remember(saved);
        setMedia((current) => {
          const next = { ...current };
          delete next[kind];
          return next;
        });
        pending = "";
      }
      if (!initial) {
        router.replace(`/courses/${saved.id}/edit`);
        return;
      }
      setNotice("Cambios guardados.");
      router.refresh();
    } catch (reason) {
      const status = reason instanceof ApiError ? reason.status : 0;
      setError(
        pending
          ? `${!initial ? "Borrador creado. " : ""}No se pudo guardar ${pending}. ${messages[status] ?? "Vuelve a intentarlo."}`
          : (messages[status] ??
              "No pudimos guardar el curso. Vuelve a intentarlo."),
      );
    } finally {
      setUpload(undefined);
      setBusy(false);
    }
  }

  return (
    <form
      method="post"
      onSubmit={save}
      onChange={clearMessages}
      className="flex min-h-full flex-col text-sm font-semibold"
    >
      <fieldset
        disabled={busy}
        className="min-w-0 flex-auto divide-y divide-slate-200"
      >
        <div className="grid gap-5 pb-7 lg:grid-cols-[3fr_2fr]">
          <label className="min-w-0">
            Título del curso
            <RequiredMark />
            <input
              className={input}
              name="title"
              required
              maxLength={150}
              placeholder="Ej. Fundamentos de diseño"
              defaultValue={course?.title}
            />
          </label>
          <label className="min-w-0">
            Slug
            <RequiredMark />
            <input
              className={input}
              name="slug"
              required
              maxLength={180}
              placeholder="fundamentos-de-diseno"
              defaultValue={course?.slug}
            />
          </label>
          <label className="lg:col-span-2">
            Descripción
            <RequiredMark />
            <textarea
              className={input + " leading-relaxed"}
              name="description"
              required
              rows={5}
              placeholder="Explica qué aprenderán los estudiantes y a quién va dirigido el curso."
              defaultValue={course?.description}
            />
          </label>
        </div>
        <div className="py-7">
          <CourseCategories
            categories={categories}
            assigned={course?.categories.map(({ category }) => category) ?? []}
            onChange={clearMessages}
          />
        </div>
        <div className="py-7">
          <CourseMediaFields
            course={course}
            selection={media}
            onChange={(value) => {
              clearMessages();
              setMedia(value);
            }}
          />
        </div>
        <div className="grid gap-4 py-7 sm:grid-cols-2">
          <h3 className={sectionTitle + " sm:col-span-2"}>
            Precio y publicación
          </h3>
          <label>
            Precio (S/)
            <RequiredMark />
            <input
              className={input}
              name="price"
              required
              type="number"
              min="0"
              max="99999999.99"
              step="0.01"
              defaultValue={course?.price}
            />
          </label>
          {course && (
            <label>
              Estado
              <select
                className={input}
                name="status"
                defaultValue={course?.status}
              >
                {Object.entries(courseStatuses).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          )}
          <p className="text-sm font-normal text-muted sm:col-span-2">
            {course
              ? "Solo los cursos publicados aparecen en el catálogo."
              : "Se creará un borrador. Podrás publicarlo desde la página de edición."}
          </p>
        </div>
      </fieldset>
      <div className="[@media(min-height:36rem)]:sticky bottom-0 z-10 flex border-t border-slate-200 flex-wrap items-center justify-end gap-x-5 gap-y-2 bg-white/95 py-4 backdrop-blur">
        {upload && (
          <div className="w-full">
            <UploadStatus {...upload} />
          </div>
        )}
        {error && (
          <p role="alert" className="mr-auto text-red-700">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="mr-auto text-emerald-800">
            {notice}
          </p>
        )}
        <Link href={back} className="text-muted hover:underline">
          Volver al listado
        </Link>
        <button type="submit" disabled={busy} className={primary}>
          {busy
            ? "Guardando…"
            : course
              ? "Guardar cambios"
              : "Crear borrador"}
        </button>
      </div>
    </form>
  );
}
