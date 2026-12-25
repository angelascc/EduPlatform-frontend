"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";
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
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="size-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      >
        <path d="M4 16 16 4l4 4L8 20H4zm10-10 4 4" />
      </svg>
      Editar curso
    </Link>
  );
}
