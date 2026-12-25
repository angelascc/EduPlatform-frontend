"use client";

import { AccountRecords } from "./AccountRecords";
import { managementRole } from "@/lib/courses";
import Link from "next/link";
import { AuthForm } from "@/components/auth/AuthForm";
import { authClient } from "@/lib/auth-client";
import { AccountSidebar } from "./AccountSidebar";
import { getPanel } from "./sections";

const titles = {
  profile: "Mi cuenta",
  password: "Configuración",
  purchases: "Mis compras",
  subscriptions: "Mis membresías",
  notifications: "Notificaciones",
  certificates: "Mis certificados",
};
export function AccountPanel({ requested }: { requested: string }) {
  const view = Object.hasOwn(titles, requested)
    ? (requested as keyof typeof titles)
    : "profile";
  const { data, isPending, error } = authClient.useSession();

  if (isPending) {
    return (
      <p className="m-auto p-8 text-muted" role="status">
        Comprobando sesión…
      </p>
    );
  }

  if (!data) {
    return (
      <div className="m-auto p-8 text-center">
        <h1 className="text-3xl font-bold">Mi cuenta</h1>
        <p className="my-4 text-muted">
          {error
            ? "No pudimos comprobar tu sesión."
            : "Inicia sesión para ver tu cuenta."}
        </p>
        <Link
          href="/login"
          className="font-semibold text-brand hover:underline"
        >
          Iniciar sesión
        </Link>
      </div>
    );
  }

  const { user } = data;
  const panel = getPanel(managementRole(user));
  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <div className="mx-auto grid w-full max-w-site grid-rows-[auto_1fr] md:grid-cols-[16rem_minmax(0,1fr)] md:grid-rows-1">
      <AccountSidebar key={view} panel={panel} view={view} />
      <div className="min-w-0 px-4 py-7 sm:px-8 lg:px-12 lg:py-10">
        <h1 className="mb-6 text-3xl font-bold tracking-tight">
          {titles[view]}
        </h1>
        {view === "profile" ? (
          <section
            aria-label="Perfil"
            className="overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm"
          >
            <div className="h-24 bg-landscape bg-size-[100%_100%,cover] bg-bottom bg-no-repeat" />
            <div className="px-6 pb-6 sm:px-8">
              <div
                aria-hidden="true"
                className="-mt-10 grid size-20 place-items-center rounded-full border-4 border-white bg-brand text-2xl font-semibold text-white"
              >
                {initials}
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                <h2 className="text-xl font-bold wrap-anywhere">{user.name}</h2>
                <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-brand">
                  {panel.label}
                </span>
              </div>
              <p className="mt-1 wrap-anywhere text-muted">{user.email}</p>
            </div>
          </section>
        ) : (
          <section className="rounded-2xl border border-violet-100 bg-white p-6 shadow-sm sm:p-8">
            {view === "password" ? (
              <AuthForm key={user.id} mode="account" />
            ) : (
              <AccountRecords key={user.id + ":" + view} view={view} />
            )}
          </section>
        )}
      </div>
    </div>
  );
}
