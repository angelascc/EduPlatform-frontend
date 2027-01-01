"use client";
import { useState, useEffect } from "react";
import { Users } from "lucide-react";
import { AdminTable } from "@/components/admin/AdminTable";
import { CollectionState } from "@/components/ui/CollectionState";
import { initialTable, type Column } from "@/lib/adminTable";
import { field } from "@/styles/adminStyles";
import {
  getCourseStudents,
  getTeacherStudents,
  type EnrolledStudent,
} from "@/services/teaching";

const studentColumns: Column<EnrolledStudent>[] = [
  { key: "name", label: "Nombre", value: (s) => s.name },
  {
    key: "lastName",
    label: "Apellido paterno",
    value: (s) => s.lastName || "—",
  },
  {
    key: "maidenName",
    label: "Apellido materno",
    value: (s) => s.maidenName || "—",
  },
  { key: "username", label: "Usuario", value: (s) => s.username || "—" },
];

export function StudentList({
  course,
}: {
  course?: EnrolledStudent["courses"][number];
}) {
  const [query, onChange] = useState(initialTable);
  const [students, setStudents] = useState<EnrolledStudent[]>();
  const [error, setError] = useState("");
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const ctrl = new AbortController();
    const request = course
      ? getCourseStudents(course.id, ctrl.signal).then((rows) =>
          rows.map((row) => ({ ...row, courses: [course] })),
        )
      : getTeacherStudents(ctrl.signal);
    request
      .then((rows) => {
        if (!ctrl.signal.aborted) setStudents(rows);
      })
      .catch(() => {
        if (!ctrl.signal.aborted)
          setError("No se pudieron cargar los alumnos.");
      });
    return () => ctrl.abort();
  }, [attempt, course]);
  if (!students)
    return (
      <CollectionState
        state={{
          error,
          reload: () => {
            setError("");
            retry((v) => v + 1);
          },
        }}
      />
    );
  if (course) {
    if (!students.length)
      return (
        <p role="status" className="p-6 text-muted">
          Este curso aún no tiene alumnos inscritos.
        </p>
      );
    return (
      <AdminTable
        embedded
        title="Alumnos inscritos"
        icon={Users}
        items={students}
        query={query}
        onChange={onChange}
        columns={studentColumns}
      />
    );
  }
  const courses = new Map(
    students.flatMap((student) =>
      student.courses.map((c) => [c.id, c.title] as const),
    ),
  );
  const selected = query.filters.course;
  const items = selected
    ? students.filter((s) => s.courses.some((c) => String(c.id) === selected))
    : students;
  return (
    <AdminTable
      title="Alumnos inscritos"
      icon={Users}
      items={items}
      query={query}
      onChange={onChange}
      columns={[
        ...studentColumns,
        {
          key: "count",
          label: "Total de cursos",
          value: (s) => s.courses.length,
        },
        {
          key: "courses",
          label: "Cursos inscritos",
          value: (s) => s.courses.map((c) => c.title).join(", "),
          render: (s) => (
            <span className="flex min-w-44 flex-wrap gap-1 whitespace-normal">
              {s.courses.map((c) => (
                <span
                  key={c.id}
                  className="rounded-md bg-violet-100 px-2 py-1 text-xs font-medium text-brand wrap-anywhere"
                >
                  {c.title}
                </span>
              ))}
            </span>
          ),
        },
      ]}
    >
      <label className="flex min-w-0 flex-[1_1_12rem] flex-col gap-1.5 sm:max-w-xs">
        Curso
        <select
          className={field}
          value={selected ?? ""}
          onChange={(e) =>
            onChange({ ...query, page: 1, filters: { course: e.target.value } })
          }
        >
          <option value="">Todos los cursos</option>
          {[...courses]
            .sort((a, b) => a[1].localeCompare(b[1], "es"))
            .map(([id, title]) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
        </select>
      </label>
    </AdminTable>
  );
}
