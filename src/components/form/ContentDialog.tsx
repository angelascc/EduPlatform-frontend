import { RequiredMark } from "./RequiredMark";
import { primary, action, input, confirmDelete } from "@/styles/formStyles";
import { sectionTitle } from "@/styles/editorStyles";
import { useEffect, useRef, useState, type SubmitEvent } from "react";
import type { SectionItem, Resource } from "@/lib/curriculum";
import { ResourceFileField } from "./ResourceFileField";
import { UploadStatus } from "./UploadStatus";
import { mutateContent } from "@/services/api";
import { uploadResource, uploadLessonFile } from "@/services/content";
import { storageError, type UploadProgress } from "@/services/uploads";
import { LessonFileField } from "./LessonFileField";
import { editorMessage } from "@/lib/editorMessage";

const nouns = {
  modules: "módulo",
  lessons: "lección",
  "lesson-resources": "recurso",
};
type Props<T extends SectionItem | Resource> = {
  kind: keyof typeof nouns;
  collection: string;
  item?: T;
  remove?: boolean;
  position?: number;
  onClose: () => void;
  onSaved: (item: T | null) => void;
};

function dialogValues(item?: SectionItem | Resource) {
  return item && "url" in item ? { resource: item } : { entry: item };
}

export function ContentDialog<T extends SectionItem | Resource>({
  kind,
  collection,
  item,
  remove,
  position,
  onClose,
  onSaved,
}: Props<T>) {
  const ref = useRef<HTMLDialogElement>(null);
  const [partial, setPartial] = useState<T>();
  const [upload, setUpload] = useState<UploadProgress>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { resource, entry } = dialogValues(item);
  const title =
    (remove ? "Eliminar" : item ? "Editar" : "Añadir") + " " + nouns[kind];
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function close() {
    if (partial) onSaved(partial);
    else onClose();
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const read = (name: string) => String(fields.get(name) ?? "").trim();

    if (!remove && !read("title")) return setError("Escribe un nombre.");
    const existing = partial ?? item;
    const path = existing ? `${kind}/${existing.id}` : collection;
    setError("");
    setBusy(true);
    try {
      if (remove) {
        await mutateContent(path, "DELETE");
        onSaved(null);
      } else if (kind === "lesson-resources") {
        const file = fields.get("file");
        const metadata = {
          name: read("title"),
          downloadable: fields.has("downloadable"),
        };
        if (file instanceof File && file.name && file.size > 0) {
          onSaved(
            await uploadResource<T>(path, !!item, file, metadata, setUpload),
          );
        } else {
          setError("Selecciona un archivo válido para guardar el recurso.");
          setBusy(false);
        }
      } else {
        const body = {
          title: read("title"),
          ...(!existing ? { position } : {}),
          ...(kind === "lessons"
            ? { description: read("description") || null }
            : {}),
        };
        const saved = await mutateContent<T>(
          path,
          existing ? "PATCH" : "POST",
          body,
        );
        const file = fields.get("file");
        if (kind === "lessons" && file instanceof File && file.size) {
          try {
            await uploadLessonFile(saved.id, file, setUpload);
          } catch (reason) {
            setPartial(saved);
            setError(
              `La lección se guardó, pero no se pudo subir «${file.name}». ${storageError(reason) ?? editorMessage(reason)}`,
            );
            setBusy(false);
            return;
          } finally {
            setUpload(undefined);
          }
        }
        onSaved(saved);
      }
    } catch (reason) {
      setUpload(undefined);
      setError(
        (kind === "lesson-resources" && !remove
          ? storageError(reason)
          : undefined) ?? editorMessage(reason),
      );
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={ref}
      aria-labelledby="editor-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) close();
      }}
      className="scrollbar-hidden m-auto max-h-[90svh] w-[92%] max-w-lg rounded-2xl p-6 text-ink shadow-xl backdrop:bg-ink/50 sm:p-8"
    >
      <h2 id="editor-dialog-title" className={"mb-5 " + sectionTitle}>
        {title}
      </h2>
      <form method="post" onSubmit={submit}>
        <fieldset disabled={busy} className="space-y-4 text-sm font-semibold">
          {remove ? (
            <div className="space-y-3 font-normal">
              <p className="wrap-anywhere">
                ¿Quieres eliminar{" "}
                <strong>«{entry?.title ?? resource?.name}»</strong>?
              </p>
              <p className="text-red-800">
                {kind === "modules"
                  ? "Se eliminarán todas sus lecciones, recursos y progreso asociado. "
                  : kind === "lessons"
                    ? "Se eliminarán sus recursos y el progreso asociado. "
                    : ""}
                Esta acción es irreversible.
              </p>
            </div>
          ) : (
            <>
              <label className="block">
                {kind === "lesson-resources" ? "Nombre" : "Título"}
                <RequiredMark />
                <input
                  className={input}
                  name="title"
                  required
                  maxLength={255}
                  defaultValue={entry?.title ?? resource?.name}
                />
              </label>
              {kind === "lessons" && (
                <label className="block">
                  Descripción (opcional)
                  <textarea
                    className={input}
                    name="description"
                    rows={5}
                    defaultValue={entry?.description ?? ""}
                  />
                </label>
              )}
              {kind === "lesson-resources" && (
                <>
                  <ResourceFileField resource={resource} />
                  <label className="flex items-center gap-2">
                    <input
                      className="size-4 accent-brand"
                      type="checkbox"
                      name="downloadable"
                      defaultChecked={resource?.downloadable}
                    />
                    Permitir descarga
                  </label>
                </>
              )}
            </>
          )}
          {!remove && kind === "lessons" && <LessonFileField id={item?.id} />}
          {error && (
            <p role="alert" className="wrap-anywhere text-red-700">
              {error}
            </p>
          )}
          <div className="sticky bottom-0 mt-4 bg-white pt-2">
            {upload && <UploadStatus {...upload} />}
            <div className="flex flex-wrap justify-end gap-3">
              <button type="button" className={action} onClick={close}>
                {partial ? "Cerrar" : "Cancelar"}
              </button>
              <button
                className={remove ? confirmDelete : primary}
                type="submit"
              >
                {upload
                  ? "Guardando…"
                  : busy
                    ? "Procesando…"
                    : remove
                      ? "Confirmar eliminación"
                      : partial
                        ? "Reintentar"
                        : item
                          ? "Guardar cambios"
                          : title}
              </button>
            </div>
          </div>
        </fieldset>
      </form>
    </dialog>
  );
}
