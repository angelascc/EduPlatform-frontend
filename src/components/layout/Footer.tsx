import { Brand } from "./Brand";

export function Footer() {
  return (
    <footer className="mx-auto mt-auto flex min-h-18 w-[88%] max-w-site flex-col items-center justify-between gap-1 py-5 text-center text-sm font-medium sm:min-h-[86px] sm:flex-row sm:gap-8 sm:py-0 sm:text-base">
      <Brand compact />
      <small className="text-muted">
        © 2027 Eduplatform. Todos los derechos reservados.
      </small>
    </footer>
  );
}
