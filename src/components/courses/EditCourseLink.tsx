"use client";

import { Pencil } from "lucide-react";
import Link from "next/link";
import { authClient } from "@/services/auth-client";
import { canEditCourse, type Course } from "@/lib/courses";

export function EditCourseLink({
  id,
  createdBy,
}: Pick<Course, "id" | "createdBy">) {
  const { data, isPending, error } = authClient.useSession();
  if (isPending || error || !canEditCourse(data?.user, createdBy)) return null;
  return (
    <Link
      href={`/courses/${id}/edit`}
      className="inline-flex items-center gap-2 rounded-lg border border-violet-200 bg-white px-3 py-2 text-sm font-semibold text-brand shadow-sm hover:bg-violet-50"
    >
      <Pencil aria-hidden="true" className="size-4" />
      Editar curso
    </Link>
  );
}
