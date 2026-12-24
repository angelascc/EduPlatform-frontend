"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export function SessionLinks() {
  const { data, isPending } = authClient.useSession();
  const button =
    "rounded-xl bg-brand px-3 py-2.5 text-white hover:bg-violet-800 sm:px-5";

  if (isPending) {
    return (
      <span
        className="h-10 w-24 rounded-xl bg-violet-50"
        aria-label="Cargando sesión"
      />
    );
  }

  if (data) {
    return (
      <Link href="/account" className={button}>
        Mi cuenta
      </Link>
    );
  }

  return (
    <>
      <Link href="/login" className="hidden hover:text-brand sm:block">
        Iniciar sesión
      </Link>
      <Link href="/register" className={`hidden sm:block ${button}`}>
        Crear cuenta
      </Link>
      <Link href="/login" className={`sm:hidden ${button}`}>
        Ingresar
      </Link>
    </>
  );
}
