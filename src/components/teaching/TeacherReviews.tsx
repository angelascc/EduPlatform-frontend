"use client";

import { useState } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import { AdminTable } from "@/components/admin/AdminTable";
import { dateLabel } from "@/components/admin/AdminRecords";
import { Avatar } from "@/components/media/Avatar";
import { CollectionState } from "@/components/ui/CollectionState";
import { useCollection } from "@/hooks/useCollection";
import { initialTable } from "@/lib/adminTable";
import { managedCoursePath, type Course, type Reviews } from "@/lib/courses";

type TeacherReview = Reviews["data"][number] & {
  course: Pick<Course, "id" | "title">;
};

export function TeacherReviews() {
  const [query, onChange] = useState(initialTable);
  const collection = useCollection<TeacherReview>("teaching/dashboard/reviews");
  if (!collection.items) return <CollectionState state={collection} />;
  return (
    <AdminTable
      title="Valoraciones"
      icon={Star}
      items={collection.items}
      query={query}
      onChange={onChange}
      columns={[
        { key: "id", label: "ID", value: (r) => r.id },
        {
          key: "name",
          label: "Curso",
          value: ({ course }) => `${course.title} (#${course.id})`,
          filter: true,
          render: ({ course }) => (
            <Link
              href={managedCoursePath("teacher", course.id)}
              className="block min-w-32 font-semibold text-brand wrap-anywhere hover:underline"
            >
              {course.title}
            </Link>
          ),
        },
        {
          key: "student",
          label: "Alumno",
          value: (r) => r.user.name,
          render: ({ user }) => (
            <span className="flex min-w-32 items-center gap-2 wrap-anywhere">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-violet-100 text-brand">
                <Avatar image={user.image} />
              </span>
              {user.name}
            </span>
          ),
        },
        {
          key: "rating",
          label: "Puntuación",
          value: (r) => r.rating,
          filter: true,
          render: ({ rating }) => (
            <span className="flex items-center gap-1.5 whitespace-nowrap font-semibold">
              <Star
                aria-hidden
                className="size-4 fill-amber-400 text-amber-500"
              />
              {rating} / 5
            </span>
          ),
        },
        {
          key: "comment",
          label: "Comentario",
          value: (r) => r.comment || "—",
          render: ({ comment }) => (
            <p className="min-w-48 whitespace-pre-line wrap-anywhere">
              {comment || "—"}
            </p>
          ),
        },
        {
          key: "createdAt",
          label: "Fecha",
          value: (r) => new Date(r.createdAt),
          render: (r) => dateLabel(r.createdAt),
        },
      ]}
    />
  );
}
