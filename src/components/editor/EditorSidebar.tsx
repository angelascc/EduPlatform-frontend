import {
  ChevronDown,
  Eye,
  FileText,
  FolderOpen,
  Layers,
  Menu,
  MonitorPlay,
  Star,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { Course } from "@/lib/courses";

export const editorSections = [
  {
    suffix: "",
    label: "Información general",
    icon: FileText,
  },
  {
    suffix: "/curriculum",
    label: "Contenido del curso",
    icon: Layers,
  },
  {
    suffix: "/resources",
    label: "Recursos",
    icon: FolderOpen,
  },
  {
    suffix: "/reviews",
    label: "Valoraciones",
    icon: Star,
  },
] as const;

const row =
  "flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-muted transition-colors hover:bg-violet-50 hover:text-brand focus-visible:outline-2 focus-visible:outline-brand";
const heading =
  "mb-2 px-3 text-[11px] font-bold tracking-[0.13em] text-muted uppercase";

export function EditorSidebar({
  course,
  active,
}: {
  course: Course;
  active?: (typeof editorSections)[number];
}) {
  const [open, setOpen] = useState(false);
  const root = `/courses/${course.id}`;
  return (
    <nav
      aria-label="Edición del curso"
      className="rounded-2xl border border-violet-100 bg-white shadow-sm scrollbar-hidden max-h-full overflow-y-auto max-md:z-20"
    >
      <button
        type="button"
        aria-controls="editor-links"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-3 rounded-2xl p-4 text-sm font-semibold text-brand focus-visible:outline-brand md:hidden"
      >
        <Menu aria-hidden="true" className="size-5 shrink-0" />
        Menú de edición
        <span
          className={`ml-auto transition-transform ${open ? "rotate-180" : ""}`}
        >
          <ChevronDown aria-hidden="true" className="size-5 shrink-0" />
        </span>
      </button>
      <div
        id="editor-links"
        className={`p-3 pt-0 md:block md:pt-5 ${open ? "block" : "hidden"} scrollbar-hidden max-md:absolute max-md:inset-x-0 max-md:top-14 max-md:max-h-[calc(100%-3.5rem)] max-md:overflow-y-auto max-md:rounded-xl max-md:border max-md:border-violet-100 max-md:bg-white max-md:shadow-lg`}
      >
        <p className={`${heading} hidden md:block`}>Editor del curso</p>
        <div className="space-y-1">
          {editorSections.map((section) => (
            <Link
              key={section.suffix}
              href={root + "/edit" + section.suffix}
              aria-current={active === section ? "page" : undefined}
              onClick={() => setOpen(false)}
              className={`${row} aria-[current=page]:bg-violet-100 aria-[current=page]:hover:bg-violet-100 aria-[current=page]:text-brand aria-[current=page]:shadow-[inset_3px_0_0_currentColor]`}
            >
              <section.icon aria-hidden="true" className="size-5 shrink-0" />
              {section.label}
            </Link>
          ))}
        </div>
        <div className="mt-4 border-t border-slate-100 pt-4">
          <p className={heading}>Vista previa</p>
          <Link href={root + "/learn"} className={row}>
            <MonitorPlay aria-hidden="true" className="size-5 shrink-0" />
            Vista del aula
          </Link>
          {course.status === "PUBLISHED" && (
            <Link href={root} className={row}>
              <Eye aria-hidden="true" className="size-5 shrink-0" />
              Ver curso
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
