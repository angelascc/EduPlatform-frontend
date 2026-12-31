import { tab } from "@/styles/learningStyles";
import { ResourceTypeLabel } from "@/components/media/ResourceTypeLabel";
import { Download, ExternalLink } from "lucide-react";
import Image from "next/image";
import { useEffect, useState, type ReactNode } from "react";
import type { Lesson } from "@/lib/classroom";
import { ApiError } from "@/services/api";
import { mediaUrl } from "@/lib/courses";
import { loadLesson, type LessonDetail } from "@/services/lessons";
import type { Resource } from "@/lib/curriculum";
import { LessonMedia } from "@/components/media/LessonMedia";

type Props = {
  courseId: number;
  lesson: Lesson;
  moduleTitle?: string;
  number: number;
  children: ReactNode;
};
export function LessonContent({
  courseId,
  lesson,
  moduleTitle,
  number,
  children,
}: Props) {
  const [detail, setDetail] = useState<LessonDetail>();
  const [resources, setResources] = useState<Resource[]>([]);
  const [error, setError] = useState("");

  const [materials, setMaterials] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    loadLesson(courseId, lesson.id, signal)
      .then(({ detail, resources }) => {
        if (signal.aborted) return;
        setResources(resources);
        setDetail(detail);
      })
      .catch((reason) => {
        if (!signal.aborted)
          setError(
            reason instanceof ApiError && reason.status === 403
              ? "Ya no tienes acceso a esta lección."
              : "No se pudo cargar la lección. Vuelve a intentarlo.",
          );
      });
    return () => controller.abort();
  }, [courseId, lesson.id]);

  if (error)
    return (
      <div role="alert" className="p-8">
        {error}{" "}
        <button
          className="text-brand underline"
          onClick={() => window.location.reload()}
        >
          Reintentar
        </button>
      </div>
    );
  if (!detail)
    return (
      <p
        role="status"
        className="grid aspect-video place-items-center bg-ink text-white"
      >
        Cargando lección…
      </p>
    );

  const current = detail.file;

  return (
    <>
      {current && mediaUrl(current.url) && (
        <LessonMedia
          key={current.id}
          type={current.type}
          source={current.url}
          title={current.name}
        />
      )}
      <div className="p-5 sm:p-7">
        <p className="text-xs font-bold tracking-wide wrap-anywhere text-brand uppercase">
          Lección {number}
          {moduleTitle && " · " + moduleTitle}
        </p>
        <h2 className="mt-2 mb-5 text-2xl font-bold wrap-anywhere">
          {lesson.title}
        </h2>
        {children}
        <div className="mt-5 flex gap-6 border-b border-violet-100">
          <button
            className={tab}
            aria-pressed={!materials}
            onClick={() => setMaterials(false)}
          >
            Descripción
          </button>
          <button
            className={tab}
            aria-pressed={materials}
            onClick={() => setMaterials(true)}
          >
            Recursos ({resources.length})
          </button>
        </div>
        {materials ? (
          <div className="pt-4">
            {!resources.length && (
              <p className="text-sm text-muted">
                Esta lección no tiene recursos adicionales.
              </p>
            )}
            <ul className="divide-y divide-violet-100">
              {resources.map((file) => (
                <li
                  key={file.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                >
                  {file.type === "VIDEO" && mediaUrl(file.url) && (
                    <div className="w-full">
                      <LessonMedia
                        type={file.type}
                        source={file.url}
                        title={file.name}
                      />
                    </div>
                  )}
                  {file.type === "AUDIO" && mediaUrl(file.url) && (
                    <audio
                      controls
                      preload="none"
                      aria-label={file.name}
                      src={file.url}
                      className="w-full"
                    />
                  )}
                  {file.type === "IMAGE" && mediaUrl(file.url) && (
                    <Image
                      unoptimized
                      src={file.url}
                      width={960}
                      height={540}
                      alt={file.name}
                      className="max-h-96 w-full rounded-lg bg-slate-50 object-contain"
                    />
                  )}
                  <div className="min-w-0 wrap-anywhere">
                    <p className="font-semibold">{file.name}</p>
                    <span className="text-xs text-muted">
                      <ResourceTypeLabel type={file.type} />
                    </span>
                  </div>
                  {file.type === "PDF" && mediaUrl(file.url) ? (
                    <details className="w-full">
                      <summary className="cursor-pointer font-semibold text-brand hover:underline">
                        Ver PDF
                      </summary>
                      <div className="mt-3">
                        <LessonMedia
                          type="PDF"
                          source={file.url}
                          title={file.name}
                        />
                      </div>
                    </details>
                  ) : mediaUrl(file.url) ? (
                    <a
                      className="font-semibold text-brand hover:underline"
                      href={file.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={file.downloadable || undefined}
                    >
                      {file.downloadable ? (
                        <>
                          Descargar{" "}
                          <Download
                            aria-hidden="true"
                            className="inline size-4 align-text-bottom"
                          />
                        </>
                      ) : (
                        <>
                          Abrir{" "}
                          <ExternalLink
                            aria-hidden="true"
                            className="inline size-4 align-text-bottom"
                          />
                        </>
                      )}
                    </a>
                  ) : (
                    <span>Enlace no disponible</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="pt-5 leading-7 wrap-anywhere whitespace-pre-line text-muted">
            {detail.description?.trim() || "Esta lección no tiene descripción."}
          </p>
        )}
      </div>
    </>
  );
}
