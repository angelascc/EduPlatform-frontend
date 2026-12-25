import Link from "next/link";

export default function NotFound() {
  return (
    <main className="m-auto p-10 text-center">
      <h1 className="mb-5 text-3xl font-bold">Curso no disponible</h1>
      <Link href="/courses" className="font-bold text-brand">
        Volver al catálogo
      </Link>
    </main>
  );
}
