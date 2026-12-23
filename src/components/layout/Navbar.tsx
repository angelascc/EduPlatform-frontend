import Link from "next/link";
import { Brand } from "./Brand";

export function Navbar() {
  return (
    <header>
      <nav className="mx-auto flex min-h-18 w-[88%] max-w-site items-center justify-between gap-4 text-sm font-medium sm:min-h-[86px] sm:gap-8 sm:text-base" aria-label="Principal">
        <Brand />
        <Link className="ml-auto hidden text-brand sm:block" href="/">Inicio</Link>
        <button type="button" popoverTarget="about" className="hover:text-brand">
          Sobre nosotros
        </button>
      </nav>
    </header>
  );
}
