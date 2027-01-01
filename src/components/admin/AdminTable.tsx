import Link from "next/link";
import { useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Eye,
  Pencil,
  Plus,
  Search,
  RotateCcw,
  Settings2,
  ChevronDown,
  type LucideIcon,
} from "lucide-react";
import {
  createButton,
  field,
  iconAction,
  toolbarButton,
  pageButton,
} from "@/styles/adminStyles";
import {
  initialTable,
  initialUsersTable,
  tablePage,
  type Column,
  type TableQuery,
} from "@/lib/adminTable";
import { Control } from "./AdminRecords";

type Action = string | (() => void);
type TableColumn<T> = Column<T> & { render?: (row: T) => ReactNode };
type Props<T> = {
  view?: string;
  title: string;
  icon: LucideIcon;
  create?: Action;
  createLabel?: string;
  embedded?: boolean;
  detailId?: (item: T) => number | string;
  edit?: (item: T) => Action;
  columns: TableColumn<T>[];
  items: T[];
  query: TableQuery;
  onChange: (q: TableQuery) => void;
  remote?: { total: number; loading: boolean; placeholder?: string };
  children?: ReactNode;
};

export function AdminTable<T extends { id: string | number }>({
  view,
  title,
  icon: Icon,
  embedded,
  detailId,
  create,
  createLabel,
  edit,
  columns,
  items,
  query,
  onChange,
  remote,
  children,
}: Props<T>) {
  const [hidden, setHidden] = useState<string[]>([]);
  const visible = columns.filter((c) => !hidden.includes(c.key));
  const result = remote
    ? { items, total: remote.total, page: query.page }
    : tablePage(items, columns, query);
  const { page, total } = result;
  const pages = Math.max(1, Math.ceil(total / query.limit));
  const update = (patch: Partial<TableQuery>) =>
    onChange({ ...query, page: 1, ...patch });
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  return (
    <div
      className={
        embedded
          ? "min-w-0 px-3 sm:px-7"
          : "min-w-0 rounded-2xl border border-violet-100 bg-white px-3 text-sm text-ink shadow-sm shadow-ink/5 sm:px-4"
      }
    >
      {!embedded && (
        <h1 className="flex items-center gap-3 border-b border-violet-100 py-3 text-xl font-bold tracking-tight text-ink">
          <span className="grid size-9 place-items-center rounded-xl bg-violet-100 text-brand">
            <Icon aria-hidden className="size-5" />
          </span>
          {title}
        </h1>
      )}
      <div className="relative flex flex-wrap items-center gap-2 py-3">
        {create && createLabel && (
          <Control target={create} label={createLabel} className={createButton}>
            <Plus className="size-4" aria-hidden />
            {createLabel}
          </Control>
        )}
        <details className="sm:relative">
          <summary className={toolbarButton + " cursor-pointer list-none"}>
            <Settings2 aria-hidden className="size-4" />
            Columnas
            <ChevronDown aria-hidden className="size-3" />
          </summary>
          <div className="absolute right-3 z-30 mt-1 w-48 rounded-xl border border-violet-100 bg-white p-2 shadow-lg sm:right-auto sm:left-0">
            {columns
              .filter((c) => c.key !== "name")
              .map((c) => (
                <label
                  key={c.key}
                  className="flex items-center gap-2 rounded-lg p-2 hover:bg-violet-50"
                >
                  <input
                    type="checkbox"
                    className="accent-brand"
                    checked={!hidden.includes(c.key)}
                    onChange={(e) =>
                      setHidden(
                        e.target.checked
                          ? hidden.filter((key) => key !== c.key)
                          : [...hidden, c.key],
                      )
                    }
                  />
                  {c.label}
                </label>
              ))}
          </div>
        </details>
        <button
          aria-label="Restablecer"
          title="Restablecer"
          className={toolbarButton + " ml-auto max-sm:px-2"}
          onClick={() => {
            onChange(view === "users" ? initialUsersTable : initialTable);
            setHidden([]);
          }}
        >
          <RotateCcw className="size-4" aria-hidden />
          <span className="hidden sm:inline">Restablecer</span>
        </button>
      </div>
      <div className="flex flex-wrap items-end gap-3 pb-4 pt-1 text-xs font-semibold">
        <label className="min-w-0 basis-full flex flex-col gap-1.5 sm:max-w-sm sm:flex-[2_1_14rem]">
          Buscar
          <span className="relative block">
            <input
              className={field + " pr-9"}
              type="search"
              placeholder={
                remote?.placeholder ?? (remote ? "Nombre o correo" : "Buscar…")
              }
              value={query.search}
              onChange={(e) => update({ search: e.target.value })}
            />
            <Search
              className="pointer-events-none absolute top-2.5 right-3 size-4 text-muted"
              aria-hidden
            />
          </span>
        </label>
        {columns
          .filter((c) => c.filter)
          .map((c) => (
            <label
              key={c.key}
              className="min-w-0 flex-[1_1_8rem] flex flex-col gap-1.5 sm:max-w-52"
            >
              {c.label}
              <select
                className={field}
                value={query.filters[c.key] ?? ""}
                onChange={(e) =>
                  update({
                    filters: { ...query.filters, [c.key]: e.target.value },
                  })
                }
              >
                <option value="">Todos</option>
                {[...new Set(items.map((item) => String(c.value(item))))]
                  .sort()
                  .map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
              </select>
            </label>
          ))}
        {children}
      </div>
      <div
        tabIndex={0}
        role="region"
        aria-label={"Tabla de " + title.toLowerCase()}
        className="overflow-x-auto rounded-lg border border-violet-100 focus-visible:outline-brand"
      >
        <table
          aria-label={title}
          aria-busy={remote?.loading}
          className="w-full border-separate border-spacing-0 text-left text-[13px]"
        >
          <thead className="bg-violet-50 text-ink">
            <tr>
              {visible.map((c) => {
                const active = query.sort === c.key;
                const Sort = active
                  ? query.descending
                    ? ArrowDown
                    : ArrowUp
                  : ArrowUpDown;
                return (
                  <th
                    key={c.key}
                    scope="col"
                    aria-sort={
                      active
                        ? query.descending
                          ? "descending"
                          : "ascending"
                        : "none"
                    }
                    className="border-r border-violet-100 font-semibold"
                  >
                    <button
                      className="flex w-full items-center justify-between gap-3 whitespace-nowrap px-3 py-2.5 hover:bg-violet-100"
                      onClick={() =>
                        update({
                          sort: c.key,
                          descending: active && !query.descending,
                        })
                      }
                    >
                      {c.label}
                      <Sort
                        className={
                          active
                            ? "size-3.5 text-brand"
                            : "size-3.5 text-slate-400"
                        }
                        aria-hidden
                      />
                    </button>
                  </th>
                );
              })}
              {view && (
                <th
                  className="sticky right-0 bg-violet-50 px-2 text-center font-semibold"
                  scope="col"
                >
                  Acciones
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {result.items.map((item) => {
              const href =
                view &&
                "/admin?view=" +
                  view +
                  "&id=" +
                  encodeURIComponent(detailId ? detailId(item) : item.id);
              const name = String(
                columns.find((c) => c.key === "name")?.value(item) ?? item.id,
              );
              return (
                <tr
                  key={item.id}
                  className="odd:bg-white even:bg-[#faf9ff] hover:bg-violet-50"
                >
                  {visible.map((c) => {
                    const text = String(c.value(item));
                    const value = c.render ? c.render(item) : text;
                    return (
                      <td
                        key={c.key}
                        className="border-t border-violet-100 px-3 py-2"
                      >
                        {c.key === "name" && href ? (
                          <Link
                            href={href}
                            className="block min-w-36 max-w-72 font-semibold text-brand hover:underline wrap-anywhere"
                          >
                            {value}
                          </Link>
                        ) : (
                          <span
                            title={text}
                            className={
                              c.key === "id"
                                ? "block max-w-24 truncate font-mono text-xs"
                                : "block max-w-64 truncate"
                            }
                          >
                            {value}
                          </span>
                        )}
                      </td>
                    );
                  })}
                  {href && (
                    <td className="sticky right-0 w-20 border-t border-violet-100 whitespace-nowrap bg-inherit px-2 text-center shadow-[-1px_0_0_var(--color-violet-100)]">
                      <Link
                        className={iconAction}
                        href={href}
                        aria-label={"Ver " + name}
                        title="Ver ficha"
                      >
                        <Eye className="size-4" aria-hidden />
                      </Link>
                      {edit && (
                        <Control
                          className={iconAction}
                          target={edit(item)}
                          label={"Editar " + name}
                        >
                          <Pencil aria-hidden className="size-4" />
                        </Control>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {!result.items.length && (
        <p
          className="border-b border-violet-100 p-6 text-center text-muted"
          role="status"
        >
          {remote?.loading ? "Cargando…" : "No se encontraron registros."}
        </p>
      )}
      <footer className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs text-muted">
        <label className="flex items-center gap-2">
          Filas por página
          <select
            className="rounded-lg border border-violet-200 bg-white p-1.5"
            value={query.limit}
            onChange={(e) => update({ limit: Number(e.target.value) })}
          >
            {[10, 25, 50, 100].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <span aria-live="polite">
          {remote?.loading
            ? "Cargando…"
            : total
              ? `${(page - 1) * query.limit + 1}–${Math.min(page * query.limit, total)} de ${total}`
              : "0 registros"}
        </span>
        <nav
          aria-label={"Páginas de " + title.toLowerCase()}
          className="flex items-center gap-1"
        >
          <button
            className={pageButton}
            disabled={page === 1}
            aria-label="Primera página"
            onClick={() => update({ page: 1 })}
          >
            <ChevronsLeft className="size-4" />
          </button>
          <button
            className={pageButton}
            disabled={page === 1}
            aria-label="Página anterior"
            onClick={() => update({ page: page - 1 })}
          >
            <ChevronLeft className="size-4" />
          </button>
          {Array.from({ length: Math.min(5, pages) }, (_, i) => start + i).map(
            (n) => (
              <button
                key={n}
                className={pageButton + (n !== page ? " max-sm:hidden" : "")}
                aria-current={n === page ? "page" : undefined}
                aria-label={"Página " + n}
                onClick={() => update({ page: n })}
              >
                {n}
              </button>
            ),
          )}
          <button
            className={pageButton}
            disabled={page >= pages}
            aria-label="Página siguiente"
            onClick={() => update({ page: page + 1 })}
          >
            <ChevronRight className="size-4" />
          </button>
          <button
            className={pageButton}
            disabled={page >= pages}
            aria-label="Última página"
            onClick={() => update({ page: pages })}
          >
            <ChevronsRight className="size-4" />
          </button>
        </nav>
      </footer>
    </div>
  );
}
