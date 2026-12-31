import { ResourceTypeLabel } from "@/components/media/ResourceTypeLabel";
import { RequiredMark } from "./RequiredMark";
import { LessonMedia } from "@/components/media/LessonMedia";
import { useEffect, useState } from "react";
import {
  acceptedFiles,
  lessonFiles,
  resourceFormat,
  type Resource,
} from "@/lib/curriculum";
import { mediaUrl } from "@/lib/courses";

export function ResourceFileField({
  resource,
  lesson = false,
}: {
  resource?: Resource;
  lesson?: boolean;
}) {
  const [preview, setPreview] = useState("");
  const [type, setType] = useState(resource?.type);
  const [error, setError] = useState("");
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  const required = !lesson;
  const primary = lesson || resource?.isPrimary;
  const src = preview || mediaUrl(resource?.url);
  const [name, setName] = useState(resource?.name ?? "");
  return (
    <div className="space-y-2">
      <label className="block">
        {lesson
          ? "Archivo de la lección (opcional)"
          : resource
            ? "Reemplazar archivo"
            : "Archivo"}
        {required && <RequiredMark />}
        <input
          type="file"
          name="file"
          accept={primary ? lessonFiles : acceptedFiles}
          required={required}
          className="mt-2 block w-full truncate rounded-lg border border-slate-300 p-2 text-sm font-normal file:mr-3 file:cursor-pointer file:rounded-md file:bg-violet-50 file:px-3 file:py-2 file:font-semibold file:text-brand"
          onChange={(e) => {
            const field = e.currentTarget;
            const file = field.files?.[0];
            setPreview("");
            setType(resource?.type);
            setName(resource?.name ?? "");
            setError("");
            field.setCustomValidity("");
            if (!file) return;
            try {
              const format = resourceFormat(file);
              if (primary && format.type === "OTHER")
                throw new Error("Añade archivos ZIP desde Recursos.");
              setName(file.name);
              setType(format.type);
              if (primary || format.type === "IMAGE")
                setPreview(URL.createObjectURL(file));
            } catch (reason) {
              const message =
                reason instanceof Error ? reason.message : "Archivo no válido.";
              field.setCustomValidity(message);
              setError(message);
            }
          }}
        />
      </label>
      <p className="text-xs font-normal leading-5 text-muted">
        Imagen (JPG, PNG, WebP o GIF) hasta 10 MB. Audio (MP3, WAV u OGG) o
        documento (PDF, DOC, DOCX, XLSX o PPTX) hasta 50 MB. Video (MP4 o WebM)
        hasta 500 MB.{!primary && " También se admite ZIP hasta 50 MB."}
      </p>
      {error ? (
        <p role="alert" className="text-red-700">
          {error}
        </p>
      ) : (
        type && (
          <p className="text-sm text-brand">
            <ResourceTypeLabel type={type} />
          </p>
        )
      )}
      {lesson && resource && (
        <p className="text-xs font-normal text-muted">
          Al elegir otro archivo se reemplazará el contenido principal «
          {resource.name}».
        </p>
      )}
      {src && type && (primary || type === "IMAGE") && !error && (
        <LessonMedia key={src} source={src} title={name} type={type} />
      )}
    </div>
  );
}
