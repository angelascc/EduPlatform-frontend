import { Eye, FileText, FolderOpen, Layers, MonitorPlay } from "lucide-react";
import { DashboardSidebar } from "@/components/admin/AdminSidebar";
import { coursePath, type Course } from "@/lib/courses";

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
] as const;

export function EditorSidebar({
  course,
  current,
}: {
  course: Course;
  current: string;
}) {
  const root = `/courses/${course.id}`;
  const previews = [
    { label: "Vista del aula", href: root + "/learn", icon: MonitorPlay },
  ];
  if (course.status === "PUBLISHED") {
    previews.push({
      label: "Ver curso",
      href: coursePath(course.slug),
      icon: Eye,
    });
  }
  return (
    <DashboardSidebar
      contained
      current={current}
      title="Editor del curso"
      groups={[
        {
          label: "Edición",
          links: editorSections.map(({ suffix, label, icon }) => ({
            href: root + "/edit" + suffix,
            label,
            icon,
          })),
        },
        { label: "Vista previa", links: previews },
      ]}
    />
  );
}
