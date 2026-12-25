"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { managementRole } from "@/lib/courses";
import { ProfileMenu } from "./ProfileMenu";

export function SessionLinks() {
  const { data, isPending, error } = authClient.useSession();
  const pathname = usePathname();
  if (isPending)
    return (
      <span
        className="ml-auto size-10 rounded-full bg-violet-50"
        aria-label="Cargando sesión"
      />
    );
  if (!data || error)
    return (
      <div className="ml-auto flex items-center gap-4">
        <Link href="/login" className="hidden hover:text-brand sm:block">
          Iniciar sesión
        </Link>
        <Link
          href="/register"
          className="hidden rounded-xl bg-brand px-5 py-3 text-white hover:bg-violet-800 sm:block"
        >
          Registrarse
        </Link>
        <Link
          href="/login"
          className="rounded-lg bg-brand px-2 py-2 text-white sm:hidden"
        >
          Ingresar
        </Link>
      </div>
    );
  const { user } = data;
  const role = managementRole(user);
  const links = [{ href: "/my-learning", label: "Mi aprendizaje" }];
  if (role === "teacher")
    links.push({ href: "/teaching/courses", label: "Enseñanza" });
  if (role === "admin") links.push({ href: "/admin", label: "Administración" });
  return (
    <div className="ml-auto flex items-center gap-2 sm:gap-5">
      {links.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className="hidden hover:text-brand aria-current:text-brand md:block"
        >
          {label}
        </Link>
      ))}
      <Link
        href="/account?view=notifications"
        aria-label="Notificaciones"
        className="p-1 hover:text-brand"
      >
        <svg
          className="size-5"
          aria-hidden="true"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="1.8"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 10a7 7 0 1 1 14 0c0 6 2 6 2 8H3c0-2 2-2 2-8ZM10 21a3 3 0 0 0 4 0" />
        </svg>
      </Link>
      <ProfileMenu key={user.id} user={user} links={links} />
    </div>
  );
}
