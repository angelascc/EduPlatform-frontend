"use client";

import { Bell, LayoutDashboard, Presentation } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { authClient } from "@/services/auth-client";
import { managementRole } from "@/lib/courses";
import { ProfileMenu } from "./ProfileMenu";

export function SessionLinks() {
  const { data, isPending, error } = authClient.useSession();
  const pathname = usePathname();
  if (isPending)
    return (
      <div className="flex shrink-0 items-center gap-4">
        <span
          className="size-10 rounded-full bg-violet-50"
          aria-label="Cargando sesión"
        />
      </div>
    );
  if (!data || error)
    return (
      <div className="flex shrink-0 items-center gap-4">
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
  const links = [
    { href: "/my-learning", label: "Mi aprendizaje", icon: null },
    ...(role === "teacher"
      ? [{ href: "/teaching", label: "Enseñanza", icon: Presentation }]
      : []),
    ...(role === "admin"
      ? [{ href: "/admin", label: "Administración", icon: LayoutDashboard }]
      : []),
  ];
  return (
    <div className="flex shrink-0 items-center gap-2 sm:gap-5">
      {links.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className={`hover:text-brand aria-current:text-brand ${Icon ? "" : "hidden md:block"}`}
        >
          {Icon && <Icon aria-hidden="true" className="size-5 md:hidden" />}
          <span className="sr-only md:not-sr-only">{label}</span>
        </Link>
      ))}
      <div className="flex items-center gap-1 sm:gap-2 sm:border-l sm:border-slate-200 sm:pl-4">
        <Link
          href="/account?view=notifications"
          aria-label="Notificaciones"
          className="grid size-10 place-items-center rounded-full transition-colors hover:bg-violet-50 hover:text-brand"
        >
          <Bell aria-hidden="true" className="size-5" />
        </Link>
        <ProfileMenu key={user.id} user={user} />
      </div>
    </div>
  );
}
