import { Check, ChevronDown, Play } from "lucide-react";
import type { Lesson, Module } from "@/lib/classroom";

type Props = {
  lessons: Lesson[];
  modules: Module[];
  current: Lesson;
  disabled: boolean;
  preview: boolean;
  onSelect: (id: number) => void;
};

export function CourseOutline({
  lessons,
  modules,
  current,
  disabled,
  preview,
  onSelect,
}: Props) {
  return (
    <nav
      aria-labelledby="course-outline-title"
      className="overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm"
    >
      <h2
        id="course-outline-title"
        className="border-b border-violet-100 p-5 text-lg font-bold sm:px-7"
      >
        Contenido del curso
      </h2>
      {modules.map((module, index) => {
        const entries = lessons.filter((item) => item.moduleId === module.id);
        const active = module.id === current.moduleId;
        const done = entries.filter((entry) => entry.completed).length;
        return (
          <details
            key={module.id}
            open={active}
            className="group/module border-b border-violet-100 last:border-0"
          >
            <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer bg-slate-50 px-4 py-4 text-sm font-bold wrap-anywhere">
              <ChevronDown
                aria-hidden="true"
                className="mr-2 inline size-4 align-text-bottom transition-transform group-open/module:rotate-180"
              />{" "}
              {index + 1}. {module.title}
              <span className="mt-1 block pl-4 text-xs font-normal text-muted">
                {preview
                  ? entries.length + " lecciones"
                  : done + " de " + entries.length + " completadas"}
              </span>
            </summary>
            <ol>
              {entries.map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    disabled={disabled}
                    aria-current={entry.id === current.id ? "step" : undefined}
                    onClick={() => onSelect(entry.id)}
                    className="flex w-full items-start gap-3 border-l-4 border-transparent px-4 py-3.5 text-left text-sm hover:bg-slate-50 aria-[current=step]:border-brand aria-[current=step]:bg-violet-50 aria-[current=step]:font-semibold aria-[current=step]:text-brand"
                  >
                    <span
                      aria-hidden="true"
                      className={`grid size-5 shrink-0 place-items-center rounded-full border text-xs ${entry.completed ? "border-emerald-600 bg-emerald-600 text-white" : entry.id === current.id ? "border-brand bg-brand text-white" : "border-slate-300"}`}
                    >
                      {entry.completed ? (
                        <Check
                          aria-hidden="true"
                          className="size-3.5"
                          strokeWidth={3}
                        />
                      ) : entry.id === current.id ? (
                        <Play
                          aria-hidden="true"
                          className="size-3 fill-current"
                        />
                      ) : (
                        ""
                      )}
                    </span>
                    <span className="wrap-anywhere">
                      {entry.title}
                      {entry.completed && (
                        <span className="sr-only"> (completada)</span>
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </details>
        );
      })}
    </nav>
  );
}
