"use client";

import Link from "next/link";
import { useState } from "react";
import { Award } from "lucide-react";
import { AdminTable } from "@/components/admin/AdminTable";
import { dateLabel } from "@/components/admin/AdminRecords";
import { CollectionState } from "@/components/ui/CollectionState";
import { useCollection } from "@/hooks/useCollection";
import { initialTable } from "@/lib/adminTable";
import { personName } from "@/lib/notifications";
import { managedCoursePath, type Course } from "@/lib/courses";
import type { EnrolledStudent } from "@/services/teaching";

type TeacherCertificate = {
  id: number;
  certificateCode: string;
  issuedAt: string;
  user: Omit<EnrolledStudent, "courses">;
  course: Pick<Course, "id" | "title">;
};

export function TeacherCertificates({ courseId }: { courseId?: number }) {
  const [query, onChange] = useState(initialTable);
  const collection = useCollection<TeacherCertificate>(
    courseId === undefined
      ? "teaching/dashboard/certificates"
      : `teaching/dashboard/courses/${courseId}/certificates`,
  );
  if (!collection.items) return <CollectionState state={collection} />;
  if (courseId !== undefined && !collection.items.length)
    return (
      <p role="status" className="p-6 text-muted">
        Aún no se han emitido certificados para este curso.
      </p>
    );
  return (
    <AdminTable
      embedded={courseId !== undefined}
      title="Certificados emitidos"
      icon={Award}
      items={collection.items}
      query={query}
      onChange={onChange}
      columns={[
        { key: "id", label: "ID", value: (c) => c.id },
        {
          key: "name",
          label: "Alumno",
          value: ({ user }) =>
            [personName(user), user.username].filter(Boolean).join(" "),
          render: ({ user }) => (
            <div className="min-w-36 wrap-anywhere">
              <p className="font-semibold">{personName(user)}</p>
              {user.username && (
                <p className="text-xs text-muted">@{user.username}</p>
              )}
            </div>
          ),
        },
        ...(courseId === undefined
          ? [
              {
                key: "course",
                label: "Curso",
                value: ({ course }: TeacherCertificate) =>
                  `${course.title} (#${course.id})`,
                filter: true,
                render: ({ course }: TeacherCertificate) => (
                  <Link
                    href={managedCoursePath("teacher", course.id)}
                    className="block min-w-36 font-semibold text-brand wrap-anywhere hover:underline"
                  >
                    {course.title}
                  </Link>
                ),
              },
            ]
          : []),
        {
          key: "issuedAt",
          label: "Fecha de emisión",
          value: (c) => new Date(c.issuedAt),
          render: (c) => (
            <time dateTime={c.issuedAt}>{dateLabel(c.issuedAt)}</time>
          ),
        },
        {
          key: "certificateCode",
          label: "Código del certificado",
          value: (c) => c.certificateCode,
          render: (c) => (
            <code className="select-all text-xs whitespace-nowrap text-muted">
              {c.certificateCode}
            </code>
          ),
        },
      ]}
    />
  );
}
