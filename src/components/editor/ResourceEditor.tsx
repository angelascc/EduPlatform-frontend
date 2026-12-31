"use client";

import { ResourceTypeLabel } from "@/components/media/ResourceTypeLabel";
import { ArrowRight, ExternalLink, Plus } from "lucide-react";
import { action, primary, deleteAction } from "@/styles/formStyles";
import {
  rows,
  toolbar,
  emptyState,
  itemTitle,
  sectionTitle,
} from "@/styles/editorStyles";
import { SectionSelect } from "@/components/form/SectionSelect";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  additionalResources,
  webUrl,
  type Resource,
  type SectionItem,
} from "@/lib/curriculum";
import { useEditor } from "@/hooks/useEditor";
import { ContentDialog } from "@/components/form/ContentDialog";
import { useCollection } from "@/hooks/useCollection";
import { CollectionState } from "@/components/ui/CollectionState";

type Selection = { moduleId: number; lessonId: number };
export function ResourceEditor({ moduleId, lessonId }: Selection) {
  const { course } = useEditor();
  const modules = useCollection<SectionItem>(`courses/${course.id}/modules`);
  const [selected, select] = useState(moduleId);
  if (!modules.items) return <CollectionState state={modules} />;
  const current =
    modules.items.find((m) => m.id === selected) ?? modules.items[0];
  if (!current) return <ToContent />;
  return (
    <div className="grid min-w-0 gap-5 lg:grid-cols-2">
      <SectionSelect
        label="Módulo"
        items={modules.items}
        value={current.id}
        onChange={select}
      />
      <LessonPicker
        key={current.id}
        moduleId={current.id}
        lessonId={lessonId}
      />
    </div>
  );
}

function ToContent() {
  const { course } = useEditor();
  return (
    <p className={emptyState + " lg:col-span-2"}>
      Para añadir recursos necesitas una lección.{" "}
      <Link className={action} href={`/courses/${course.id}/edit/curriculum`}>
        Ir al contenido{" "}
        <ArrowRight
          aria-hidden="true"
          className="inline size-4 align-text-bottom"
        />
      </Link>
    </p>
  );
}

function LessonPicker({ moduleId, lessonId }: Selection) {
  const lessons = useCollection<SectionItem>(`modules/${moduleId}/lessons`);
  const [selected, select] = useState(lessonId);
  if (!lessons.items) return <CollectionState state={lessons} />;
  const current =
    lessons.items.find((l) => l.id === selected) ?? lessons.items[0];
  if (!current) return <ToContent />;
  return (
    <>
      <SectionSelect
        label="Lección"
        items={lessons.items}
        value={current.id}
        onChange={select}
      />
      <ResourceList key={current.id} lessonId={current.id} />
    </>
  );
}

function ResourceList({ lessonId }: { lessonId: number }) {
  const path = `lessons/${lessonId}/resources`;
  const state = useCollection<Resource>(path);
  const [dialog, setDialog] = useState<{ item?: Resource; remove?: boolean }>();
  if (!state.items) return <CollectionState state={state} />;
  const items = additionalResources(state.items);
  function save(saved: Resource | null) {
    if (!saved) state.setItems(items.filter((i) => i.id !== dialog?.item?.id));
    else
      state.setItems(
        dialog?.item
          ? items.map((i) => (i.id === saved.id ? saved : i))
          : [...items, saved],
      );
    setDialog(undefined);
  }
  return (
    <div className="mt-2 min-w-0 space-y-4 border-t border-slate-200 pt-7 lg:col-span-2">
      <div className={toolbar}>
        <h3 className={sectionTitle}>Recursos adicionales</h3>
        <button className={primary} onClick={() => setDialog({})}>
          <Plus
            aria-hidden="true"
            className="inline size-4 align-text-bottom"
          />{" "}
          Añadir recurso
        </button>
      </div>
      {!items.length && (
        <p className={emptyState}>
          Sube imágenes, videos, documentos, audios o archivos ZIP.
        </p>
      )}
      <ul className={rows + " empty:hidden"}>
        {items.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center gap-3 py-4">
            {item.type === "IMAGE" && webUrl(item.url) && (
              <Image
                unoptimized
                src={item.url}
                width={72}
                height={56}
                alt=""
                className="h-14 w-18 rounded-lg object-cover"
              />
            )}
            <div className="min-w-0 flex-1 basis-52 wrap-anywhere">
              <p className="mb-1 text-xs font-semibold text-muted">
                <ResourceTypeLabel type={item.type} />
                {item.downloadable ? " · Descargable" : ""}
              </p>
              <p className={itemTitle}>{item.name}</p>
              {webUrl(item.url) ? (
                <a
                  className="text-sm text-muted hover:underline"
                  target="_blank"
                  rel="noopener noreferrer"
                  href={item.url}
                >
                  Abrir recurso{" "}
                  <ExternalLink
                    aria-hidden="true"
                    className="inline size-4 align-text-bottom"
                  />
                </a>
              ) : (
                <p>Archivo no disponible</p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-1">
              <button className={action} onClick={() => setDialog({ item })}>
                Editar
              </button>
              <button
                className={deleteAction}
                onClick={() => setDialog({ item, remove: true })}
              >
                Eliminar
              </button>
            </div>
          </li>
        ))}
      </ul>
      {dialog && (
        <ContentDialog<Resource>
          {...dialog}
          kind="lesson-resources"
          collection={path}
          onSaved={save}
          onClose={() => setDialog(undefined)}
        />
      )}
    </div>
  );
}
