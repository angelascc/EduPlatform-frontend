import { useEffect, useRef, useState } from "react";
import { Upload } from "lucide-react";
import { courseCoverUrl, mediaUrl, type Course } from "@/lib/courses";
import { resourceFormat } from "@/lib/curriculum";
import { VideoPlayer } from "@/components/media/VideoPlayer";
import { CoverImage } from "@/components/media/CoverImage";
import { sectionTitle } from "@/styles/editorStyles";

export const mediaKinds = ["image", "video"] as const;
type Kind = (typeof mediaKinds)[number];
// An absent key preserves the current file. null requests deletion.
export type CourseMediaSelection = Partial<Record<Kind, File | null>>;

export function CourseMediaFields({
  course,
  selection,
  onChange,
}: {
  course: Course | null;
  selection: CourseMediaSelection;
  onChange: (value: CourseMediaSelection) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className={"mb-4 " + sectionTitle}>Portada y presentación</legend>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        {mediaKinds.map((kind) => (
          <MediaField
            key={kind + (course?.[`${kind}Url`] ?? "")}
            kind={kind}
            stored={
              kind === "image" && course
                ? courseCoverUrl(course)
                : mediaUrl(course?.videoUrl)
            }
            file={selection[kind]}
            onChange={(file) => {
              const next = { ...selection };
              if (file === undefined) delete next[kind];
              else next[kind] = file;
              onChange(next);
            }}
          />
        ))}
      </div>
      <p className="mt-4 text-xs font-normal text-muted">
        Ambos archivos son opcionales. Se subirán al guardar el curso.
      </p>
    </fieldset>
  );
}

function MediaField({
  kind,
  stored,
  file,
  onChange,
}: {
  kind: Kind;
  stored: string | null;
  file: File | null | undefined;
  onChange: (file: File | null | undefined) => void;
}) {
  const picker = useRef<HTMLInputElement>(null);
  const image = kind === "image";
  const title = image ? "Imagen de portada" : "Video de presentación";
  const [error, setError] = useState("");
  const [preview, setPreview] = useState("");
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  const src = file ? preview : file === null ? null : stored;

  return (
    <div className="min-w-0 space-y-2">
      <p>{title}</p>
      <p className="text-xs font-normal text-muted">
        {image
          ? "JPG, PNG, WebP o GIF · Hasta 10 MB · Formato 16:9 recomendado"
          : "MP4 o WebM · Hasta 500 MB"}
      </p>
      {src && (
        <div className="overflow-hidden rounded-xl">
          {image ? (
            <CoverImage key={src} src={src}>
              No se pudo cargar la imagen.
            </CoverImage>
          ) : (
            <VideoPlayer key={src} source={src} title={title} />
          )}
        </div>
      )}
      {file && (
        <p className="truncate text-xs font-normal" title={file.name}>
          {file.name}
        </p>
      )}
      {file === null && (
        <p role="status" className="text-xs text-muted">
          Se quitará al guardar.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <label className="relative flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-brand hover:bg-violet-50 focus-within:ring-2">
          <Upload aria-hidden="true" className="size-4" />
          {src ? "Cambiar archivo" : "Elegir archivo"}
          <input
            ref={picker}
            type="file"
            name={kind}
            className="sr-only"
            aria-label={title}
            accept={image ? ".jpg,.jpeg,.png,.webp,.gif" : ".mp4,.webm"}
            onChange={(event) => {
              const input = event.currentTarget;
              const selected = input.files?.[0];
              if (!selected) return;
              input.value = "";
              try {
                if (resourceFormat(selected).type !== kind.toUpperCase())
                  throw new Error("Elige un formato admitido para este campo.");
                setPreview(URL.createObjectURL(selected));
                onChange(selected);
                setError("");
                input.setCustomValidity("");
              } catch (reason) {
                const message =
                  reason instanceof Error
                    ? reason.message
                    : "Archivo no válido.";
                setError(message);
                input.setCustomValidity(message);
              }
            }}
          />
        </label>
        {error && (
          <button
            type="button"
            className="text-muted"
            onClick={() => {
              picker.current?.setCustomValidity("");
              setError("");
            }}
          >
            Cancelar
          </button>
        )}
        {!error && (src || file === null) && (
          <button
            type="button"
            className="text-brand hover:underline"
            onClick={() => {
              setPreview("");
              onChange(file === undefined ? null : undefined);
            }}
          >
            {file !== undefined && stored ? "Deshacer" : "Quitar"}
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
