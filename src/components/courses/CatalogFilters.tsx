import Link from "next/link";
import { orders, type Category } from "@/lib/courses";

export function CatalogFilters({
  params,
  categories,
}: {
  params: URLSearchParams;
  categories: Category[];
}) {
  const select =
    "min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium focus:outline-brand";
  const categoryKey = params.has("subcategoryId")
    ? "subcategoryId"
    : "categoryId";
  const selected = params.get(categoryKey);
  function categoryHref(id?: number) {
    const next = new URLSearchParams(params);
    next.delete(categoryKey);
    if (id)
      next.set(
        categories.find((c) => c.id === id)?.parentId
          ? "subcategoryId"
          : "categoryId",
        String(id),
      );
    return next.size ? "/courses?" + next : "/courses";
  }
  const chips = categories.filter(
    (c) => !c.parentId || String(c.id) === selected,
  );
  return (
    <>
      <div
        className="mb-7 flex flex-wrap items-center gap-2"
        aria-label="Categorías"
      >
        {[{ id: 0, name: "Todos" }, ...chips].map(({ id, name }) => (
          <Link
            key={id}
            href={categoryHref(id)}
            aria-current={Number(selected) === id ? "true" : undefined}
            className="rounded-full border border-violet-200 px-4 py-2 text-sm font-semibold hover:bg-violet-50 aria-current:border-ink aria-current:bg-ink aria-current:text-white"
          >
            {name}
          </Link>
        ))}
      </div>
      <form
        key={params.toString()}
        action="/courses"
        className="flex flex-wrap gap-3"
      >
        {selected && (
          <input type="hidden" name={categoryKey} value={selected} />
        )}
        {params.has("search") && (
          <input
            type="hidden"
            name="search"
            value={params.get("search") ?? ""}
          />
        )}
        <select
          name="price"
          aria-label="Precio"
          className={select}
          defaultValue={params.get("price") ?? ""}
        >
          <option value="">Todo precio</option>
          <option value="free">Gratis</option>
          <option value="paid">De pago</option>
        </select>
        <select
          name="minRating"
          aria-label="Valoración mínima"
          className={select}
          defaultValue={params.get("minRating") ?? ""}
        >
          <option value="">Valoración</option>
          <option value="4">4 ★ o más</option>
          <option value="4.5">4.5 ★ o más</option>
        </select>
        <select
          name="sortBy"
          aria-label="Ordenar por"
          className={select}
          defaultValue={params.get("sortBy") ?? "newest"}
        >
          {orders.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <button className="rounded-lg bg-brand px-6 py-3 font-bold text-white hover:bg-violet-800 sm:grow-0">
          Aplicar filtros
        </button>
      </form>
    </>
  );
}
