"use client";

import { coursePath } from "@/lib/courses";
import { Bookmark, Copy } from "lucide-react";
import { useState, useSyncExternalStore } from "react";

function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  return () => window.removeEventListener("storage", refresh);
}

export function CourseActions({ id, slug }: { id: number; slug: string }) {
  const key = "eduplatform:saved:" + id;
  const saved = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(key) === "1";
      } catch {
        return false;
      }
    },
    () => false,
  );
  const [message, setMessage] = useState("");
  function toggle() {
    try {
      if (saved) localStorage.removeItem(key);
      else localStorage.setItem(key, "1");
      window.dispatchEvent(new Event("storage"));
      setMessage(
        saved ? "Curso eliminado de guardados." : "Guardado en este navegador.",
      );
    } catch {
      setMessage("El navegador no permite guardar este curso.");
    }
  }
  async function share() {
    try {
      await navigator.clipboard.writeText(
        new URL(coursePath(slug), location.origin).href,
      );
      setMessage("Enlace copiado.");
    } catch {
      setMessage("Copia el enlace desde la barra de direcciones.");
    }
  }
  return (
    <div className="mt-5 space-y-3 text-center">
      <button
        type="button"
        aria-pressed={saved}
        onClick={toggle}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand p-3 font-bold text-white hover:bg-violet-800"
      >
        <Bookmark
          aria-hidden="true"
          className="size-5"
          fill={saved ? "currentColor" : "none"}
        />
        {saved ? "Curso guardado" : "Guardar curso"}
      </button>
      <button
        type="button"
        onClick={share}
        className="w-full rounded-xl border border-brand p-3 font-bold text-brand hover:bg-violet-50"
      >
        <Copy
          aria-hidden="true"
          className="mr-2 inline size-4 align-text-bottom"
        />
        Copiar enlace
      </button>
      <p role="status" className="text-sm text-muted empty:hidden">
        {message}
      </p>
    </div>
  );
}
