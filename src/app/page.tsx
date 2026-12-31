import { ArrowRight } from "lucide-react";
import Link from "next/link";

export const metadata = { title: "Eduplatform | Inicio" };

export default function Home() {
  return (
    <main className="grid flex-1 place-items-center bg-landscape bg-size-[175%_38%,cover] bg-bottom bg-no-repeat px-[4%] pt-24 pb-[max(12rem,20svh)] text-center sm:bg-size-[100%_46%,cover]">
      <div className="text-[clamp(1rem,1.6vw,1.35rem)] text-muted">
        <p className="font-bold tracking-[0.22em] uppercase">Bienvenido a</p>
        <h1 className="mt-[0.08em] mb-[0.16em] text-[clamp(2rem,13vw,9rem)] leading-[1.1] font-[750] tracking-[-0.075em] text-ink">
          Edu<span className="text-brand">platform</span>
        </h1>
        <p className="text-balance">
          Tu espacio para aprender en línea, a tu ritmo y desde cualquier lugar.
        </p>
        <Link
          href="/courses"
          className="mt-7 inline-block rounded-xl bg-brand px-6 py-3 text-base font-semibold text-white hover:bg-violet-800"
        >
          Explorar cursos{" "}
          <ArrowRight
            aria-hidden="true"
            className="inline size-4 align-text-bottom"
          />
        </Link>
      </div>
    </main>
  );
}
