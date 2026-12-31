"use client";

import { usePathname } from "next/navigation";
import { Brand } from "./Brand";

export function Footer() {
  const pathname = usePathname();
  if (/^\/courses\/(?:new|\d+\/(?:edit|learn))(?:\/|$)/.test(pathname))
    return null;

  return (
    <footer className="mx-auto mt-auto flex min-h-18 w-[88%] max-w-site flex-col items-center justify-between gap-1 py-5 text-center text-sm font-medium sm:min-h-[86px] sm:flex-row sm:gap-8 sm:py-0 sm:text-base">
      <Brand compact />
      <button
        type="button"
        popoverTarget="about"
        className="text-sm hover:text-brand"
      >
        Sobre nosotros
      </button>
      <section
        id="about"
        popover="auto"
        className="m-auto max-w-[min(90%,460px)] rounded-2xl p-8 text-center text-ink backdrop:bg-ink/40"
      >
        <h2 className="text-xl font-bold">Sobre Eduplatform</h2>
        <p className="my-4 text-muted">
          Aprende en línea a tu ritmo y desde cualquier lugar.
        </p>
        <button
          type="button"
          popoverTarget="about"
          popoverTargetAction="hide"
          className="text-brand"
        >
          Cerrar
        </button>
      </section>
      <small className="text-muted">
        © 2027 Eduplatform. Todos los derechos reservados.
      </small>
    </footer>
  );
}
