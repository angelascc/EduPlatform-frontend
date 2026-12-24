import Link from "next/link";
import { SessionLinks } from "@/components/auth/SessionLinks";
import { Brand } from "./Brand";

export function Navbar() {
  return (
    <header>
      <nav
        className="mx-auto flex min-h-18 w-[88%] max-w-site items-center justify-between gap-3 text-sm font-medium sm:min-h-[86px] sm:gap-6 sm:text-base"
        aria-label="Principal"
      >
        <Brand />
        <div className="flex items-center gap-4 sm:gap-6">
          <Link className="hidden hover:text-brand md:block" href="/">
            Inicio
          </Link>
          <button
            type="button"
            popoverTarget="about"
            className="hidden hover:text-brand lg:block"
          >
            Sobre nosotros
          </button>
          <SessionLinks />
        </div>
      </nav>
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
    </header>
  );
}
