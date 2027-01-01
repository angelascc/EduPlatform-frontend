"use client";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TeacherSidebar } from "@/components/admin/AdminSidebar";
import { authClient } from "@/services/auth-client";
import { managementRole } from "@/lib/courses";

export default function TeachingLayout({ children }: { children: ReactNode }) {
  const current = usePathname();
  const { data, isPending, error } = authClient.useSession();
  if (isPending) return <p role="status">Comprobando sesión…</p>;
  if (error) return <p role="alert">No pudimos comprobar tu sesión.</p>;
  if (!data)
    return (
      <Link className="font-semibold text-brand" href="/login">
        Inicia sesión para ver tu panel docente
      </Link>
    );
  if (managementRole(data.user) !== "teacher")
    return <p role="alert">Este panel es exclusivo para docentes.</p>;

  return (
    <main
      data-admin
      className="flex min-w-0 flex-1 flex-col bg-[#f7f7fc] text-ink md:flex-row"
    >
      <TeacherSidebar
        current={
          current.startsWith("/teaching/courses/")
            ? "/teaching/courses"
            : current
        }
      />
      <section
        key={data.user.id}
        className="@container min-w-0 flex-1 p-[var(--admin-gutter)]"
      >
        {children}
      </section>
    </main>
  );
}
