"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/services/auth-client";

export function SignOut() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function signOut() {
    setBusy(true);
    setFailed(false);
    try {
      const result = await authClient.signOut();
      if (result.error) throw result.error;
      router.replace("/");
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }
  return (
    <div className="border-t border-violet-100 pt-2">
      <button
        onClick={signOut}
        disabled={busy}
        className="flex w-full items-center gap-3 px-3 py-2 text-left text-sm font-semibold text-rose-700 hover:underline"
      >
        <LogOut aria-hidden="true" className="size-4" />
        {busy ? "Cerrando sesión…" : "Cerrar sesión"}
      </button>
      {failed && (
        <p role="alert" className="text-sm text-red-700">
          No pudimos cerrar la sesión. Vuelve a intentarlo.
        </p>
      )}
    </div>
  );
}
