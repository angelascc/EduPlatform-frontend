"use client";

import { useState } from "react";
import { AccountRecords } from "./AccountRecords";
import { ProfileForm } from "@/components/form/ProfileForm";
import Link from "next/link";
import { AuthForm } from "@/components/form/AuthForm";
import { authClient } from "@/services/auth-client";
import { AccountSidebar } from "./AccountSidebar";
import { accountView, titles } from "@/lib/account";

export function AccountPanel({ requested }: { requested: string }) {
  const view = accountView(requested);
  const [now] = useState(Date.now);
  const { data, isPending, error, refetch } = authClient.useSession();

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
  const active =
    !user.banned ||
    (user.banExpires && new Date(user.banExpires).getTime() <= now);
  const refresh = () => {
    void refetch();
  };
  return (
    <div className="mx-auto grid w-[92%] max-w-site content-start items-start gap-6 py-6 md:grid-cols-[17.5rem_minmax(0,1fr)] md:py-10 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-8 xl:grid-cols-[22rem_minmax(0,1fr)] xl:gap-10">
      <AccountSidebar
        key={user.id}
        user={user}
        view={view === "password" ? "account" : view}
        refresh={refresh}
      />
      <div className="@container min-w-0">
        <h1
          className={
            view === "notifications" || view === "certificates"
              ? "mb-6 text-3xl font-bold tracking-tight"
              : "sr-only"
          }
        >
          {titles[view]}
        </h1>
        <section
          key={user.id + ":" + view}
          className="rounded-2xl border border-violet-100 bg-white p-5 shadow-sm sm:p-8"
        >
          {view === "profile" ? (
            <ProfileForm refresh={refresh} />
          ) : view === "account" ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold wrap-anywhere">{user.name}</h2>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${active ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-800"}`}
                >
                  {active ? "Cuenta activa" : "Cuenta suspendida"}
                </span>
              </div>
              <dl className="my-6 divide-y divide-violet-100 border-y border-violet-100 text-sm">
                {[
                  ["Correo electrónico", user.email],
                  [
                    "Miembro desde",
                    new Date(user.createdAt).toLocaleDateString("es-PE", {
                      dateStyle: "long",
                    }),
                  ],
                  [
                    "Verificación del correo",
                    user.emailVerified ? "Verificado" : "Pendiente",
                  ],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="grid gap-1 py-4 @lg:grid-cols-[12rem_1fr]"
                  >
                    <dt className="text-muted">{label}</dt>
                    <dd className="font-semibold wrap-anywhere">{value}</dd>
                  </div>
                ))}
              </dl>
              <Link
                href="/account?view=password"
                className="text-sm font-semibold text-brand hover:underline"
              >
                Cambiar contraseña
              </Link>
            </>
          ) : view === "password" ? (
            <AuthForm mode="account" />
          ) : (
            <AccountRecords view={view} />
          )}
        </section>
      </div>
    </div>
  );
}
