import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ChevronDown,
  Plus,
} from "lucide-react";
import { action, primary, deleteAction } from "@/styles/formStyles";
import {
  rows,
  toolbar,
  emptyState,
  itemTitle,
  sectionTitle,
} from "@/styles/editorStyles";
import { useState } from "react";
import Link from "next/link";
import { reorderContent } from "@/services/content";
import { nextPosition, type SectionItem } from "@/lib/curriculum";
import { ContentDialog } from "@/components/form/ContentDialog";
import { CollectionState } from "@/components/ui/CollectionState";
import { useCollection } from "@/hooks/useCollection";

type Props = { courseId: number; moduleId?: number };

export function ContentList({ courseId, moduleId }: Props) {
  const lessons = moduleId !== undefined;
  const kind = lessons ? "lessons" : "modules";
  const path = lessons
    ? `modules/${moduleId}/lessons`
    : `courses/${courseId}/modules`;
  const state = useCollection<SectionItem>(path);
  const { items, setItems } = state;
  const [dialog, setDialog] = useState<{
    item?: SectionItem;
    remove?: boolean;
  }>();
  const [moving, setMoving] = useState(false);
  const [warning, setWarning] = useState("");
  const [open, setOpen] = useState<number[]>([]);
  const noun = lessons ? "lección" : "módulo";

  async function move(index: number, step: -1 | 1) {
    if (!items || moving) return;
    setWarning("");
    setMoving(true);
    try {
      const updated = await reorderContent(kind, items, index, step);
      setItems(updated);
    } catch {
      setWarning(
        "No se pudo confirmar el cambio de orden. Revisa las posiciones antes de volver a intentarlo.",
      );
      state.reload();
    } finally {
      setMoving(false);
    }
  }

  if (!items) return <CollectionState state={state} />;
  function save(saved: SectionItem | null) {
    if (!saved) setItems(items?.filter((i) => i.id !== dialog?.item?.id));
    else if (dialog?.item)
      setItems(items?.map((i) => (i.id === saved.id ? saved : i)));
    else {
      setItems((current) => [...(current ?? []), saved]);
      if (!lessons) setOpen((current) => [...current, saved.id]);
    }
    setDialog(undefined);
  }

  return (
    <div className="space-y-4">
      <div className={toolbar}>
        <p className={lessons ? itemTitle : sectionTitle}>
          {items.length}{" "}
          {lessons
            ? items.length === 1
              ? "lección"
              : "lecciones"
            : items.length === 1
              ? "módulo"
              : "módulos"}
        </p>
        <button
          disabled={moving}
          className={lessons ? action : primary}
          onClick={() => setDialog({})}
        >
          <Plus
            aria-hidden="true"
            className="inline size-4 align-text-bottom"
          />{" "}
          Añadir {noun}
        </button>
      </div>
      {warning && (
        <p role="alert" className="text-sm text-red-700">
          {warning}
        </p>
      )}
      {!items.length && (
        <p className={emptyState}>
          {lessons
            ? "Añade la primera lección a este módulo."
            : "Crea el primer módulo para organizar las lecciones del curso."}
        </p>
      )}
      <ol className={rows + " empty:hidden"}>
        {items.map((item, index) => {
          const expanded = open.includes(item.id);
          return (
            <li key={item.id} className="py-4">
              <div className="flex flex-wrap items-center gap-3">
                {lessons ? (
                  <div className="min-w-0 flex-1 basis-48 wrap-anywhere">
                    <h4 className={itemTitle}>
                      {index + 1}. {item.title}
                    </h4>
                    {item.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-muted">
                        {item.description}
                      </p>
                    )}
                    <Link
                      className="mt-2 inline-block text-sm font-semibold text-brand hover:underline"
                      href={`/courses/${courseId}/edit/resources?module=${moduleId}&lesson=${item.id}`}
                    >
                      Gestionar recursos{" "}
                      <ArrowRight
                        aria-hidden="true"
                        className="inline size-4 align-text-bottom"
                      />
                    </Link>
                  </div>
                ) : (
                  <h3 className="min-w-0 flex-1 basis-48">
                    <button
                      className={
                        "flex w-full items-center gap-3 text-left " + itemTitle
                      }
                      aria-expanded={expanded}
                      aria-controls={"module-" + item.id}
                      onClick={() =>
                        setOpen(
                          expanded
                            ? open.filter((id) => id !== item.id)
                            : [...open, item.id],
                        )
                      }
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-violet-50 text-brand">
                        {index + 1}
                      </span>
                      <span className="wrap-anywhere">{item.title}</span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`size-4 shrink-0 transition-transform ${expanded ? "rotate-180" : ""}`}
                      />
                    </button>
                  </h3>
                )}
                <div className="flex flex-wrap items-center gap-1">
                  {([-1, 1] as const).map((step) => {
                    const label = (step < 0 ? "Subir " : "Bajar ") + noun;
                    return (
                      <button
                        key={step}
                        disabled={moving || !items[index + step]}
                        onClick={() => move(index, step)}
                        className="rounded-lg border border-slate-200 px-2 py-1 hover:bg-violet-50 disabled:opacity-30"
                        title={label}
                        aria-label={label + " " + item.title}
                      >
                        {step < 0 ? (
                          <ArrowUp aria-hidden="true" className="size-4" />
                        ) : (
                          <ArrowDown aria-hidden="true" className="size-4" />
                        )}
                      </button>
                    );
                  })}
                  <button
                    disabled={moving}
                    className={action}
                    aria-label={"Editar " + noun + " " + item.title}
                    onClick={() => setDialog({ item })}
                  >
                    Editar
                  </button>
                  <button
                    disabled={moving}
                    className={deleteAction}
                    aria-label={"Eliminar " + noun + " " + item.title}
                    onClick={() => setDialog({ item, remove: true })}
                  >
                    Eliminar
                  </button>
                </div>
              </div>
              {!lessons && (
                <div
                  hidden={!expanded}
                  id={"module-" + item.id}
                  className="mt-4 border-l-2 border-violet-100 pl-4 sm:ml-4 sm:pl-6"
                >
                  {expanded && (
                    <ContentList courseId={courseId} moduleId={item.id} />
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {dialog && (
        <ContentDialog<SectionItem>
          {...dialog}
          collection={path}
          kind={kind}
          position={nextPosition(items)}
          onClose={() => setDialog(undefined)}
          onSaved={save}
        />
      )}
    </div>
  );
}
