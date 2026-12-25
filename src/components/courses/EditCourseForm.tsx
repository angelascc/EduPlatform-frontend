import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import {
  courseChanges,
  CourseError,
  courseStatuses,
  updateCourse,
  type Category,
  type Course,
} from "@/lib/courses";

const input =
  "mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 font-normal focus:outline-brand";
const messages: Record<number, string> = {
  400: "Revisa los campos y las categorías seleccionadas.",
  401: "Tu sesión venció. Vuelve a iniciar sesión.",
  403: "No tienes permiso para editar este curso.",
  404: "El curso ya no está disponible.",
  409: "El slug ya está en uso. Elige otro.",
};

export function EditCourseForm({
  initial,
  categories,
  back,
}: {
  initial: Course | null;
  categories: Category[];
  back: string;
}) {
  const router = useRouter();
  const [course, setCourse] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // An existing assignment can be absent from the public categories list.
  const selected = course?.categories.map(({ category }) => category) ?? [];
  const options = new Map(
    [...categories, ...selected].map((category) => [category.id, category]),
  );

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
    if (!Object.keys(changes).length)
      return setNotice("No hay cambios pendientes.");
    setBusy(true);
    try {
      const updated = await updateCourse(course?.id, changes);
      if (!course) {
        router.replace(`/courses/${updated.id}/edit`);
        return;
      }
      setCourse(updated);
      setNotice("Cambios guardados.");
      router.refresh();
    } catch (reason) {
      const status = reason instanceof CourseError ? reason.status : 0;
      setError(
        messages[status] ?? "No pudimos guardar el curso. Vuelve a intentarlo.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      method="post"
      onSubmit={save}
      onChange={() => {
        setNotice("");
        setError("");
      }}
    >
      <fieldset
        key={course?.updatedAt}
        disabled={busy}
        className="grid min-w-0 gap-5 rounded-2xl border border-violet-100 p-5 font-semibold shadow-sm sm:grid-cols-2 sm:p-8"
      >
        <label className="sm:col-span-2">
          Título
          <input
            className={input}
            name="title"
            required
            maxLength={150}
            defaultValue={course?.title}
          />
        </label>
        <label className="sm:col-span-2">
          Slug
          <input
            className={input}
            name="slug"
            required
            maxLength={180}
            defaultValue={course?.slug}
          />
        </label>
        <label className="sm:col-span-2">
          Descripción
          <textarea
            className={input}
            name="description"
            required
            rows={5}
            defaultValue={course?.description}
          />
        </label>
        <label>
          Precio (S/)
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
        <fieldset className="sm:col-span-2">
          <legend className="mb-3">Categorías</legend>
          <div className="grid gap-3 font-normal sm:grid-cols-2">
            {[...options.values()].map((category) => (
              <label className="flex items-center gap-2" key={category.id}>
                <input
                  type="checkbox"
                  className="size-4 accent-brand"
                  name="categoryIds"
                  value={category.id}
                  defaultChecked={selected.some((c) => c.id === category.id)}
                />
                {category.name}
              </label>
            ))}
            {!options.size && <p>No hay categorías disponibles.</p>}
          </div>
        </fieldset>
        <p className="text-sm font-normal text-muted sm:col-span-2">
          {course
            ? "Solo los cursos publicados aparecen en el catálogo."
            : "Se creará un borrador. Podrás publicarlo desde la página de edición."}
        </p>
        {error && (
          <p role="alert" className="text-red-700 sm:col-span-2">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="text-emerald-800 sm:col-span-2">
            {notice}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
          <button
            type="submit"
            className="rounded-xl bg-brand px-5 py-3 text-white hover:bg-violet-800 disabled:opacity-60"
          >
            {busy
              ? "Guardando…"
              : course
                ? "Guardar cambios"
                : "Crear borrador"}
          </button>
          <Link href={back} className="text-muted hover:underline">
            Volver al listado
          </Link>
          {course?.status === "PUBLISHED" && (
            <Link
              href={`/courses/${course.id}`}
              className="text-brand hover:underline"
            >
              Ver curso
            </Link>
          )}
        </div>
      </fieldset>
    </form>
  );
}
