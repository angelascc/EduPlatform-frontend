import Link from "next/link";
import type { List } from "@/lib/courses";

export function Pagination({
  meta,
  base,
}: {
  meta: List<unknown>["meta"];
  base: string;
}) {
  if (meta.totalPages < 2) return null;
  const link =
    "rounded-lg border border-violet-200 px-3 py-2 font-semibold text-brand hover:bg-violet-50";
  return (
    <nav
      className="mt-8 flex flex-wrap items-center justify-center gap-4 text-sm"
      aria-label="Páginas"
    >
      {meta.page > 1 && (
        <Link href={base + (meta.page - 1)} className={link}>
          Anterior
        </Link>
      )}
      <span>
        {meta.page} de {meta.totalPages}
      </span>
      {meta.page < meta.totalPages && (
        <Link href={base + (meta.page + 1)} className={link}>
          Siguiente
        </Link>
      )}
    </nav>
  );
}
